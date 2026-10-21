import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { GameStore } from './core/game.store';
import { NewsFlashComponent } from './shared/news-flash/news-flash.component';
import { TradeFeedbackComponent } from './shared/trade-feedback/trade-feedback.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, NewsFlashComponent, TradeFeedbackComponent],
})
export class AppComponent {
  private store = inject(GameStore);

  constructor() {
    // giełda żyje cały czas, niezależnie od otwartej zakładki
    this.store.start();
  }
}
