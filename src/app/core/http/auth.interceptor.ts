import {
  HttpBackend,
  HttpClient,
  HttpContextToken,
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, firstValueFrom, from, switchMap, throwError } from 'rxjs';

import type { LoginApiResponse } from '../auth/auth.types';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../../environments/environments';

/** Marca el retry tras refresh (no se envía al servidor). */
const isAuthRetryAfterRefresh = new HttpContextToken<boolean>(() => false);

function stripQuery(url: string): string {
  const i = url.indexOf('?');
  return i === -1 ? url : url.slice(0, i);
}

/** Rutas que usan el mismo CORS + cookies que el backend. */
function isAppApiUrl(url: string): boolean {
  const u = stripQuery(url);
  const bases = [
    environment.apiUrl,
    environment.apiUrlAuth,
    environment.apiUrlAuthVS,
    environment.apiUrlVS,
  ];
  return bases.some((base) => u.startsWith(base));
}

function authLoginUrls(): string[] {
  const bases = [environment.apiUrlAuth, environment.apiUrlAuthVS];
  return bases.map((b) => `${b.replace(/\/+$/, '')}/login`);
}

function authRefreshUrls(): string[] {
  const bases = [environment.apiUrlAuth, environment.apiUrlAuthVS];
  return bases.map((b) => `${b.replace(/\/+$/, '')}/login/refresh`);
}

function isPostLogin(req: HttpRequest<unknown>): boolean {
  if (req.method !== 'POST') return false;
  const u = stripQuery(req.url);
  return authLoginUrls().includes(u);
}

function isPostRefresh(req: HttpRequest<unknown>): boolean {
  if (req.method !== 'POST') return false;
  const u = stripQuery(req.url);
  return authRefreshUrls().includes(u);
}

/** URL de refresh: misma base que `apiUrlAuth` (alinear env con el host del login). */
function primaryRefreshUrl(): string {
  return `${environment.apiUrlAuth.replace(/\/+$/, '')}/login/refresh`;
}

let refreshInFlight: Promise<string> | null = null;

function refreshAccessToken(auth: AuthService, backend: HttpBackend): Promise<string> {
  if (!refreshInFlight) {
    const bare = new HttpClient(backend);
    refreshInFlight = firstValueFrom(
      bare.post<LoginApiResponse>(primaryRefreshUrl(), {}, { withCredentials: true }),
    )
      .then((res) => {
        const token = res?.data?.access_token;
        if (!res?.status || !token) {
          throw new HttpErrorResponse({ status: 401, statusText: 'Refresh inválido' });
        }
        auth.setSession(token, res.data?.user ?? null);
        return token;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

function applyAuthToRequest(req: HttpRequest<unknown>, auth: AuthService): HttpRequest<unknown> {
  if (!isAppApiUrl(req.url)) {
    return req;
  }
  if (isPostLogin(req)) {
    return req.clone({ withCredentials: true });
  }
  if (isPostRefresh(req)) {
    return req.clone({
      withCredentials: true,
      headers: req.headers.delete('Authorization'),
    });
  }
  const token = auth.getAccessToken();
  let nextReq = req.clone({ withCredentials: true });
  if (token) {
    nextReq = nextReq.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }
  return nextReq;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const backend = inject(HttpBackend);

  const out = applyAuthToRequest(req, auth);

  return next(out).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse) || err.status !== 401) {
        return throwError(() => err);
      }
      if (!isAppApiUrl(req.url) || isPostLogin(req) || isPostRefresh(req)) {
        return throwError(() => err);
      }
      if (req.context.get(isAuthRetryAfterRefresh)) {
        auth.clearSession();
        void router.navigate(['/login']);
        return throwError(() => err);
      }
      return from(refreshAccessToken(auth, backend)).pipe(
        switchMap((token) =>
          next(
            req.clone({
              withCredentials: true,
              context: req.context.set(isAuthRetryAfterRefresh, true),
              setHeaders: {
                Authorization: `Bearer ${token}`,
              },
            }),
          ),
        ),
        catchError(() => {
          auth.clearSession();
          void router.navigate(['/login']);
          return throwError(() => err);
        }),
      );
    }),
  );
};
