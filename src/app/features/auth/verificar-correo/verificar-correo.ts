import { Component, DestroyRef, effect, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { CatalogosService } from '../../../core/catalogos/catalogos.service';
import { mensajeDeError } from '../../../core/http-error';

@Component({
  selector: 'app-verificar-correo',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './verificar-correo.html',
  styleUrls: ['./verificar-correo.css', '../../../shared/auth-form.css'],
})
export class VerificarCorreo {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private catalogos = inject(CatalogosService);

  readonly reglas = this.catalogos.reglas;

  readonly email = signal('');
  readonly loading = signal(false);
  readonly reenviando = signal(false);
  readonly errorMessage = signal('');
  readonly info = signal('');
  readonly segundos = signal(0);

  private largoDelCodigo = (c: AbstractControl): ValidationErrors | null => {
    const n = this.reglas()?.codigoDigitos;
    return n && String(c.value ?? '').length !== n ? { largo: true } : null;
  };

  readonly form = this.fb.nonNullable.group({
    codigo: ['', [Validators.required, Validators.pattern(/^\d+$/), this.largoDelCodigo]],
  });

  private temporizador: ReturnType<typeof setInterval> | null = null;
  private pendienteArrancar = false;

  constructor() {
    const params = inject(ActivatedRoute).snapshot.queryParamMap;
    const email = (params.get('email') ?? '').trim().toLowerCase();

    if (!email) {
      this.router.navigate(['/register']);
      return;
    }

    this.email.set(email);
    if (params.get('nuevo')) {
      if (this.reglas()) {
        this.iniciarCuentaRegresiva();
      } else {
        this.pendienteArrancar = true;
        effect(() => {
          if (this.pendienteArrancar && this.reglas()) {
            this.pendienteArrancar = false;
            this.iniciarCuentaRegresiva();
          }
        });
      }
    }

    this.destroyRef.onDestroy(() => this.detenerCuentaRegresiva());
  }

  soloDigitos(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const limpio = input.value.replace(/\D/g, '').slice(0, this.reglas()?.codigoDigitos ?? 10);
    if (limpio !== input.value) input.value = limpio;
    this.form.controls.codigo.setValue(limpio);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.loading()) return;

    this.loading.set(true);
    this.errorMessage.set('');
    this.info.set('');

    this.auth
      .verificarEmail(this.email(), this.form.getRawValue().codigo)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/cartelera']),
        error: (err) => {
          this.form.controls.codigo.reset('');
          this.errorMessage.set(mensajeDeError(err, 'No se pudo confirmar el correo. Inténtalo de nuevo.'));
        },
      });
  }

  reenviar(): void {
    if (this.segundos() > 0 || this.reenviando()) return;

    this.reenviando.set(true);
    this.errorMessage.set('');
    this.info.set('');

    this.auth
      .reenviarCodigo(this.email())
      .pipe(finalize(() => this.reenviando.set(false)))
      .subscribe({
        next: () => {
          this.info.set('Si el correo está pendiente de confirmar, te enviamos un código nuevo. Revisa también la carpeta de spam.');
          this.iniciarCuentaRegresiva();
        },
        error: (err) => this.errorMessage.set(mensajeDeError(err, 'No se pudo reenviar el código. Inténtalo más tarde.')),
      });
  }

  private iniciarCuentaRegresiva(): void {
    this.detenerCuentaRegresiva();
    this.segundos.set(this.reglas()?.segundosEntreEnvios ?? 0);
    if (this.segundos() === 0) return;
    this.temporizador = setInterval(() => {
      this.segundos.update((s) => Math.max(0, s - 1));
      if (this.segundos() === 0) this.detenerCuentaRegresiva();
    }, 1000);
  }

  private detenerCuentaRegresiva(): void {
    if (this.temporizador !== null) {
      clearInterval(this.temporizador);
      this.temporizador = null;
    }
  }
}