import { Injectable, computed, inject, signal } from '@angular/core';
import { ToastController } from '@ionic/angular/standalone';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Observable, catchError, firstValueFrom, of, switchMap, tap, timer } from 'rxjs';
import { ApiService, apiErrorMessage } from './api.service';
import {
  Company,
  CompanyTypeInfo,
  MarketEvent,
  PlayerSummary,
  Portfolio,
  Position,
  Season,
  Trade,
  TradeResult,
  TradeSide,
} from './models';

const LAST_READ_KEY = 'makrel.newsLastReadIso';
const TUTORIAL_KEY = 'makrel.tutorialDone';
const COMPANIES_POLL_MS = 3000;
const EVENTS_POLL_MS = 4000;
const PORTFOLIO_POLL_MS = 6000;
const META_POLL_MS = 30000;
const NEWS_FLASH_MS = 4000;
const DAY_MS = 24 * 3600 * 1000;

const readStorage = (key: string): string => {
  try {
    return localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
};

const writeStorage = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // brak storage - trudno
  }
};

export interface SeasonView {
  season: Season;
  status: Season['status'];
  // ms do otwarcia (UPCOMING), do końca sezonu (OPEN) albo do startu następnego (BREAK)
  remainingMs: number;
  nextStartIso: string | null;
  day: number;
  totalDays: number;
  progressPct: number;
  nextDividendMs: number | null;
}

// Globalny stan gry: sezon, kursy, newsy, portfel. Odświeżany pollingiem z backendu.
@Injectable({ providedIn: 'root' })
export class GameStore {
  private api = inject(ApiService);
  private toastCtrl = inject(ToastController);

  readonly me = signal<PlayerSummary | null>(null);
  readonly companies = signal<Company[]>([]);
  readonly events = signal<MarketEvent[]>([]);
  readonly positions = signal<Position[]>([]);
  readonly recentTrades = signal<Trade[]>([]);
  readonly season = signal<Season | null>(null);
  readonly companyTypes = signal<CompanyTypeInfo[]>([]);
  readonly online = signal(true);

  // Zegar zsynchronizowany z serwerem (do odliczania czasu sezonu)
  private clockOffset = 0;
  readonly now = signal(Date.now());

  // Lekki sygnał "przyszedł news" - pokazywany na chwilę u góry ekranu
  readonly newsFlash = signal<MarketEvent | null>(null);
  private flashTimer: ReturnType<typeof setTimeout> | null = null;

  // Wynik ostatniej transakcji (feedback w stylu Duolingo)
  readonly tradeFeedback = signal<TradeResult | null>(null);

  readonly tutorialDone = signal(readStorage(TUTORIAL_KEY) === '1');

  private readonly lastReadIso = signal(readStorage(LAST_READ_KEY));
  readonly unreadCount = computed(() => {
    const lastRead = this.lastReadIso();
    return this.events().filter(e => e.dateIso > lastRead).length;
  });

  readonly positionsByTicker = computed(() => new Map(this.positions().map(p => [p.ticker, p])));
  readonly companiesByTicker = computed(() => new Map(this.companies().map(c => [c.ticker, c])));

  readonly seasonView = computed<SeasonView | null>(() => {
    const season = this.season();
    if (!season) return null;
    const now = this.now();
    const start = Date.parse(season.startIso);
    const end = Date.parse(season.endIso);
    const nextStart = season.nextStartIso ? Date.parse(season.nextStartIso) : null;
    // status liczony lokalnie, żeby odliczanie przełączyło się bez czekania na serwer
    let status: Season['status'];
    if (now < start) status = 'UPCOMING';
    else if (now < end) status = 'OPEN';
    else if (nextStart !== null) status = now < nextStart ? 'BREAK' : 'OPEN';
    else status = 'FINISHED';
    const length = end - start;
    const totalDays = Math.max(1, Math.round(length / DAY_MS));
    const elapsed = Math.min(Math.max(now - start, 0), length);
    return {
      season,
      status,
      remainingMs: status === 'UPCOMING'
        ? start - now
        : status === 'BREAK' && nextStart !== null
          ? Math.max(0, nextStart - now)
          : Math.max(0, end - now),
      nextStartIso: season.nextStartIso,
      day: Math.min(totalDays, Math.floor(elapsed / (length / totalDays)) + 1),
      totalDays,
      progressPct: length > 0 ? (elapsed / length) * 100 : 0,
      nextDividendMs: season.nextDividendIso ? Math.max(0, Date.parse(season.nextDividendIso) - now) : null,
    };
  });

  readonly marketOpen = computed(() => this.seasonView()?.status === 'OPEN');

  private started = false;
  private eventsLoaded = false;
  private knownEventIds = new Set<string>();

