import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { EstadoPelicula, GENEROS, PeliculaResumen } from '../../core/models/cartelera.models';import { PeliculasService } from '../../core/peliculas/peliculas.service';
import { mensajeDeError } from '../../core/http-error';
import { Poster } from '../../shared/poster/poster';

const normalizar = (s: string) =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

@Component({
  selector: 'app-cartelera',
  imports: [RouterLink, DatePipe, Poster],
  templateUrl: './cartelera.html',
  styleUrl: './cartelera.css',
})
export class Cartelera {
  private peliculasService = inject(PeliculasService);
  private auth = inject(AuthService);

  readonly generos = GENEROS;
  readonly esqueletos = Array.from({ length: 8 });

  readonly peliculas = signal<PeliculaResumen[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');

  // Filtros
  readonly tab = signal<EstadoPelicula>('EnCartelera');
  readonly generoSel = signal('');
  readonly busqueda = signal('');

  // Generos favoritos elegidos en el registro: sirven para marcar "Para ti".
  private readonly favoritos = computed(() => this.auth.perfil()?.generosFavoritos ?? []);

  readonly total = computed(() => ({
    enCartelera: this.peliculas().filter((p) => p.estado === 'EnCartelera').length,
    proximamente: this.peliculas().filter((p) => p.estado === 'Proximamente').length,
  }));

  readonly filtradas = computed(() => {
    const tab = this.tab();
    const genero = this.generoSel();
    const q = normalizar(this.busqueda());
    const favs = this.favoritos();

    return this.peliculas()
      .filter((p) => p.estado === tab)
      .filter((p) => !genero || p.generos.includes(genero))
      .filter((p) => !q || normalizar(p.titulo).includes(q))
      .map((p) => ({ ...p, paraTi: p.generos.some((g) => favs.includes(g)) }))
      // Las que coinciden con tus gustos primero (el orden se mantiene en el resto)
      .sort((a, b) => Number(b.paraTi) - Number(a.paraTi));
  });

  readonly hayFiltros = computed(() => !!this.generoSel() || !!this.busqueda().trim());

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');

    this.peliculasService
      .listar()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (lista) => this.peliculas.set(lista),
        error: (err) => this.error.set(mensajeDeError(err, 'No se pudo cargar la cartelera.')),
      });
  }

  elegirGenero(genero: string): void {
    this.generoSel.set(this.generoSel() === genero ? '' : genero);
  }

  onBuscar(event: Event): void {
    this.busqueda.set((event.target as HTMLInputElement).value);
  }

  limpiarFiltros(): void {
    this.generoSel.set('');
    this.busqueda.set('');
  }
}