import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";
import { API_URL } from "../config";
import { Compra } from "../models/compras.models";

@Injectable({ providedIn: 'root' })
export class ComprasService
{
  private http = inject(HttpClient);

    comprar(funcionId: number): Observable<Compra> {
      return this.http.post<Compra>(`${API_URL}/funciones/${funcionId}/compras`, {});
    }

    mias(): Observable<Compra[]>{
      return this.http.get<Compra[]>(`${API_URL}/compras`);
    }
}