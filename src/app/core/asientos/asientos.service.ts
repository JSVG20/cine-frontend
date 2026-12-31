import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";
import { API_URL } from "../config";
import { MapaAsientos, PosicionAsiento } from "../models/asientos.models";

@Injectable({ providedIn: 'root' })
export class AsientosService {
    private http = inject(HttpClient);

    private url(funcionId: number): string{
        return `${API_URL}/funciones/${funcionId}/asientos`;
    }

    mapa(funcionId: number): Observable<MapaAsientos> {
        return this.http.get<MapaAsientos>(this.url(funcionId));
    }

    retener(funcionId: number, asientos: PosicionAsiento[]): Observable<MapaAsientos> {
        return this.http.put<MapaAsientos>(this.url(funcionId), { asientos });    
    }

    liberar(funcionId: number): Observable<MapaAsientos>{
        return this.http.delete<MapaAsientos>(this.url(funcionId));
    }
}