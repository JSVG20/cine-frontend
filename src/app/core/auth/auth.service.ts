import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config';
import { AuthResponse, Profile, RegisterRequest, RegisterResponse } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${API_URL}/auth`;
  private tokenKey = 'auth_token';
  private cargandoPerfil = false;

  readonly logueado = signal(false);
  readonly perfil = signal<Profile | null>(null);
  readonly esAdmin = computed(() => this.perfil()?.role === 'Admin');

  constructor() {
    this.logueado.set(this.isAuthenticated());
  }

  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, data);
  }

  verificarEmail(email: string, codigo: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/verify-email`, { email, codigo })
      .pipe(tap((res) => this.saveToken(res.token)));
  }

  reenviarCodigo(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/resend-code`, { email });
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