  start() {
    if (this.started) {
      return;
    }
    this.started = true;

    this.poll(META_POLL_MS, () => this.api.meta(), meta => {
      this.clockOffset = Date.parse(meta.season.nowIso) - Date.now();
      this.season.set(meta.season);
      this.companyTypes.set(meta.types);
    });
    this.poll(COMPANIES_POLL_MS, () => this.api.companies(), companies => this.companies.set(companies));
    this.poll(EVENTS_POLL_MS, () => this.api.events(30), events => this.onEvents(events));
    this.poll(PORTFOLIO_POLL_MS, () => this.api.portfolio(), portfolio => this.setPortfolio(portfolio));

    timer(0, 1000).subscribe(() => {
      this.now.set(Date.now() + this.clockOffset);
      this.refreshSeasonIfStale();
    });
  }

  private poll<T>(intervalMs: number, request: () => Observable<T>, handle: (value: T) => void) {
    timer(0, intervalMs)
      .pipe(
        switchMap(() =>
          request().pipe(
            tap(() => this.online.set(true)),
            catchError(() => {
              this.online.set(false);
              return of(null);
            }),
          ),
        ),
      )
      .subscribe(value => {
        if (value !== null) {
          handle(value);
        }
      });
  }

  // Gdy minie otwarcie / koniec sezonu / termin dywidendy - dociągnij świeży stan od razu
  private refreshSeasonIfStale() {
    const season = this.season();
    if (!season) return;
    const now = this.now();
    const boundaries = [season.startIso, season.endIso, season.nextStartIso, season.nextDividendIso]
      .filter((iso): iso is string => !!iso)
      .map(iso => Date.parse(iso));
    if (boundaries.some(t => now >= t && now - t < 1000)) {
      firstValueFrom(this.api.meta())
        .then(meta => this.season.set(meta.season))
        .catch(() => undefined);
      void this.refreshPortfolio();
    }
  }

  refreshPortfolio(): Promise<void> {
    return firstValueFrom(this.api.portfolio())
      .then(portfolio => this.setPortfolio(portfolio))
      .catch(() => undefined);
  }

  private setPortfolio(portfolio: Portfolio) {
    this.me.set(portfolio.me);
    this.positions.set(portfolio.positions);
    this.recentTrades.set(portfolio.recentTrades);
  }

  // ---------------------------------------------------------------- newsy

  private onEvents(events: MarketEvent[]) {
    if (!this.eventsLoaded) {
      // pierwsze wczytanie - stare newsy nie są "nowe"
      this.eventsLoaded = true;
      events.forEach(e => this.knownEventIds.add(e.id));
      if (!this.lastReadIso() && events.length) {
        this.setLastRead(events[0].dateIso);
      }
      this.events.set(events);
      return;
    }

    const fresh = events.filter(e => !this.knownEventIds.has(e.id));
    fresh.forEach(e => this.knownEventIds.add(e.id));
    if (fresh.length) {
      this.flash(fresh[0]);
    }
    this.events.set(events);
  }

  private flash(event: MarketEvent) {
    this.newsFlash.set(event);
    if (this.flashTimer) clearTimeout(this.flashTimer);
    this.flashTimer = setTimeout(() => this.newsFlash.set(null), NEWS_FLASH_MS);
  }

  dismissFlash() {
    this.newsFlash.set(null);
  }

  markNewsRead() {
    const newest = this.events()[0];
    if (newest && newest.dateIso > this.lastReadIso()) {
      this.setLastRead(newest.dateIso);
    }
  }

  private setLastRead(iso: string) {
    this.lastReadIso.set(iso);
    writeStorage(LAST_READ_KEY, iso);
  }

  completeTutorial() {
    this.tutorialDone.set(true);
    writeStorage(TUTORIAL_KEY, '1');
  }

  // ---------------------------------------------------------------- handel

  async trade(ticker: string, side: TradeSide, quantity: number): Promise<TradeResult | null> {
    try {
      const result = await firstValueFrom(this.api.trade(ticker, side, quantity));
      this.me.set(result.me);
      this.tradeFeedback.set(result);
      void this.vibrate(result.reaction?.verdict === 'GOOD' || result.levelUp ? ImpactStyle.Heavy : ImpactStyle.Light);
      await this.refreshPortfolio();
      return result;
    } catch (error) {
      await this.showError(apiErrorMessage(error));
      return null;
    }
  }

  closeTradeFeedback() {
    this.tradeFeedback.set(null);
  }

  async updateNickname(nickname: string) {
    try {
      const me = await firstValueFrom(this.api.updateNickname(nickname));
      this.me.set(me);
    } catch (error) {
      await this.showError(apiErrorMessage(error));
    }
  }

  async showError(message: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      position: 'top',
      color: 'danger',
      cssClass: 'makrel-toast',
    });
    await toast.present();
  }

  private async vibrate(style: ImpactStyle) {
    try {
      await Haptics.impact({ style });
    } catch {
      // w przeglądarce nie ma wibracji
    }
  }
}
