import { Component, computed, inject } from '@angular/core';
import { GameStore } from '../../core/game.store';
import { DateTimePipe, ShellsPipe } from '../../core/format';

// Pasek z oceną transakcji - jak "Dobrze!" / "Niepoprawnie" po odpowiedzi w Duolingo
@Component({
  selector: 'app-trade-feedback',
  imports: [ShellsPipe, DateTimePipe],
  template: `
    @if (store.tradeFeedback(); as r) {
      <div class="backdrop" (click)="close()"></div>
      <section class="banner" [class.bad]="tone() === 'bad'" role="dialog" aria-live="polite">
        <div class="title">
          <span class="icon">{{ tone() === 'bad' ? '😬' : '🎉' }}</span>
          <h2>{{ title() }}</h2>
        </div>

        <p class="summary">
          {{ r.trade.side === 'BUY' ? 'Kupiono' : 'Sprzedano' }}
          <b>{{ r.trade.quantity }} × {{ r.trade.emoji }} {{ r.trade.ticker }}</b>
          po {{ r.trade.price | shells }} 🐚 · prowizja {{ r.trade.fee | shells }} 🐚
          @if (r.trade.realizedProfit !== null) {
            · wynik <b>{{ r.trade.realizedProfit >= 0 ? '+' : '' }}{{ r.trade.realizedProfit | shells }} 🐚</b>
          }
        </p>

        @if (r.reaction; as reaction) {
          <p class="reaction">„{{ reaction.message }}”</p>
          @if (reaction.verdict === 'PENDING') {
            <p class="pending">⏳ Reakcja na news zapisana. Jeśli kurs pójdzie w Twoją stronę, dostaniesz XP
              @if (reaction.resolvesAtIso) { ok. {{ reaction.resolvesAtIso | dateTime }}}.</p>
          }
        }

        <ul class="xp">
          @for (item of r.xpBreakdown; track item.label) {
            <li><span>{{ item.label }}</span><b>+{{ item.xp }} XP</b></li>
          }
        </ul>

        @if (r.levelUp) {
          <div class="level-up">🏆 Nowy poziom {{ r.me.level }}: {{ r.me.levelTitle }}!</div>
        }

        <button class="duo-btn" [class.red]="tone() === 'bad'" (click)="close()">Dalej</button>
      </section>
    }
  `,
  styles: [`
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 9100;
      background: rgba(9, 43, 79, 0.25);
    }

    .banner {
      --tone: var(--mk-green-dark);
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 9101;
      max-width: 560px;
      margin: 0 auto;
      padding: 18px 16px calc(18px + env(safe-area-inset-bottom));
      background: #d7ffb8;
      border-radius: 24px 24px 0 0;
      animation: slide 0.25s ease-out;
    }

    .banner.bad {
      --tone: var(--mk-red-dark);
      background: #ffdfe0;
    }

    .title {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .icon {
      display: grid;
      place-items: center;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #fff;
      font-size: 22px;
    }

    h2 {
      margin: 0;
      font-size: 21px;
      font-weight: 900;
      color: var(--tone);
    }

    .summary, .reaction {
      margin: 10px 0 0;
      font-size: 14px;
      font-weight: 700;
      color: var(--tone);
    }

    .reaction {
      font-style: italic;
      opacity: 0.85;
    }

    .pending {
      margin: 6px 0 0;
      font-size: 13px;
      font-weight: 700;
      color: var(--tone);
    }

    .xp {
      list-style: none;
      margin: 12px 0 14px;
      padding: 0;
    }

    .xp li {
      display: flex;
      justify-content: space-between;
      padding: 4px 0;
      font-size: 14px;
      font-weight: 800;
      color: var(--tone);
    }

    .xp b {
      color: var(--mk-gold-dark);
    }

    .level-up {
      margin-bottom: 14px;
      padding: 10px 12px;
      border-radius: 14px;
      background: var(--mk-gold-soft);
      font-weight: 900;
      color: var(--mk-gold-dark);
      text-align: center;
    }

    @keyframes slide {
      from { transform: translateY(100%); }
      to { transform: translateY(0); }
    }
  `],
})
export class TradeFeedbackComponent {
  readonly store = inject(GameStore);

  readonly tone = computed<'good' | 'bad'>(() => {
    const r = this.store.tradeFeedback();
    if (!r) return 'good';
    if (r.reaction?.verdict === 'BAD') return 'bad';
    if (r.trade.realizedProfit !== null && r.trade.realizedProfit < 0 && !r.reaction) return 'bad';
    return 'good';
  });

  readonly title = computed(() => {
    const r = this.store.tradeFeedback();
    if (!r) return '';
    if (r.reaction) {
      switch (r.reaction.verdict) {
        case 'PENDING':
          return 'Reakcja na news! 🎯';
        case 'GOOD':
          return 'Świetna reakcja! 🎯';
        case 'BAD':
          return r.reaction.effect === 'POSITIVE'
            ? 'Ups! To był dobry news'
            : 'Ups! To był zły news';
        default:
          return 'Ten news nic nie zmienił';
      }
    }
    if (r.trade.side === 'BUY') return 'Kupione! 🐟';
    return (r.trade.realizedProfit ?? 0) >= 0 ? 'Sprzedane z zyskiem!' : 'Sprzedane ze stratą';
  });

  close() {
    this.store.closeTradeFeedback();
  }
}
