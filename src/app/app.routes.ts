import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'company/:ticker',
    loadComponent: () => import('./company/company.page').then((m) => m.CompanyPage),
  },
];
