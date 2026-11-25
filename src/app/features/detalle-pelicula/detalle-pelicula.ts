import { Component, LOCALE_ID, computed, inject, signal } from '@angular/core';
import { DatePipe, formatDate } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { Funcion, PeliculaDetalle as PeliculaDetalleModel } from '../../core/models/cartelera.models';
import { PeliculasService } from '../../core/peliculas/peliculas.service';
import { mensajeDeError } from '../../core/http-error';
import { Poster } from '../../shared/poster/poster';

interface GrupoSede {
  sede: string;
  funciones: Funcion[];
}

const claveFecha = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

@Component({
  selector: 'app-pelicula-detalle',
  imports: [RouterLink, DatePipe, Poster],
  templateUrl: './detalle-pelicula.html',
  styleUrl: './detalle-pelicula.css',
})
export class PeliculaDetalle {
  private route = inject(ActivatedRoute);
  private peliculasService = inject(PeliculasService);
  readonly auth = inject(AuthService);
  private locale = inject(LOCALE_ID);

  readonly pelicula = signal<PeliculaDetalleModel | null>(null);
  readonly cargando = signal(true);
  readonly error = signal('');

  readonly diaSel = signal<string | null>(null);
  readonly funcionSel = signal<Funcion | null>(null);

  readonly dias = computed(() => {
    const fechas = (this.pelicula()?.funciones ?? []).map((f) => f.inicio.slice(0, 10));
    return [...new Set(fechas)].sort();
  });

  readonly diaActivo = computed(() => this.diaSel() ?? this.dias()[0] ?? null);

  readonly porSede = computed<GrupoSede[]>(() => {
    const dia = this.diaActivo();
    const grupos = new Map<string, Funcion[]>();

    for (const f of this.pelicula()?.funciones ?? []) {
      if (f.inicio.slice(0, 10) !== dia) continue;
      grupos.set(f.sede, [...(grupos.get(f.sede) ?? []), f]);
    }

    return [...grupos.entries()]
      .map(([sede, funciones]) => ({ sede, funciones: funciones.sort((a, b) => a.inicio.localeCompare(b.inicio)) }))
      .sort((a, b) => a.sede.localeCompare(b.sede));
  });

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      this.cargando.set(false);
      this.error.set('Película no encontrada.');
      return;
    }
    this.cargar(id);
  }

  private cargar(id: number): void {
    this.peliculasService
      .detalle(id)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (p) => this.pelicula.set(p),
        error: (err) =>
          this.error.set(
            err instanceof HttpErrorResponse && err.status === 404
              ? 'Película no encontrada.'
              : mensajeDeError(err, 'No se pudo cargar la película.'),
          ),
      });
  }

  onCambiarDia(event: Event): void {
    this.elegirDia((event.target as HTMLSelectElement).value);
  }

  /** "Hoy", "Mañana" o "jue 26 nov" (para el menu desplegable de fechas). */
  etiquetaDia(dia: string): string {
    if (this.esHoy(dia)) return `Hoy · ${formatDate(dia, 'EEE d MMM', this.locale)}`;
    if (this.esManana(dia)) return `Mañana · ${formatDate(dia, 'EEE d MMM', this.locale)}`;
    return formatDate(dia, 'EEE d MMM', this.locale);
  }

  elegirDia(dia: string): void {
    this.diaSel.set(dia);
    this.funcionSel.set(null);
  }

  elegirFuncion(f: Funcion): void {
    this.funcionSel.set(this.funcionSel()?.id === f.id ? null : f);
  }

  hora(f: Funcion): string {
    return f.inicio.slice(11, 16);
  }

  precio(f: Funcion): string {
    return `$${f.precio.toFixed(2)}`;
  }

  esHoy(dia: string): boolean {
    return dia === claveFecha(new Date());
  }

  esManana(dia: string): boolean {
    const m = new Date();
    m.setDate(m.getDate() + 1);
    return dia === claveFecha(m);
  }
}