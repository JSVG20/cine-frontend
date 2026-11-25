import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { Cartelera } from './cartelera';
import { PeliculaResumen } from '../../core/models/cartelera.models';

const peli = (id: number, titulo: string, generos: string[], estado: 'EnCartelera' | 'Proximamente'): PeliculaResumen => ({
  id,
  titulo,
  generos,
  duracionMin: 100,
  clasificacion: 'Todo público',
  estado,
  fechaEstreno: '2026-12-01',
  colorA: '#000',
  colorB: '#fff',
  posterUrl: null,
});

const LISTA = [
  peli(1, 'La Ciudad Dormida', ['Suspenso', 'Drama'], 'EnCartelera'),
  peli(2, 'Risas en el Barrio', ['Comedia'], 'EnCartelera'),
  peli(3, 'Las Aventuras de Pipo', ['Animación', 'Comedia'], 'EnCartelera'),
  peli(4, 'Boda en Galápagos', ['Comedia', 'Romance'], 'Proximamente'),
];

describe('Cartelera', () => {
  let component: Cartelera;
  let fixture: ComponentFixture<Cartelera>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Cartelera],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Cartelera);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  const responder = () => http.expectOne((r) => r.url.endsWith('/peliculas')).flush(LISTA);

  it('carga la lista y muestra solo las que estan en cartelera', () => {
    expect(component.cargando()).toBe(true);
    responder();
    expect(component.cargando()).toBe(false);
    expect(component.filtradas().map((p) => p.id)).toEqual([1, 2, 3]);
    expect(component.total()).toEqual({ enCartelera: 3, proximamente: 1 });
  });

  it('cambia a proximamente', () => {
    responder();
    component.tab.set('Proximamente');
    expect(component.filtradas().map((p) => p.id)).toEqual([4]);
  });

  it('filtra por genero (y vuelve a quitar el filtro)', () => {
    responder();
    component.elegirGenero('Comedia');
    expect(component.filtradas().map((p) => p.id)).toEqual([2, 3]);
    component.elegirGenero('Comedia');
    expect(component.filtradas().length).toBe(3);
  });

  it('busca por titulo sin importar tildes ni mayusculas', () => {
    responder();
    component.busqueda.set('CIUDAD');
    expect(component.filtradas().map((p) => p.id)).toEqual([1]);
    component.busqueda.set('galapagos');
    component.tab.set('Proximamente');
    expect(component.filtradas().map((p) => p.id)).toEqual([4]);
  });

  it('muestra el error y permite reintentar', () => {
    http.expectOne((r) => r.url.endsWith('/peliculas')).flush({}, { status: 500, statusText: 'Error' });
    expect(component.cargando()).toBe(false);
    expect(component.error()).not.toBe('');

    component.cargar();
    expect(component.error()).toBe('');
    responder();
    expect(component.filtradas().length).toBe(3);
  });
});