import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config';

export interface AuthResponse {
  token: string;
  nombre: string;
  email: string;
  role: string;
}

export interface RegisterRequest {
  nombre: string;
  apellido: string;
  email: string;
  celular: string;
  cedula: string | null;
  fechaNacimiento: string; // yyyy-MM-dd
  ciudad: string;
  generosFavoritos: string[];
  password: string;
  confirmPassword: string;
  aceptaTerminos: boolean;
  aceptaPromociones: boolean;
}

export interface Profile {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  celular: string;
  cedula: string | null;
  fechaNacimiento: string;
  ciudad: string;
  generosFavoritos: string[];
  aceptaPromociones: boolean;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${API_URL}/auth`;
  private tokenKey = 'auth_token';
  private cargandoPerfil = false;

  /** Estado reactivo de la sesion (lo usa el menu para mostrar "Ingresar" o el nombre). */
  readonly logueado = signal(false);
  readonly perfil = signal<Profile | null>(null);

  constructor() {
    this.logueado.set(this.isAuthenticated());
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/register`, data)
      .pipe(tap((res) => this.saveToken(res.token)));
  }

  login(data: { email: string; password: string }): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, data)
      .pipe(tap((res) => this.saveToken(res.token)));
  }

  me(): Observable<Profile> {
    return this.http.get<Profile>(`${this.apiUrl}/me`);
  }

  logout(): void {
    try {
      localStorage.removeItem(this.tokenKey);
    } catch {
      /* almacenamiento no disponible */
    }
    this.logueado.set(false);
    this.perfil.set(null);
  }

  /** Carga el perfil del usuario (una sola vez por sesion). Si el token no sirve, el interceptor cierra la sesion. */
  cargarPerfil(): void {
    if (this.cargandoPerfil || this.perfil()) return;
    this.cargandoPerfil = true;
    this.me().subscribe({
      next: (p) => {
        this.perfil.set(p);
        this.cargandoPerfil = false;
      },
      error: () => {
        this.cargandoPerfil = false;
      },
    });
  }

  getToken(): string | null {
    try {
      return localStorage.getItem(this.tokenKey);
    } catch {
      return null;
    }
  }

  /** true solo si hay token con formato valido y que no ha expirado. Un token vencido se elimina. */
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    const exp = this.readExp(token);
    if (exp === null || exp * 1000 <= Date.now()) {
      this.logout();
      return false;
    }
    return true;
  }

  private saveToken(token: string): void {
    try {
      localStorage.setItem(this.tokenKey, token);
    } catch {
      /* almacenamiento no disponible */
    }
    this.perfil.set(null);
    this.logueado.set(true);
  }

  private readExp(token: string): number | null {
    try {
      const payload = token.split('.')[1];
      const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      const exp = JSON.parse(json).exp;
      return typeof exp === 'number' ? exp : null;
    } catch {
      return null;
    }
  }
}