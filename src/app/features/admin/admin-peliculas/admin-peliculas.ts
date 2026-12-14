import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AdminService } from '../../../core/admin/admin.service';
import { PeliculaAdmin } from '../../../core/models/admin.models';
import { mensajeDeError } from '../../../core/http-error';

const sinTildes = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

@Component({
  selector: 'app-admin-peliculas',
  imports: [RouterLink, DatePipe],
  templateUrl: './admin-peliculas.html',
  styleUrl: '../admin.css',
})
export class AdminPeliculas {
  private admin = inject(AdminService);

  readonly peliculas = signal<PeliculaAdmin[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');

  /** Id de la pelicula que espera confirmacion de borrado, y la que se esta borrando. */
  readonly confirmandoId = signal<number | null>(null);
  readonly eliminandoId = signal<number | null>(null);

  readonly visibles = computed(() => {
    const q = sinTildes(this.busqueda().trim());
    return q ? this.peliculas().filter((p) => sinTildes(p.titulo).includes(q)) : this.peliculas();
  });

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.admin
      .peliculas()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (lista) => this.peliculas.set(lista),
        error: (err) => this.error.set(mensajeDeError(err, 'No se pudo cargar la cartelera.')),
      });
  }

  buscar(evento: Event): void {
    this.busqueda.set((evento.target as HTMLInputElement).value);
  }

  /** Primer clic: pide confirmacion. Segundo clic sobre la misma pelicula: elimina. */
  eliminar(p: PeliculaAdmin): void {
    if (this.eliminandoId() !== null) return;

    if (this.confirmandoId() !== p.id) {
      this.confirmandoId.set(p.id);
      return;
    }

    this.eliminandoId.set(p.id);
    this.error.set('');
    this.admin
      .eliminarPelicula(p.id)
      .pipe(finalize(() => this.eliminandoId.set(null)))
      .subscribe({
        next: () => {
          this.peliculas.update((l) => l.filter((x) => x.id !== p.id));
          this.confirmandoId.set(null);
        },
        error: (err) => {
          this.confirmandoId.set(null);
          this.error.set(mensajeDeError(err, 'No se pudo eliminar la película.'));
        },
      });
  }

  cancelarEliminar(): void {
    this.confirmandoId.set(null);
  }
}