import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AdminService } from '../../../core/admin/admin.service';
import { PeliculaGuardar } from '../../../core/models/admin.models';
import { EstadoPelicula } from '../../../core/models/cartelera.models';
import { mensajeDeError } from '../../../core/http-error';
import { Poster } from '../../../shared/poster/poster';
import { CatalogosService } from '../../../core/catalogos/catalogos.service';

function urlOpcional(control: AbstractControl): ValidationErrors | null {
  const valor = String(control.value ?? '').trim();
  if (!valor) return null;
  try {
    const url = new URL(valor);
    return url.protocol === 'http:' || url.protocol === 'https:' ? null : { url: true };
  } catch {
    return { url: true };
  }
}

@Component({
  selector: 'app-admin-pelicula-form',
  imports: [ReactiveFormsModule, RouterLink, Poster],
  templateUrl: './admin-pelicula-form.html',
  styleUrl: '../admin.css',
})
export class AdminPeliculaForm {
  private fb = inject(FormBuilder);
  private admin = inject(AdminService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly catalogos = inject(CatalogosService)
  readonly generosDisponibles = this.catalogos.generos;
  readonly clasificaciones = this.catalogos.clasificaciones;

  readonly id = signal<number | null>(null);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly error = signal('');
  readonly generosElegidos = signal<string[]>([]);
  readonly generosTocados = signal(false);

  readonly form = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(200)]],
    sinopsis: ['', [Validators.required, Validators.maxLength(2000)]],
    duracionMin: [100, [Validators.required, Validators.min(1), Validators.max(600)]],
    clasificacion: ['', [Validators.required]],    
    estado: ['EnCartelera', [Validators.required]],
    fechaEstreno: ['', [Validators.required]],
    director: ['', [Validators.required, Validators.maxLength(120)]],
    reparto: [''],
    colorA: [''],
    colorB: [''],
    posterUrl: ['', [urlOpcional, Validators.maxLength(500)]],
  });

  private valores = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  readonly previa = computed(() => {
    const v = this.valores();
    const url = (v.posterUrl ?? '').trim();
    return {
      titulo: (v.titulo ?? '').trim() || 'Título de la película',
      colorA: v.colorA || this.catalogos.colorPorDefectoA(),
      colorB: v.colorB || this.catalogos.colorPorDefectoB(),
      url: /^https?:\/\//i.test(url) ? url : null,
    };
  });

  constructor() {
    const idParam = this.route.snapshot.paramMap.get('id');
        if (idParam === null) {
          effect(() => {
        if (!this.catalogos.listo()) return;
        const f = this.form.controls;
        if (!f.clasificacion.value) f.clasificacion.setValue(this.catalogos.clasificaciones()[0] ?? '');
        if (!f.colorA.value) f.colorA.setValue(this.catalogos.colorPorDefectoA());
        if (!f.colorB.value) f.colorB.setValue(this.catalogos.colorPorDefectoB());
      });
      return;
    }

    const id = Number(idParam);
    if (!Number.isInteger(id) || id <= 0) {
      this.error.set('Película no encontrada.');
      return;
    }

    this.id.set(id);
    this.cargando.set(true);
    this.admin
      .pelicula(id)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (p) => {
          this.form.patchValue({
            titulo: p.titulo,
            sinopsis: p.sinopsis,
            duracionMin: p.duracionMin,
            clasificacion: p.clasificacion,
            estado: p.estado,
            fechaEstreno: p.fechaEstreno,
            director: p.director,
            reparto: p.reparto.join(', '),
            colorA: p.colorA,
            colorB: p.colorB,
            posterUrl: p.posterUrl ?? '',
          });
          this.generosElegidos.set([...p.generos]);
        },
        error: (err) => this.error.set(mensajeDeError(err, 'No se pudo cargar la película.')),
      });
  }

  toggleGenero(g: string): void {
    this.generosTocados.set(true);
    this.generosElegidos.update((lista) => (lista.includes(g) ? lista.filter((x) => x !== g) : [...lista, g]));
  }

  /** Primer mensaje de error del campo (solo si ya fue tocado), o null. */
  errorDe(nombre: keyof typeof this.form.controls): string | null {
    const c = this.form.controls[nombre];
    if (!c.touched || !c.errors) return null;
    const e = c.errors;
    if (e['required']) return 'Este campo es obligatorio.';
    if (e['maxlength']) return `Máximo ${e['maxlength'].requiredLength} caracteres.`;
    if (e['min'] || e['max']) return 'La duración debe estar entre 1 y 600 minutos.';
    if (e['url']) return 'Debe ser una URL que empiece con http:// o https://';
    return 'Valor no válido.';
  }

  generosInvalidos(): boolean {
    return this.generosTocados() && this.generosElegidos().length === 0;
  }

  guardar(): void {
    if (this.guardando()) return; // evita enviar dos veces con doble clic

    this.form.markAllAsTouched();
    this.generosTocados.set(true);
    if (this.form.invalid || this.generosElegidos().length === 0) return;

    const v = this.form.getRawValue();
    const datos: PeliculaGuardar = {
      titulo: v.titulo.trim(),
      sinopsis: v.sinopsis.trim(),
      generos: this.generosElegidos(),
      duracionMin: Number(v.duracionMin),
      clasificacion: v.clasificacion,
      estado: v.estado as EstadoPelicula,
      fechaEstreno: v.fechaEstreno,
      director: v.director.trim(),
      reparto: v.reparto
        .split(/[,\n]/)
        .map((r) => r.trim())
        .filter((r) => r.length > 0),
      colorA: v.colorA,
      colorB: v.colorB,
      posterUrl: v.posterUrl.trim() || null,
    };

    const id = this.id();
    const peticion = id === null ? this.admin.crearPelicula(datos) : this.admin.actualizarPelicula(id, datos);

    this.guardando.set(true);
    this.error.set('');
    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => this.router.navigate(['/admin/peliculas']),
      error: (err) => this.error.set(mensajeDeError(err, 'No se pudo guardar la película.')),
    });
  }
}
