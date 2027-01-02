import { TestBed } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { API_URL } from '../../core/config';
import { MapaAsientos } from '../../core/models/asientos.models';
import { Compra } from '../../core/models/compras.models';
import { Pago } from './pago';

registerLocaleData(localeEs);

const mapa = (parcial: Partial<MapaAsientos> = {}): MapaAsientos => ({
  funcionId: 5,
  peliculaId: 2,
  pelicula: 'Dune',
  sede: 'Sede Centro',
  sala: 'Sala 1',
  formato: '2D',
  idioma: 'Doblada',
  inicio: '2026-12-31T19:00:00',
  precio: 5.5,
  filas: 3,
  columnas: 4,
  maxPorCompra: 4,
  minutosRetencion: 8,
  ocupados: [],
  mios: [{ fila: 0, columna: 2 }, { fila: 0, columna: 1 }],
  expiraEn: '2026-12-31T00:08:00Z',
  ...parcial,
});

const compra: Compra = {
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
};

const configurar = (id = '5') => {
  TestBed.configureTestingModule({
    imports: [Pago],
    providers: [
      provideRouter([]),
      { provide: LOCALE_ID, useValue: 'es' },
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id }) } } },
    ],
  });
  const fixture = TestBed.createComponent(Pago);
  const http = TestBed.inject(HttpTestingController);
  return { fixture, http, c: fixture.componentInstance };
};

const urlMapa = `${API_URL}/funciones/5/asientos`;
const urlCompra = `${API_URL}/funciones/5/compras`;

describe('Pago', () => {
  it('muestra el resumen con asientos ordenados y el total', () => {
    const { c, http } = configurar();
    http.expectOne(urlMapa).flush(mapa());

    expect(c.cantidad()).toBe(2);
    expect(c.asientos()).toBe('A2, A3');
    expect(c.total()).toBe(11);
    expect(c.vence()).not.toBeNull();
  });

  it('sin asientos reservados no deja pagar', () => {
    const { c, http } = configurar();
    http.expectOne(urlMapa).flush(mapa({ mios: [], expiraEn: null }));

    c.pagar();
    http.expectNone(urlCompra);
    expect(c.cantidad()).toBe(0);
  });

  it('un id invalido muestra error y no pide nada', () => {
    const { c, http } = configurar('abc');
    http.expectNone(urlMapa);
    expect(c.error()).toBe('Función no encontrada.');
  });

  it('pagar envia la compra y va a Mis entradas con el codigo', () => {
    const { c, http } = configurar();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    http.expectOne(urlMapa).flush(mapa());

    c.pagar();
    c.pagar();

    const req = http.expectOne(urlCompra);
    expect(req.request.method).toBe('POST');
    req.flush(compra);

    expect(navegar).toHaveBeenCalledWith(['/mis-entradas'], { queryParams: { nueva: 'MC-ABCD1234' } });
    expect(c.pagando()).toBe(false);
  });

    it('muestra el aviso de que no se puede cancelar tras pagar', () => {
    const { fixture, http } = configurar();
    http.expectOne(urlMapa).flush(mapa());
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('no se puede cancelar ni cambiar');
  });

  it('cancelar libera los asientos y va a la cartelera', () => {
    const { c, http } = configurar();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    http.expectOne(urlMapa).flush(mapa());

    c.cancelar();
    c.cancelar();

    const req = http.expectOne(urlMapa);
    expect(req.request.method).toBe('DELETE');
    req.flush(mapa({ mios: [], expiraEn: null }));

    expect(navegar).toHaveBeenCalledWith(['/cartelera']);
    expect(c.cancelando()).toBe(false);
  });

  it('si cancelar falla, muestra el error y no navega', () => {
    const { c, http } = configurar();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    http.expectOne(urlMapa).flush(mapa());

    c.cancelar();
    http.expectOne(urlMapa).flush({ message: 'Error' }, { status: 500, statusText: 'Server Error' });

    expect(c.error()).not.toBe('');
    expect(navegar).not.toHaveBeenCalled();
    expect(c.cancelando()).toBe(false);
  });
  
  it('si la reserva vencio, muestra el mensaje del servidor', () => {
    const { c, http } = configurar();
    http.expectOne(urlMapa).flush(mapa());

    c.pagar();
    http.expectOne(urlCompra).flush(
      { message: 'Tu reserva venció. Elige tus asientos otra vez.' },
      { status: 409, statusText: 'Conflict' },
    );

    expect(c.error()).toContain('venció');
    expect(c.pagando()).toBe(false);
  });
});