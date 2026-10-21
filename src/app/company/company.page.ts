import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { Subject, catchError, merge, of, switchMap, timer } from 'rxjs';
import { ApiService } from '../core/api.service';
import { GameStore } from '../core/game.store';
import { CompanyDetail, TradeSide } from '../core/models';
import { CompactPipe, PctPipe, ShellsPipe, TimeAgoPipe } from '../core/format';
import { KIND_LABELS, eventStatus, valuationLabel } from '../core/indicators';
import { PriceChartComponent } from '../shared/price-chart/price-chart.component';

const REFRESH_MS = 3000;

// Szczegóły spółki: wykres, newsy i panel kupna/sprzedaży
@Component({
  selector: 'app-company',
  templateUrl: 'company.page.html',
  styleUrls: ['company.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonFooter,
    PriceChartComponent, ShellsPipe, PctPipe, TimeAgoPipe, CompactPipe,
  ],
})
export class CompanyPage {
  private api = inject(ApiService);
  readonly store = inject(GameStore);
  private destroyRef = inject(DestroyRef);

  readonly ticker = (inject(ActivatedRoute).snapshot.paramMap.get('ticker') ?? '').toUpperCase();

  readonly ranges = [
    { points: 60, label: '5 min' },
    { points: 180, label: '15 min' },
    { points: 720, label: '1 h' },
  ];
  readonly range = signal(180);
  readonly detail = signal<CompanyDetail | null>(null);
  readonly notFound = signal(false);
  readonly quantity = signal(1);
  readonly busy = signal(false);

  private reload$ = new Subject<void>();

  readonly rangeChangePct = computed(() => {
    const d = this.detail();
    if (!d || d.history.length < 2) return 0;
    const first = d.history[0].price;
    return first ? ((d.price - first) / first) * 100 : 0;
  });

  readonly rangeLabel = computed(() => this.ranges.find(r => r.points === this.range())?.label ?? '');
  readonly typeInfo = computed(() => this.store.companyTypes().find(t => t.type === this.detail()?.type) ?? null);
  readonly valuation = computed(() => {
    const d = this.detail();
    return d ? valuationLabel(d.indicators.valuation) : null;
  });
  readonly eventStatus = eventStatus;
  readonly kindLabels = KIND_LABELS;

  readonly cash = computed(() => this.store.me()?.cash ?? 0);
  readonly owned = computed(() => this.detail()?.position?.quantity ?? 0);
  readonly value = computed(() => (this.detail()?.price ?? 0) * this.quantity());
  // prowizja liczona tak samo jak na backendzie: % od wartości, ale nie mniej niż minimum
  readonly fee = computed(() => {
    const season = this.store.season();
    if (!season) return 0;
    return Math.round(Math.max(season.feeMin, (this.value() * season.feePct) / 100) * 100) / 100;
  });
  readonly maxBuy = computed(() => {
    const price = this.detail()?.price ?? 0;
    const feePct = (this.store.season()?.feePct ?? 0) / 100;
    if (price <= 0) return 0;
    let n = Math.floor(this.cash() / (price * (1 + feePct)));
    const feeMin = this.store.season()?.feeMin ?? 0;
    while (n > 0 && n * price + Math.max(feeMin, n * price * feePct) > this.cash()) n--;
    return n;
  });
  readonly open = this.store.marketOpen;
  readonly canBuy = computed(() => this.open() && !this.busy() && !!this.detail() && this.quantity() > 0 && this.value() + this.fee() <= this.cash());
  readonly canSell = computed(() => this.open() && !this.busy() && this.quantity() > 0 && this.quantity() <= this.owned());

  constructor() {
    toObservable(this.range)
      .pipe(
        switchMap(points =>
          merge(timer(0, REFRESH_MS), this.reload$).pipe(
            switchMap(() => this.api.company(this.ticker, points).pipe(catchError(err => of(err?.status === 404 ? 'missing' as const : null)))),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(result => {
        if (result === 'missing') {
          this.notFound.set(true);
        } else if (result) {
          this.detail.set(result);
        }
      });
  }

  setQuantity(value: number) {
    const n = Math.floor(Number(value));
    this.quantity.set(Number.isFinite(n) && n > 0 ? Math.min(n, 1_000_000) : 1);
  }

  onQuantityInput(event: Event) {
    this.setQuantity(Number((event.target as HTMLInputElement).value));
  }

  step(delta: number) {
    this.setQuantity(this.quantity() + delta);
  }

  async trade(side: TradeSide) {
    if (this.busy()) return;
    this.busy.set(true);
    const quantity = this.quantity();
    const ownedBefore = this.owned();
    try {
      const result = await this.store.trade(this.ticker, side, quantity);
      if (result) {
        this.reload$.next();
        // po sprzedaży nie zostawiaj w polu więcej, niż jeszcze zostało
        const remaining = ownedBefore - quantity;
        if (side === 'SELL' && quantity > remaining) {
          this.quantity.set(Math.max(1, remaining));
        }
      }
    } finally {
      this.busy.set(false);
    }
  }

}
