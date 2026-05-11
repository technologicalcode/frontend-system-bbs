import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs';

import { AuthService } from '../../core/auth/auth.service';
import { SessionService } from '../../core/auth/session.service';
import { shellNavFallback } from '../../core/navigation/shell-nav.fallback';
import { MENU_TAIGA_ICON_DEFAULT } from '../../core/navigation/taiga-menu-icons';
import { TuiIcon } from '@taiga-ui/core/components/icon';
import { TuiAvatar } from '@taiga-ui/kit/components/avatar';
import { TuiBadgeNotification } from '@taiga-ui/kit/components/badge-notification';
import { TuiBadgedContentComponent } from '@taiga-ui/kit/components/badged-content';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    TuiIcon,
    TuiBadgedContentComponent,
    TuiBadgeNotification,
    TuiAvatar,
  ],
  templateUrl: './main-layout.html',
})
export class MainLayoutComponent {
  /** Backend / fallback deben usar referencias tipo `@prefijo.segmento`; ver `taiga-menu-icons.ts`. */
  readonly menuTaigaIconDefault = MENU_TAIGA_ICON_DEFAULT;

  private readonly auth = inject(AuthService);
  readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  /** Menú estático si session no trae `menu` (mismas rutas/permisos que en `shell.routes.ts`). */
  readonly navFallback = shellNavFallback;

  /** Solo iconos; en hover el sidebar vuelve a ancho completo (desktop). */
  readonly sidebarCollapsed = signal(false);

  /** Drawer lateral en vista menor a 768px. */
  readonly mobileNavOpen = signal(false);

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.closeMobileNav());

    this.destroyRef.onDestroy(() => {
      this.doc.body.style.overflow = '';
    });
  }

  toggleMobileNav(): void {
    const next = !this.mobileNavOpen();
    this.mobileNavOpen.set(next);
    this.doc.body.style.overflow = next ? 'hidden' : '';
  }

  closeMobileNav(): void {
    if (!this.mobileNavOpen()) return;
    this.mobileNavOpen.set(false);
    this.doc.body.style.overflow = '';
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update((v) => !v);
  }

  logout(): void {
    this.closeMobileNav();
    this.auth.clearSession();
    this.session.clearNavigationState();
    void this.router.navigate(['/login']);
  }
}
