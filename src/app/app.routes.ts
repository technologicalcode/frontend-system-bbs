import { Routes } from '@angular/router';

import { LoginComponent } from './views/auth/login/login';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginComponent },
];
