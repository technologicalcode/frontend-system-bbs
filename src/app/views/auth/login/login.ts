import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LoginService } from './login.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
})
export class LoginComponent {

  private readonly loginSrv = inject(LoginService);
  private readonly destroyRef = inject(DestroyRef);

  username = signal('');
  password = signal('');
  /** true = texto visible; false = oculto como password */
  passwordVisible = signal(false);

  /** Envío del formulario; enlazar con auth cuando exista el flujo. */
  onSubmit(event: Event): void {
    console.log({ username: this.username(), password: this.password() });
    this.loginSrv.login({ username: this.username(), password: this.password() })
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: (response: any) => {
        console.log(response);
      },
      error: (error: any) => {
        console.error(error);
      }
    });
  }

}
