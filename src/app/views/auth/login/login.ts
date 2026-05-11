import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, switchMap } from 'rxjs';

import { AuthService } from '../../../core/auth/auth.service';
import type { LoginApiResponse } from '../../../core/auth/auth.types';
import { SessionService } from '../../../core/auth/session.service';
import { LoginService } from './login.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
})
export class LoginComponent {
  private readonly loginSrv = inject(LoginService);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  username = signal('');
  password = signal('');
  /** true = texto visible; false = oculto como password */
  passwordVisible = signal(false);

  onSubmit(event: Event): void {
    event.preventDefault();
    const rawReturn = this.route.snapshot.queryParamMap.get('returnUrl');
    const returnUrl =
      rawReturn && rawReturn.startsWith('/') && !rawReturn.startsWith('//')
        ? rawReturn
        : '/dashboard';

    this.loginSrv
      .login({ username: this.username(), password: this.password() })
      .pipe(
        switchMap((response: LoginApiResponse) => {
          const token = response?.data?.access_token;
          if (response?.status !== true || !token) {
            console.warn(response?.message ?? 'Login no válido');
            return EMPTY;
          }
          this.auth.setSession(token, response.data?.user ?? null);
          return this.session.fetchSession();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (sessionRes) => {
          if (sessionRes === null) {
            console.warn('No se pudo validar la sesión con el servidor.');
            return;
          }
          void this.router.navigateByUrl(returnUrl);
        },
        error: (err: unknown) => {
          console.error(err);
        },
      });
  }
}

