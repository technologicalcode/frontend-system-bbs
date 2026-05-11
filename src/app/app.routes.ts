import { Routes } from '@angular/router';

import { loginRoute } from './routes/login.routes';
import { shellRoute } from './routes/shell.routes';

export const routes: Routes = [
  loginRoute,
  shellRoute,
  { path: '**', redirectTo: '/dashboard' },
];
