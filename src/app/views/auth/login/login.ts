import { Component } from '@angular/core';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
})
export class LoginComponent {
  /** Envío del formulario; enlazar con auth cuando exista el flujo. */
  onSubmit(event: Event): void {
    event.preventDefault();
  }
}
