import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { PeliculaDetalle, PeliculaResumen } from '../models/cartelera.models';

@Injectable({ providedIn: 'root' })
export class PeliculasService {
  private http = inject(HttpClient);
  private apiUrl = `${API_URL}/peliculas`;

  listar(): Observable<PeliculaResumen[]> {
    return this.http.get<PeliculaResumen[]>(this.apiUrl);
  }

  detalle(id: number): Observable<PeliculaDetalle> {
    return this.http.get<PeliculaDetalle>(`${this.apiUrl}/${id}`);
  }
}