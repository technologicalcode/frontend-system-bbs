import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environments";
import { LoginInterfaceInter } from "../interface/login.interface";
import type { LoginApiResponse } from "../../../core/auth/auth.types";

@Injectable(
 {providedIn: 'root'}
)
export class LoginService {
  private http = inject(HttpClient);

  login(credentials: LoginInterfaceInter) {
    return this.http.post<LoginApiResponse>(
      `${environment.apiUrlAuthVS}login`,
      credentials,
      { withCredentials: true },
    );
  }

  /** Refresh explícito (mismo contrato que el interceptor; suele no hacer falta llamarlo a mano). */
  refresh() {
    return this.http.post<LoginApiResponse>(
      `${environment.apiUrlAuthVS}login/refresh`,
      {},
      { withCredentials: true },
    );
  }
}