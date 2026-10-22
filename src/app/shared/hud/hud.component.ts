import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';
import { GameStore } from '../../core/game.store';
import { CompactPipe } from '../../core/format';
import { StreakFlameComponent } from '../streak-flame/streak-flame.component';

// Górny pasek gracza: avatar, poziom, muszelki, passa i licznik nowych wieści.
@Component({
  selector: 'app-hud',
  imports: [RouterLink, IonIcon, CompactPipe, StreakFlameComponent],
  template: `
    <div class="hud">
      <a class="profile" routerLink="/tabs/tab3">
        <img src="assets/images/makrel.png" alt="" class="avatar">
        <div class="who">
          <span class="level">Poziom {{ store.me()?.level ?? 1 }} · {{ store.me()?.levelTitle ?? 'Narybek' }}</span>
          <span class="nick">{{ store.me()?.nickname ?? 'Makrela' }}</span>
        </div>
      </a>

      <div class="stats">
        @if (!store.online()) {
          <span class="stat offline" title="Brak połączenia z giełdą">
            <ion-icon name="cloud-offline-outline"></ion-icon>
          </span>
        }
        <span class="stat" title="Muszelki (gotówka)">🐚 {{ store.me()?.cash ?? 0 | compact }}</span>
        <span class="stat" title="Passa dni z transakcją"><app-streak-flame [active]="(store.me()?.streak ?? 0) > 0" /> {{ store.me()?.streak ?? 0 }}</span>
        <a class="stat bell" routerLink="/tabs/news" title="Nowe wieści"
           [class.has-news]="store.unreadCount() > 0" [class.ring]="!!store.newsFlash()">
          <span class="bell-icon">🔔</span>
          @if (store.unreadCount() > 0) {
            <span class="count">{{ store.unreadCount() > 9 ? '9+' : store.unreadCount() }}</span>
          }
        </a>
      </div>
    </div>
  `,
  styles: [`
    .hud {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    a {
      text-decoration: none;
    }

    .profile {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .avatar {
      width: 44px;
      height: 44px;
      flex: none;
      border-radius: 50%;
      border: 3px solid #fff;
      background: #fff;
      object-fit: contain;
    }

    .who {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .level {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #075985;
      white-space: nowrap;
    }

    .nick {
      font-size: 15px;
      font-weight: 900;
      color: var(--mk-deep);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .stats {
      display: flex;
      gap: 6px;
      flex: none;
    }

    .stat {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 5px 8px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.75);
      font-size: 13px;
      font-weight: 900;
      color: var(--mk-deep);
    }

    .offline {
      color: var(--mk-red-dark);
      font-size: 16px;
    }

    .bell-icon {
      display: inline-block;
      filter: grayscale(1);
      opacity: 0.6;
      transform-origin: 50% 10%;
    }

    .has-news .bell-icon {
      filter: none;
      opacity: 1;
    }

    .ring .bell-icon {
      animation: ring 0.9s ease-in-out 2;
    }

    .count {
      position: absolute;
      top: -6px;
      right: -6px;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: 9px;
      border: 2px solid var(--mk-sky);
      background: var(--mk-red);
      color: #fff;
      font-size: 10px;
      line-height: 14px;
      text-align: center;
    }

    @keyframes ring {
      0%, 100% { transform: rotate(0); }
      20% { transform: rotate(18deg); }
      40% { transform: rotate(-16deg); }
      60% { transform: rotate(10deg); }
      80% { transform: rotate(-6deg); }
    }
  `],
})
export class HudComponent {
  readonly store = inject(GameStore);
}
