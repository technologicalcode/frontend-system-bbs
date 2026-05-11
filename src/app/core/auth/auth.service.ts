import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

const STORAGE_TOKEN = 'system_bbs_access_token';
const STORAGE_USER = 'system_bbs_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly doc = inject(DOCUMENT);

  private get storage(): Storage | null {
    return this.doc.defaultView?.localStorage ?? null;
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  getAccessToken(): string | null {
    return this.storage?.getItem(STORAGE_TOKEN) ?? null;
  }

  getUser(): unknown | null {
    const raw = this.storage?.getItem(STORAGE_USER);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      return null;
    }
  }

  setSession(accessToken: string, user: unknown): void {
    this.storage?.setItem(STORAGE_TOKEN, accessToken);
    try {
      this.storage?.setItem(STORAGE_USER, JSON.stringify(user));
    } catch {
      this.storage?.removeItem(STORAGE_USER);
    }
  }

  /** Actualiza solo el usuario en localStorage (mantiene el mismo access_token). */
  patchUser(user: unknown): void {
    try {
      this.storage?.setItem(STORAGE_USER, JSON.stringify(user));
    } catch {
      this.storage?.removeItem(STORAGE_USER);
    }
  }

  /**
   * Limpia token y usuario en localStorage.
   * La cookie HttpOnly `refresh_token` no es borrable desde JS; si el backend expone
   * `POST .../logout` (o similar), conviene llamarlo con `withCredentials: true` antes o después.
   */
  clearSession(): void {
    this.storage?.removeItem(STORAGE_TOKEN);
    this.storage?.removeItem(STORAGE_USER);
  }
}
