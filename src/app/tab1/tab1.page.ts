import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonContent } from '@ionic/angular/standalone';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [IonHeader, IonToolbar, IonContent],
})
export class Tab1Page {
  private router = inject(Router);

  goToLevel(levelNumber: number) {
    this.router.navigate(['/level'], { queryParams: { level: levelNumber } });
  }
}
