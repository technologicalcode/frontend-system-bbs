import { Route } from '@angular/router';

import { guestGuard } from '../core/auth/guest.guard';

export const loginRoute: Route = {
  path: 'login',
  loadComponent: () => import('../views/auth/login/login').then((m) => m.LoginComponent),
  canActivate: [guestGuard],
};
