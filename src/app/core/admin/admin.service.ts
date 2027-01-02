import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { PeliculaAdmin, PeliculaGuardar, ReporteVentas ,UsuarioAdmin } from '../models/admin.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private base = `${API_URL}/admin`;

  peliculas(): Observable<PeliculaAdmin[]> {
    return this.http.get<PeliculaAdmin[]>(`${this.base}/peliculas`);
  }

  pelicula(id: number): Observable<PeliculaAdmin> {
    return this.http.get<PeliculaAdmin>(`${this.base}/peliculas/${id}`);
  }

  crearPelicula(datos: PeliculaGuardar): Observable<PeliculaAdmin> {
    return this.http.post<PeliculaAdmin>(`${this.base}/peliculas`, datos);
  }

  actualizarPelicula(id: number, datos: PeliculaGuardar): Observable<PeliculaAdmin> {
    return this.http.put<PeliculaAdmin>(`${this.base}/peliculas/${id}`, datos);
  }

  eliminarPelicula(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/peliculas/${id}`);
  }

  usuarios(q = ''): Observable<UsuarioAdmin[]> {
    const params = q.trim() ? new HttpParams().set('q', q.trim()) : undefined;
    return this.http.get<UsuarioAdmin[]>(`${this.base}/usuarios`, { params });
  }

  cambiarRol(id: string, role: string): Observable<UsuarioAdmin> {
    return this.http.put<UsuarioAdmin>(`${this.base}/usuarios/${id}/rol`, { role });
  }
  
    reporteVentas(desde?: string, hasta?: string): Observable<ReporteVentas> {
    let params = new HttpParams();
    if (desde) params = params.set('desde', desde);
    if (hasta) params = params.set('hasta', hasta);
    return this.http.get<ReporteVentas>(`${this.base}/reportes/ventas`, { params });
  }
}