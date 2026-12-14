import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { mensajeDeError } from '../../../core/http-error';

/** Segundos que hay que esperar entre un envio de codigo y el siguiente (igual que en la API). */
const ESPERA_REENVIO = 60;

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

  readonly email = signal('');
  readonly loading = signal(false);
  readonly reenviando = signal(false);
  readonly errorMessage = signal('');
  readonly info = signal('');
  /** Segundos que faltan para poder pedir otro codigo (0 = ya se puede). */
  readonly segundos = signal(0);

  readonly form = this.fb.nonNullable.group({
    codigo: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  private temporizador: ReturnType<typeof setInterval> | null = null;

  constructor() {
    const params = inject(ActivatedRoute).snapshot.queryParamMap;
    const email = (params.get('email') ?? '').trim().toLowerCase();

    if (!email) {
      // Sin correo no hay nada que confirmar: se vuelve al registro.
      this.router.navigate(['/register']);
      return;
    }

    this.email.set(email);
    // Si llega recien registrado, el codigo acaba de enviarse: hay que esperar para pedir otro.
    if (params.get('nuevo')) this.iniciarCuentaRegresiva();

    this.destroyRef.onDestroy(() => this.detenerCuentaRegresiva());
  }

  /** Deja solo digitos en el campo (por si pegan "123 456" o escriben letras). */
  soloDigitos(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const limpio = input.value.replace(/\D/g, '').slice(0, 6);
    if (limpio !== input.value) input.value = limpio;
    this.form.controls.codigo.setValue(limpio);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.loading()) return; // evita enviar dos veces con doble clic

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
    this.segundos.set(ESPERA_REENVIO);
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