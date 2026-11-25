import { TestBed } from '@angular/core/testing';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';

import { PeliculaDetalle } from './detalle-pelicula';

registerLocaleData(localeEs);

const configurar = (id: string) => {
  TestBed.configureTestingModule({
    imports: [PeliculaDetalle],
    providers: [
      provideRouter([]),
      { provide: LOCALE_ID, useValue: 'es' },
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id }) } } },
    ],
  });
  const fixture = TestBed.createComponent(PeliculaDetalle);
  return { fixture, http: TestBed.inject(HttpTestingController) };
};

describe('PeliculaDetalle', () => {
  it('agrupa las funciones por dia y por sede', () => {
    const { fixture, http } = configurar('1');
    const c = fixture.componentInstance;

    http.expectOne((r) => r.url.endsWith('/peliculas/1')).flush({
      id: 1, titulo: 'X', sinopsis: 's', generos: ['Drama'], duracionMin: 90, clasificacion: '+12',
      estado: 'EnCartelera', fechaEstreno: '2026-11-01', director: 'D', reparto: ['A'], colorA: '#000', colorB: '#fff', posterUrl: null,
      funciones: [
        { id: 1, sede: 'Sede Norte', sala: 'Sala 1', formato: '2D', idioma: 'Doblada', inicio: '2026-11-25T21:00:00', precio: 5.5 },
        { id: 2, sede: 'Sede Centro', sala: 'Sala 2', formato: '3D', idioma: 'Doblada', inicio: '2026-11-25T19:00:00', precio: 7 },
        { id: 3, sede: 'Sede Centro', sala: 'Sala 2', formato: '3D', idioma: 'Doblada', inicio: '2026-11-25T16:45:00', precio: 7 },
        { id: 4, sede: 'Sede Centro', sala: 'Sala 2', formato: '2D', idioma: 'Doblada', inicio: '2026-11-26T19:00:00', precio: 5.5 },
      ],
    });

    expect(c.dias()).toEqual(['2026-11-25', '2026-11-26']);
    const grupos = c.porSede();
    expect(grupos.map((g) => g.sede)).toEqual(['Sede Centro', 'Sede Norte']);
    expect(grupos[0].funciones.map((f) => c.hora(f))).toEqual(['16:45', '19:00']);

    c.elegirDia('2026-11-26');
    expect(c.porSede().length).toBe(1);
  });

  it('etiqueta las fechas del menu desplegable', () => {
    const { fixture } = configurar('1');
    const c = fixture.componentInstance;
    const hoy = new Date();
    const clave = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const manana = new Date(hoy);
    manana.setDate(hoy.getDate() + 1);

    expect(c.etiquetaDia(clave(hoy))).toMatch(/^Hoy · /);
    expect(c.etiquetaDia(clave(manana))).toMatch(/^Mañana · /);
    expect(c.etiquetaDia('2030-01-15')).toBe('mar 15 ene');
  });

  it('muestra "no encontrada" si la API responde 404', () => {
    const { fixture, http } = configurar('999');
    http.expectOne((r) => r.url.endsWith('/peliculas/999')).flush({ message: 'x' }, { status: 404, statusText: 'Not Found' });
    expect(fixture.componentInstance.error()).toBe('Película no encontrada.');
  });

  it('no llama a la API si el id no es valido', () => {
    const { fixture, http } = configurar('abc');
    http.expectNone(() => true);
    expect(fixture.componentInstance.error()).toBe('Película no encontrada.');
  });
});