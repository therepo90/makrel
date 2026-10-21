import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameStore } from '../../core/game.store';
import { DateTimePipe, formatDuration } from '../../core/format';

// Stan cyklu inwestowania: odliczanie do otwarcia / do końca tygodnia i do dywidend
@Component({
  selector: 'app-season-banner',
  imports: [RouterLink, DateTimePipe],
  template: `
    @if (store.seasonView(); as v) {
      @switch (v.status) {
        @case ('UPCOMING') {
          <section class="banner closed">
            <div class="row">
              <span class="icon">🔒</span>
              <div>
                <strong>Giełda otwiera się za {{ remaining() }}</strong>
                <span>{{ v.season.startIso | dateTime }} · start z {{ v.season.startingCash }} 🐚</span>
              </div>
            </div>
            <p>Do otwarcia kursy stoją. Poznaj spółki i przejdź samouczek, żeby wejść gotowym.</p>
          </section>
        }
        @case ('OPEN') {
          <section class="banner open">
            <div class="row">
              <span class="icon">🌊</span>
              <div>
                <strong>Cykl {{ v.season.number }} · dzień {{ v.day }} z {{ v.totalDays }}</strong>
                <span>Koniec za {{ remaining() }}@if (dividendIn(); as d) { · 💰 dywidendy za {{ d }} }</span>
              </div>
            </div>
            <div class="bar"><div class="fill" [style.width.%]="v.progressPct"></div></div>
            @if (v.nextStartIso) {
              <span class="next">Następny cykl: {{ v.nextStartIso | dateTime }}</span>
            }
          </section>
        }
        @case ('BREAK') {
          <a class="banner closed" routerLink="/tabs/tab3">
            <div class="row">
              <span class="icon">☕</span>
              <div>
                <strong>Przerwa · następny cykl za {{ remaining() }}</strong>
                <span>Start: {{ v.nextStartIso | dateTime }}</span>
              </div>
            </div>
            <p>Cykl {{ v.season.number }} zakończony, giełda odpoczywa. Sprawdź ranking →</p>
          </a>
        }
        @default {
          <a class="banner done" routerLink="/tabs/tab3">
            <div class="row">
              <span class="icon">🏁</span>
              <div>
                <strong>Cykl {{ v.season.number }} zakończony</strong>
                <span>Zobacz, kto miał najlepszą stopę zwrotu →</span>
              </div>
            </div>
          </a>
        }
      }
    }
  `,
  styles: [`
    .banner {
      display: block;
      margin-top: 14px;
      padding: 12px 14px;
      border: 2px solid var(--mk-line);
      border-bottom-width: 4px;
      border-radius: var(--mk-radius);
      background: #fff;
      color: inherit;
      text-decoration: none;
    }

    .closed {
      border-color: #fde68a;
      background: var(--mk-gold-soft);
    }

    .open {
      border-color: #bae6fd;
    }

    .row {
      display: flex;
      align-items: center;
      gap: 12px;

      div {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }

      strong {
        font-size: 15px;
        font-weight: 900;
      }

      span {
        font-size: 12px;
        font-weight: 700;
        color: var(--mk-muted);
      }
    }

    .icon {
      font-size: 26px;
    }

    p {
      margin: 8px 0 0;
      font-size: 13px;
      font-weight: 700;
      color: var(--mk-gold-dark);
    }

    .next {
      display: block;
      margin-top: 6px;
      font-size: 12px;
      font-weight: 700;
      color: var(--mk-muted);
    }

    .bar {
      height: 8px;
      margin-top: 10px;
      border-radius: 999px;
      background: var(--mk-line);
      overflow: hidden;
    }

    .fill {
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, var(--mk-ocean), var(--mk-ocean-dark));
    }
  `],
})
export class SeasonBannerComponent {
  readonly store = inject(GameStore);

  readonly remaining = computed(() => formatDuration(this.store.seasonView()?.remainingMs ?? 0));
  readonly dividendIn = computed(() => {
    const ms = this.store.seasonView()?.nextDividendMs;
    return ms === null || ms === undefined ? null : formatDuration(ms);
  });
}
