import { TestBed } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';

import { API_URL } from '../../core/config';
import { Compra } from '../../core/models/compras.models';
import { MisEntradas } from './mis-entradas';

registerLocaleData(localeEs);

const compra = (parcial: Partial<Compra> = {}): Compra => ({
  id: 1,
  codigo: 'MC-ABCD1234',
  pelicula: 'Dune',
  sede: 'Sede Centro',
  sala: 'Sala 1',
  formato: '2D',
  idioma: 'Doblada',
  inicio: '2026-12-31T19:00:00',
  asientos: 'A2, A3',
  cantidad: 2,
  total: 11,
  creadoEn: '2026-12-31T00:00:00Z',
  vigente: true,
  posterUrl: null,
  colorA: '#4f46e5',
  colorB: '#9333ea',
  ...parcial,
});

const configurar = (nueva: string | null = null) => {
  TestBed.configureTestingModule({
    imports: [MisEntradas],
    providers: [
      provideRouter([]),
      { provide: LOCALE_ID, useValue: 'es' },
      provideHttpClient(),
      provideHttpClientTesting(),
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(nueva ? { nueva } : {}) } },
      },
    ],
  });
  const fixture = TestBed.createComponent(MisEntradas);
  const http = TestBed.inject(HttpTestingController);
  return { fixture, http, c: fixture.componentInstance };
};

const url = `${API_URL}/compras`;

describe('MisEntradas', () => {
  it('lista las compras del usuario', async () => {
    const { fixture, http, c } = configurar();
    http.expectOne(url).flush([compra(), compra({ id: 2, codigo: 'MC-FFFF0000', vigente: false })]);
    await fixture.whenStable();

    expect(c.compras().length).toBe(2);
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('MC-ABCD1234');
    expect(texto).toContain('Pasada');
  });

  it('dibuja un codigo QR por cada entrada', async () => {
    const { fixture, http } = configurar();
    http.expectOne(url).flush([compra(), compra({ id: 2, codigo: 'MC-FFFF0000' })]);
    await fixture.whenStable();

    const qrs = (fixture.nativeElement as HTMLElement).querySelectorAll('svg.qr path');
    expect(qrs.length).toBe(2);
    expect(qrs[0].getAttribute('d')).toMatch(/^M\d+ \d+h1v1h-1z/);
  });

  it('sin compras muestra el mensaje vacio', async () => {
    const { fixture, http } = configurar();
    http.expectOne(url).flush([]);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Todavía no tienes entradas.');
  });

  it('muestra el aviso de compra nueva con su codigo', async () => {
    const { fixture, http, c } = configurar('MC-ABCD1234');
    http.expectOne(url).flush([compra()]);
    await fixture.whenStable();

    expect(c.nueva).toBe('MC-ABCD1234');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Compra realizada');
  });

  it('muestra el error si falla la carga', async () => {
    const { fixture, http, c } = configurar();
    http.expectOne(url).flush({ message: 'Error' }, { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();

    expect(c.error()).not.toBe('');
  });
});