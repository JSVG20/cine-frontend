import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { cargarCatalogosDePrueba } from '../../../core/catalogos/catalogos.testing';

import { API_URL } from '../../../core/config';
import { VerificarCorreo } from './verificar-correo';

function configurar(queryParams: Record<string, string>) {
  TestBed.configureTestingModule({
    imports: [VerificarCorreo],
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: { get: (k: string) => queryParams[k] ?? null } } } },
    ],
  });
  const router = TestBed.inject(Router);
  const navegar = vi.spyOn(router, 'navigate').mockResolvedValue(true);
  const http = TestBed.inject(HttpTestingController);
  cargarCatalogosDePrueba(http);
  return { navegar, http };
}

describe('VerificarCorreo', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.useRealTimers());

  it('sin correo en la direccion vuelve al registro', () => {
    const { navegar } = configurar({});
    TestBed.createComponent(VerificarCorreo);
    expect(navegar).toHaveBeenCalledWith(['/register']);
  });

  it('no envia nada si el codigo no tiene 6 digitos', async () => {
    const { http } = configurar({ email: 'ana@x.com' });
    const fixture: ComponentFixture<VerificarCorreo> = TestBed.createComponent(VerificarCorreo);
    await fixture.whenStable();
    fixture.componentInstance.form.setValue({ codigo: '123' });
    fixture.componentInstance.onSubmit();
    http.expectNone(() => true);
    expect(fixture.componentInstance.form.touched).toBe(true);
  });

  it('con el codigo correcto guarda la sesion y entra a la cartelera; un doble clic envia una sola peticion', async () => {
    const { http, navegar } = configurar({ email: 'ana@x.com' });
    const fixture = TestBed.createComponent(VerificarCorreo);
    await fixture.whenStable();
    const c = fixture.componentInstance;

    const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }));
    c.form.setValue({ codigo: '123456' });
    c.onSubmit();
    c.onSubmit(); // segundo clic mientras espera

    const req = http.expectOne(`${API_URL}/auth/verify-email`);
    expect(req.request.body).toEqual({ email: 'ana@x.com', codigo: '123456' });
    req.flush({ token: `x.${payload}.y`, nombre: 'Ana', email: 'ana@x.com', role: 'Cliente' });

    expect(localStorage.getItem('auth_token')).toContain('.');
    expect(navegar).toHaveBeenCalledWith(['/cartelera']);
  });

  it('con un codigo incorrecto muestra el mensaje del servidor, limpia el campo y libera el boton', async () => {
    const { http } = configurar({ email: 'ana@x.com' });
    const fixture = TestBed.createComponent(VerificarCorreo);
    await fixture.whenStable();
    const c = fixture.componentInstance;

    c.form.setValue({ codigo: '000000' });
    c.onSubmit();
    http
      .expectOne(`${API_URL}/auth/verify-email`)
      .flush({ message: 'El código es incorrecto o ya venció.' }, { status: 400, statusText: 'Bad Request' });

    expect(c.errorMessage()).toBe('El código es incorrecto o ya venció.');
    expect(c.form.controls.codigo.value).toBe('');
    expect(c.loading()).toBe(false);
    expect(localStorage.getItem('auth_token')).toBeNull();
  });

  it('el reenvio espera 60 segundos y luego se puede volver a pedir', async () => {
    vi.useFakeTimers();
    const { http } = configurar({ email: 'ana@x.com', nuevo: '1' });
    const fixture = TestBed.createComponent(VerificarCorreo);
    const c = fixture.componentInstance;

    expect(c.segundos()).toBe(60);
    c.reenviar(); // todavia en espera: no hace nada
    http.expectNone(() => true);

    vi.advanceTimersByTime(60_000);
    expect(c.segundos()).toBe(0);

    c.reenviar();
    c.reenviar(); // doble clic
    http.expectOne(`${API_URL}/auth/resend-code`).flush({ message: 'ok' });
    expect(c.segundos()).toBe(60);
    expect(c.info()).toContain('código nuevo');
    fixture.destroy(); // limpia el temporizador
  });
});