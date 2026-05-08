import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environments";

@Injectable(
 {providedIn: 'root'}
)
export class LoginService {
  private http = inject(HttpClient);

  login(data:{username:string, password:string}){
   return this.http.post<any>(`${environment.apiUrlAuthVS}login`, {
   ...data,
   });
  }
}