import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadComponent: () => import('./features/home/home.page').then(m => m.HomePage)
  },
  {
    path: 'ocio',
    loadComponent: () => import('./features/ocio/ocio.page').then(m => m.OcioPage)
  },
  {
    path: 'recuerdos',
    loadComponent: () => import('./features/recuerdos/recuerdos.page').then(m => m.RecuerdosPage)
  },
  {
    path: 'gastos',
    loadComponent: () => import('./features/gastos/gastos.page').then(m => m.GastosPage)
  }
];
