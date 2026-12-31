import { TestBed } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';

import { API_URL } from '../../core/config';
import { MapaAsientos } from '../../core/models/asientos.models';
import { SeleccionAsientos } from './seleccion-asientos';

registerLocaleData(localeEs);

const mapa = (parcial: Partial<MapaAsientos> = {}): MapaAsientos => ({
  funcionId: 5,
  peliculaId: 2,
  pelicula: 'Dune',
  sede: 'Sede Centro',
  sala: 'Sala 1',
  formato: '2D',
  idioma: 'Doblada',
  inicio: '2026-12-26T19:00:00',
  precio: 5.5,
  filas: 3,
  columnas: 4,
  maxPorCompra: 2,
  minutosRetencion: 8,
  ocupados: [{ fila: 0, columna: 0 }],
  mios: [],
  expiraEn: null,
  ...parcial,
});

const configurar = (id = '5') => {
  TestBed.configureTestingModule({
    imports: [SeleccionAsientos],
    providers: [
      provideRouter([]),
      { provide: LOCALE_ID, useValue: 'es' },
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id }) } } },
    ],
  });
  const fixture = TestBed.createComponent(SeleccionAsientos);
  const http = TestBed.inject(HttpTestingController);
  return { fixture, http, c: fixture.componentInstance };
};

const url = `${API_URL}/funciones/5/asientos`;

describe('SeleccionAsientos', () => {
  it('carga el mapa y marca los asientos ocupados', () => {
    const { c, http } = configurar();
    http.expectOne(url).flush(mapa());

    expect(c.filas().length).toBe(3);
    expect(c.columnas().length).toBe(4);
    expect(c.estado(0, 0)).toBe('Ocupado');
    expect(c.estado(0, 1)).toBe('Libre');
  });

  it('un id invalido muestra error y no pide nada', () => {
    const { c, http } = configurar('abc');
    http.expectNone(url);
    expect(c.error()).toBe('Función no encontrada.');
  });

  it('elige y quita asientos, y respeta el maximo', () => {
    const { c, http } = configurar();
    http.expectOne(url).flush(mapa());

    c.alternar(0, 1);
    c.alternar(0, 2);
    expect(c.seleccion().length).toBe(2);
    expect(c.total()).toBe(11);
    expect(c.nombres()).toBe('A2, A3');

    c.alternar(1, 0);
    expect(c.seleccion().length).toBe(2);
    expect(c.aviso()).toContain('hasta 2');

    c.alternar(0, 1);
    expect(c.estado(0, 1)).toBe('Libre');
    expect(c.seleccion().length).toBe(1);
  });

  it('no deja elegir un asiento ocupado', () => {
    const { c, http } = configurar();
    http.expectOne(url).flush(mapa());

    c.alternar(0, 0);
    expect(c.seleccion().length).toBe(0);
  });

  it('reservar envia los asientos y muestra la retencion', () => {
    const { fixture, c, http } = configurar();
    http.expectOne(url).flush(mapa());

    c.alternar(1, 1);
    c.reservar();
    c.reservar();

    const req = http.expectOne(url);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ asientos: [{ fila: 1, columna: 1 }] });

    const expira = new Date(Date.now() + 8 * 60_000).toISOString();
    req.flush(mapa({ mios: [{ fila: 1, columna: 1 }], expiraEn: expira }));

    expect(c.retenido()).toBe(true);
    expect(c.sinCambios()).toBe(true);
    expect(c.segundosRestantes()).toBeGreaterThan(470);
    expect(c.aviso()).toContain('8 minutos');
    fixture.destroy();
  });

  it('si otra persona tomo un asiento, muestra el aviso y lo quita de la seleccion', () => {
    const { c, http } = configurar();
    http.expectOne(url).flush(mapa());

    c.alternar(1, 1);
    c.alternar(1, 2);
    c.reservar();

    http.expectOne(url).flush(
      {
        message: 'Alguno de los asientos acaba de ser tomado por otra persona. Elige otros.',
        mapa: mapa({ ocupados: [{ fila: 0, columna: 0 }, { fila: 1, columna: 1 }] }),
      },
      { status: 409, statusText: 'Conflict' },
    );

    expect(c.error()).toContain('acaba de ser tomado');
    expect(c.estado(1, 1)).toBe('Ocupado');
    expect(c.seleccion()).toEqual([{ fila: 1, columna: 2 }]);
  });

  it('liberar vuelve a pedir el mapa sin asientos propios', () => {
    const { c, http } = configurar();
    const expira = new Date(Date.now() + 5 * 60_000).toISOString();
    http.expectOne(url).flush(mapa({ mios: [{ fila: 2, columna: 3 }], expiraEn: expira }));
    expect(c.seleccion().length).toBe(1);

    c.liberar();
    const req = http.expectOne(url);
    expect(req.request.method).toBe('DELETE');
    req.flush(mapa());

    expect(c.retenido()).toBe(false);
    expect(c.seleccion().length).toBe(0);
    expect(c.aviso()).toContain('Liberaste');
  });

    it('marca elegidos y ocupados, y deja pasillos segun las columnas', () => {
    const { c, http } = configurar();
    http.expectOne(url).flush(mapa({ columnas: 14 }));

    c.alternar(1, 1);
    expect(c.esElegido(1, 1)).toBe(true);
    expect(c.esElegido(0, 0)).toBe(false);
    expect(c.esOcupado(0, 0)).toBe(true);
    expect([...Array(14).keys()].filter((i) => c.HPasillo(i))).toEqual([2, 10]);
  });
});