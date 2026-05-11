import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import type { PermissionRouteData } from './permission-route.data';
import { SessionService } from './session.service';

/**
 * Exige permisos según `Route.data` ({@link PermissionRouteData}).
 * Si no cumple, redirige a `/dashboard` (ajusta la URL si prefieres otra vista).
 */
export const permissionGuard: CanActivateFn = (route) => {
  const session = inject(SessionService);
  const router = inject(Router);
  const data = route.data as PermissionRouteData;

  const codes: string[] = [];
  if (data.permission) {
    codes.push(data.permission);
  }
  if (data.permissions?.length) {
    codes.push(...data.permissions);
  }
  if (!codes.length) {
    return true;
  }

  const unique = [...new Set(codes)];
  const mode = data.permissionMode ?? 'all';
  const ok =
    mode === 'any'
      ? unique.some((c) => session.hasPermission(c))
      : unique.every((c) => session.hasPermission(c));

  if (ok) {
    return true;
  }
  return router.createUrlTree(['/dashboard'], {
    queryParams: { acceso: 'denegado' },
  });
};
