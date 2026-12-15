import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { API_URL } from '../config';

export interface ReglasCatalogo {
  passwordMinimo: number;
  passwordMaximo: number;
  edadMinima: number;
  codigoDigitos: number;
  codigoMinutosVigencia: number;
  segundosEntreEnvios: number;
}

export interface Catalogos {
  ciudades: string[];
  generos: string[];
  clasificaciones: string[];
  roles: string[];
  colorPorDefectoA: string;
  colorPorDefectoB: string;
  reglas: ReglasCatalogo;
}

@Injectable({ providedIn: 'root' })
export class CatalogosService {
  private http = inject(HttpClient);

  private readonly datos = signal<Catalogos | null>(null);
  readonly cargando = signal(false);
  readonly error = signal(false);

  readonly listo = computed(() => this.datos() !== null);
  readonly ciudades = computed(() => this.datos()?.ciudades ?? []);
  readonly generos = computed(() => this.datos()?.generos ?? []);
  readonly clasificaciones = computed(() => this.datos()?.clasificaciones ?? []);
  readonly roles = computed(() => this.datos()?.roles ?? []);
  readonly colorPorDefectoA = computed(() => this.datos()?.colorPorDefectoA ?? '');
  readonly colorPorDefectoB = computed(() => this.datos()?.colorPorDefectoB ?? '');
  readonly reglas = computed(() => this.datos()?.reglas ?? null);

  cargar(): void {
    if (this.datos() || this.cargando()) return;

    this.cargando.set(true);
    this.error.set(false);
    this.http
      .get<Catalogos>(`${API_URL}/catalogos`)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (d) => this.datos.set(d),
        error: () => this.error.set(true),
      });
  }
}