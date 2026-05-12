import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'level',
    loadComponent: () => import('./level/level.page').then((m) => m.LevelPage),
  },
];
