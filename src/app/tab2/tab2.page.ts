import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonContent } from '@ionic/angular/standalone';
import { GameStore } from '../core/game.store';
import { PctPipe, ShellsPipe } from '../core/format';
import { valuationLabel } from '../core/indicators';
import { HudComponent } from '../shared/hud/hud.component';
import { SparklineComponent } from '../shared/sparkline/sparkline.component';
import { SeasonBannerComponent } from '../shared/season-banner/season-banner.component';

type Filter = 'all' | 'mine';

// Giełda: lista spółek z kursami na żywo
@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [IonHeader, IonToolbar, IonContent, RouterLink, HudComponent, SparklineComponent, SeasonBannerComponent, ShellsPipe, PctPipe],
})
export class Tab2Page {
  readonly store = inject(GameStore);
  readonly filter = signal<Filter>('all');
  readonly valuationLabel = valuationLabel;

  readonly companies = computed(() => {
    const list = this.store.companies();
    if (this.filter() === 'mine') {
      const owned = this.store.positionsByTicker();
      return list.filter(c => owned.has(c.ticker));
    }
    return list;
  });
}
