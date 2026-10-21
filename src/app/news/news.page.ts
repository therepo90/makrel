import { Component, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonToolbar } from '@ionic/angular/standalone';
import { GameStore } from '../core/game.store';
import { PctPipe, TimeAgoPipe } from '../core/format';
import { HudComponent } from '../shared/hud/hud.component';
import { KIND_LABELS, eventStatus } from '../core/indicators';

// Wieści z rafy: wszystkie wydarzenia giełdowe z ich (ujawnionym później) wpływem na kurs
@Component({
  selector: 'app-news',
  templateUrl: 'news.page.html',
  styleUrls: ['news.page.scss'],
  imports: [IonHeader, IonToolbar, IonContent, RouterLink, HudComponent, TimeAgoPipe, PctPipe],
})
export class NewsPage {
  readonly store = inject(GameStore);
  private visible = signal(false);

  constructor() {
    // dopóki zakładka jest otwarta, nowe wieści od razu są "przeczytane"
    effect(() => {
      if (this.visible() && this.store.events().length) {
        this.store.markNewsRead();
      }
    });
  }

  ionViewDidEnter() {
    this.visible.set(true);
  }

  ionViewWillLeave() {
    this.visible.set(false);
  }

  readonly status = eventStatus;
  readonly kindLabels = KIND_LABELS;
}
