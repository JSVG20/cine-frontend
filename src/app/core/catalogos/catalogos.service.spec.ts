import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../config';
import { CATALOGOS_PRUEBA } from './catalogos.testing';
import { CatalogosService } from './catalogos.service';

describe('CatalogosService', () => {
  let http: HttpTestingController;
  let servicio: CatalogosService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    servicio = TestBed.inject(CatalogosService);
  });

  it('antes de cargar las listas estan vacias', () => {
    expect(servicio.listo()).toBe(false);
    expect(servicio.ciudades()).toEqual([]);
    expect(servicio.reglas()).toBeNull();
  });

  it('carga una sola vez aunque se llame varias veces', () => {
    servicio.cargar();
    servicio.cargar();
    http.expectOne(`${API_URL}/catalogos`).flush(CATALOGOS_PRUEBA);

    servicio.cargar();
    http.expectNone(`${API_URL}/catalogos`);

    expect(servicio.listo()).toBe(true);
    expect(servicio.generos()).toEqual(CATALOGOS_PRUEBA.generos);
    expect(servicio.reglas()?.segundosEntreEnvios).toBe(60);
  });

  it('si falla marca el error y se puede reintentar', () => {
    servicio.cargar();
    http.expectOne(`${API_URL}/catalogos`).flush('x', { status: 500, statusText: 'Error' });
    expect(servicio.error()).toBe(true);
    expect(servicio.listo()).toBe(false);

    servicio.cargar();
    http.expectOne(`${API_URL}/catalogos`).flush(CATALOGOS_PRUEBA);
    expect(servicio.error()).toBe(false);
    expect(servicio.listo()).toBe(true);
  });
});