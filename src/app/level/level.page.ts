import { Component } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton } from '@ionic/angular/standalone';
import {ExploreContainerComponent} from '../explore-container/explore-container.component';

@Component({
  selector: 'app-level',
  templateUrl: 'level.page.html',
  styleUrls: ['level.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, ExploreContainerComponent],
})
export class LevelPage {
  constructor() {}
}

