import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { GameStore } from '../../core/game.store';

// Delikatna informacja "przyszedł news" - wysuwa się na chwilę pod nagłówkiem, niczego nie blokuje.
@Component({
  selector: 'app-news-flash',
  template: `
    @if (store.newsFlash(); as e) {
      <button class="flash" (click)="open()" aria-live="polite">
        <span class="dot"></span>
        <span class="text">Nowe wieści · {{ e.emoji }} {{ e.companyName }}</span>
        <span class="arrow">›</span>
      </button>
    }
  `,
  styles: [`
    .flash {
      position: fixed;
      top: calc(env(safe-area-inset-top) + 72px);
      left: 50%;
      z-index: 9000;
      display: flex;
      align-items: center;
      gap: 8px;
      max-width: calc(100% - 32px);
      padding: 7px 14px;
      border: 2px solid #bae6fd;
      border-radius: 999px;
      background: #fff;
      box-shadow: 0 6px 16px rgba(9, 43, 79, 0.15);
      font-family: inherit;
      font-size: 13px;
      font-weight: 800;
      color: var(--mk-deep);
      transform: translateX(-50%);
      animation: drop 0.3s ease-out, fade-out 0.4s ease-in 3.6s forwards;
    }

    .dot {
      width: 8px;
      height: 8px;
      flex: none;
      border-radius: 50%;
      background: var(--mk-red);
      animation: pulse 1s ease-in-out infinite;
    }

    .text {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .arrow {
      color: var(--mk-muted);
    }

    @keyframes drop {
      from { opacity: 0; transform: translate(-50%, -12px); }
      to { opacity: 1; transform: translate(-50%, 0); }
    }

    @keyframes fade-out {
      to { opacity: 0; transform: translate(-50%, -8px); }
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
  `],
})
export class NewsFlashComponent {
  readonly store = inject(GameStore);
  private router = inject(Router);

  open() {
    const event = this.store.newsFlash();
    this.store.dismissFlash();
    void this.router.navigate(event?.ticker ? ['/company', event.ticker] : ['/tabs/news']);
  }
}
