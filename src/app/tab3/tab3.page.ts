import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AlertController, IonContent, IonHeader, IonIcon, IonToolbar } from '@ionic/angular/standalone';
import { Subscription, catchError, of, switchMap, timer } from 'rxjs';
import { ApiService } from '../core/api.service';
import { GameStore } from '../core/game.store';
import { Leaderboard } from '../core/models';
import { CompactPipe, PctPipe, ShellsPipe, TimeAgoPipe, formatDuration } from '../core/format';
import { HudComponent } from '../shared/hud/hud.component';
import { StreakFlameComponent } from '../shared/streak-flame/streak-flame.component';

type Segment = 'portfolio' | 'ranking';

// Portfel gracza: poziom, wartość, akcje, historia + ranking
@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  imports: [IonHeader, IonToolbar, IonContent, IonIcon, RouterLink, HudComponent, StreakFlameComponent, ShellsPipe, PctPipe, CompactPipe, TimeAgoPipe],
})
export class Tab3Page {
  readonly store = inject(GameStore);
  private api = inject(ApiService);
  private alertCtrl = inject(AlertController);

  readonly segment = signal<Segment>('portfolio');
  readonly leaderboard = signal<Leaderboard | null>(null);
  private leaderboardSub: Subscription | null = null;

  readonly levelProgress = computed(() => {
    const me = this.store.me();
    if (!me) return 0;
    const span = me.nextLevelXp - me.levelStartXp;
    return span > 0 ? Math.min(100, ((me.xp - me.levelStartXp) / span) * 100) : 0;
  });

  ionViewDidEnter() {
    void this.store.refreshPortfolio();
    if (this.segment() === 'ranking') {
      this.startLeaderboard();
    }
  }

  ionViewWillLeave() {
    this.stopLeaderboard();
  }

  selectSegment(segment: Segment) {
    this.segment.set(segment);
    if (segment === 'ranking') {
      this.startLeaderboard();
    } else {
      this.stopLeaderboard();
    }
  }

  private startLeaderboard() {
    this.stopLeaderboard();
    this.leaderboardSub = timer(0, 10000)
      .pipe(switchMap(() => this.api.leaderboard().pipe(catchError(() => of(null)))))
      .subscribe(entries => {
        if (entries) this.leaderboard.set(entries);
      });
  }

  private stopLeaderboard() {
    this.leaderboardSub?.unsubscribe();
    this.leaderboardSub = null;
  }

  readonly seasonEnds = computed(() => {
    const v = this.store.seasonView();
    if (!v) return '';
    if (v.status === 'UPCOMING') return `start za ${formatDuration(v.remainingMs)}`;
    if (v.status === 'FINISHED') return 'sezon zakończony';
    if (v.status === 'BREAK') return `zakończony · następny start za ${formatDuration(v.remainingMs)}`;
    return `koniec za ${formatDuration(v.remainingMs)}`;
  });

  medal(rank: number) {
    return rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}.`;
  }

  async editNickname() {
    const alert = await this.alertCtrl.create({
      header: 'Twoja ksywka',
      inputs: [{ name: 'nickname', type: 'text', value: this.store.me()?.nickname ?? '', attributes: { maxlength: 24 } }],
      buttons: [
        { text: 'Anuluj', role: 'cancel' },
        {
          text: 'Zapisz',
          handler: (data: { nickname?: string }) => {
            const nickname = (data.nickname ?? '').trim();
            if (nickname) {
              void this.store.updateNickname(nickname);
            }
          },
        },
      ],
    });
    await alert.present();
  }
}
