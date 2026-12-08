import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { Auth } from './core/auth/auth';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [
      () => inject(Auth).isAuthenticated()
        ? inject(Router).createUrlTree(['/dashboard'])
        : true
    ],
    loadComponent: () =>
      import('./features/login/login').then(m => m.Login)
  },
  {
    path: '',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadComponent: () =>
      import('./layout/main-layout/main-layout').then(m => m.MainLayout),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'usuarios',
        loadComponent: () =>
          import('./features/usuarios/usuarios').then(m => m.Usuarios)
      },
      {
        path: 'permissoes',
        loadComponent: () =>
          import('./features/permissoes/permissoes').then(m => m.Permissoes)
      },
      {
        path: 'auditoria',
        loadComponent: () =>
          import('./features/auditoria/auditoria').then(m => m.Auditoria)
      },
      {
        path: 'perfil',
        loadComponent: () =>
          import('./features/perfil/perfil').then(m => m.Perfil)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
