import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { API_URL } from '../config';
import { Catalogos, CatalogosService } from './catalogos.service';

export const CATALOGOS_PRUEBA: Catalogos = {
  ciudades: ['Guayaquil', 'Quito', 'Otra'],
  generos: ['Acción', 'Comedia', 'Animación'],
  clasificaciones: ['Todo público', '+12'],
  roles: ['Cliente', 'Admin'],
  colorPorDefectoA: '#111111',
  colorPorDefectoB: '#222222',
  reglas: {
    passwordMinimo: 12,
    passwordMaximo: 128,
    edadMinima: 14,
    codigoDigitos: 6,
    codigoMinutosVigencia: 15,
    segundosEntreEnvios: 60,
  },
};

export function cargarCatalogosDePrueba(http: HttpTestingController, datos: Catalogos = CATALOGOS_PRUEBA): void {
  TestBed.inject(CatalogosService).cargar();
  http.expectOne(`${API_URL}/catalogos`).flush(datos);
}