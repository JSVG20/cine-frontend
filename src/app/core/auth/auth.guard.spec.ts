import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { adminGuard } from './auth.guard';

const perfil = (role: string) => ({
  id: 'u1', nombre: 'Ana', apellido: 'Paz', email: 'ana@x.com', celular: '0911111111', cedula: null,
  fechaNacimiento: '2000-01-01', ciudad: 'Quito', generosFavoritos: [], aceptaPromociones: false, role,
});

describe('adminGuard', () => {
  let http: HttpTestingController;

  const ejecutar = () =>
    TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

  const guardarTokenValido = () => {
    const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }));
    localStorage.setItem('auth_token', `x.${payload}.y`);
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  it('sin sesion manda a /login', () => {
    const r = ejecutar();
    expect(r instanceof UrlTree).toBe(true);
    expect(String(r)).toBe('/login');
  });

  it('un administrador puede entrar', () => {
    guardarTokenValido();
    let resultado: unknown;
    (ejecutar() as Observable<unknown>).subscribe((r) => (resultado = r));
    http.expectOne(`${API_URL}/auth/me`).flush(perfil('Admin'));
    expect(resultado).toBe(true);
  });

  it('un cliente es enviado a la cartelera', () => {
    guardarTokenValido();
    let resultado: unknown;
    (ejecutar() as Observable<unknown>).subscribe((r) => (resultado = r));
    http.expectOne(`${API_URL}/auth/me`).flush(perfil('Cliente'));
    expect(String(resultado)).toBe('/cartelera');
  });

  it('si la API responde 401 manda a /login', () => {
    guardarTokenValido();
    let resultado: unknown;
    (ejecutar() as Observable<unknown>).subscribe((r) => (resultado = r));
    http.expectOne(`${API_URL}/auth/me`).flush({ message: 'x' }, { status: 401, statusText: 'Unauthorized' });
    expect(String(resultado)).toBe('/login');
  });
});