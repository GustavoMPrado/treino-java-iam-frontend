import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { Dashboard } from './features/dashboard/dashboard';
import { Usuarios } from './features/usuarios/usuarios';
import { Permissoes } from './features/permissoes/permissoes';
import { Auditoria } from './features/auditoria/auditoria';
import { Perfil } from './features/perfil/perfil';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'usuarios', component: Usuarios },
      { path: 'permissoes', component: Permissoes },
      { path: 'auditoria', component: Auditoria },
      { path: 'perfil', component: Perfil }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
