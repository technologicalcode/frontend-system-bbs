import { Routes } from '@angular/router';

import { authGuard } from '../core/auth/auth.guard';
import { permissionGuard } from '../core/auth/permission.guard';
import { AppPermission } from '../core/navigation/app-permissions';

/** Rutas hijas del layout principal (cada una en chunk propio). */
export const shellChildRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('../views/dashboard/dashboard-home/dashboard-home').then(
        (m) => m.DashboardHomeComponent,
      ),
  },
  {
    path: 'reservas',
    loadComponent: () =>
      import('../views/reservas/reservas-page').then((m) => m.ReservasPageComponent),
    canActivate: [permissionGuard],
    data: { permission: AppPermission.RESERVA_VIEW },
  },
  {
    path: 'horario-atencion',
    loadComponent:()=>
      import('../views/horario-atencion/horario-atencion').then((m) => m.HorarioAtencionComponent),
    canActivate: [permissionGuard],
    data: { permission: AppPermission.HA_VIEW },
  }
];

export const shellRoute = {
  path: '',
  loadComponent: () =>
    import('../layouts/main-layout/main-layout').then((m) => m.MainLayoutComponent),
  canActivate: [authGuard],
  children: shellChildRoutes,
};
