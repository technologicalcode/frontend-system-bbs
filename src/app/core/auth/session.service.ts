import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';

import { environment } from '../../../environments/environments';
import type {
  SessionApiResponse,
  SessionData,
  SessionMenuApiItem,
  SessionMenuItem,
} from './auth.types';
import { AuthService } from './auth.service';
import { MENU_TAIGA_ICON_DEFAULT } from '../navigation/taiga-menu-icons';

/**
 * GET /api/auth/session: valida token, sincroniza usuario, roles, permisos y menú.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  /** Última respuesta `data` de session (usuario, roles, permisos, menú crudo). */
  readonly sessionData = signal<SessionData | null>(null);

  /** Menú lateral derivado de `sessionData().menu` (orden del backend). */
  readonly menuItems = computed(() => this.buildMenuItems(this.sessionData()?.menu ?? []));

  private sessionUrl(): string {
    return `${environment.apiUrlAuthVS.replace(/\/+$/, '')}/session`;
  }

  clearNavigationState(): void {
    this.sessionData.set(null);
  }

  /** Indica si el usuario tiene un permiso por `codigo` (según última session cargada). */
  hasPermission(codigo: string): boolean {
    return (this.sessionData()?.permisos ?? []).some((p) => p.codigo === codigo);
  }

  fetchSession(): Observable<SessionApiResponse | null> {
    if (!this.auth.getAccessToken()) {
      this.clearNavigationState();
      return of(null);
    }

    return this.http.get<SessionApiResponse>(this.sessionUrl()).pipe(
      map((res) => this.applySessionResponse(res)),
      catchError(() => {
        this.auth.clearSession();
        this.clearNavigationState();
        return of(null);
      }),
    );
  }

  loadSessionOnStartup(): Observable<void> {
    if (!this.auth.getAccessToken()) {
      this.clearNavigationState();
      return of(undefined);
    }
    return this.fetchSession().pipe(map(() => undefined));
  }

  private applySessionResponse(res: SessionApiResponse): SessionApiResponse | null {
    if (!res.status || !res.data) {
      this.auth.clearSession();
      this.clearNavigationState();
      return null;
    }

    const { data } = res;
    this.sessionData.set(data);

    if (data.access_token) {
      this.auth.setSession(data.access_token, data.user);
    } else {
      this.auth.patchUser(data.user);
    }

    return res;
  }

  private buildMenuItems(items: SessionMenuApiItem[]): SessionMenuItem[] {
    const out: SessionMenuItem[] = [];
    const visit = (list: SessionMenuApiItem[]) => {
      const sorted = [...list].sort((a, b) => a.orden - b.orden);
      for (const item of sorted) {
        out.push(this.toMenuItem(item));
        if (item.hijos?.length) {
          visit(item.hijos);
        }
      }
    };
    visit(items);
    return out;
  }

  private toMenuItem(item: SessionMenuApiItem): SessionMenuItem {
    const path = item.path.startsWith('/') ? item.path : `/${item.path}`;
    const icon = item.icono?.trim() || MENU_TAIGA_ICON_DEFAULT;
    return {
      path,
      label: item.nombre,
      icon,
      exact: path === '/dashboard',
      disabled: false,
    };
  }
}
