import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environments";
import { LoginInterfaceInter } from "../interface/login.interface";

@Injectable(
 {providedIn: 'root'}
)
export class LoginService {
  private http = inject(HttpClient);

  login(credentials:LoginInterfaceInter){
   return this.http.post<any>(`${environment.apiUrlAuth}login`, credentials);
  }
}