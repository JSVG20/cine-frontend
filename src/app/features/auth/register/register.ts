import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { mensajeDeError } from '../../../core/http-error';
import {
  cedulaOpcional, correoValido, fechaNacimiento, igualA, letrasYNumeros,
  EDAD_MINIMA, PASSWORD_MAXIMO, PASSWORD_MINIMO,
} from '../../../shared/validators';
import { CatalogosService } from '../../../core/catalogos/catalogos.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['./register.css', '../../../shared/auth-form.css'],
})
export class Register {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  readonly catalogos = inject(CatalogosService);
  readonly ciudades = this.catalogos.ciudades;
  readonly edadMinima = EDAD_MINIMA;
  readonly passwordMinimo = PASSWORD_MINIMO;
  readonly hoy = new Date().toISOString().slice(0, 10);

  readonly loading = signal(false);
  readonly errorMessage = signal('');
  readonly verPassword = signal(false);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    apellido: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    email: ['', [Validators.required, correoValido]],
    celular: ['', [Validators.required, Validators.pattern(/^09\d{8}$/)]],
    cedula: ['', [cedulaOpcional]],
    fechaNacimiento: ['', [Validators.required, fechaNacimiento]],
    ciudad: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(PASSWORD_MINIMO), Validators.maxLength(PASSWORD_MAXIMO), letrasYNumeros]],
    confirmPassword: ['', [Validators.required, igualA('password')]],
    aceptaTerminos: [false, [Validators.requiredTrue]],
    aceptaPromociones: [false],
  });

  constructor() {
    this.form.controls.password.valueChanges.subscribe(() =>
      this.form.controls.confirmPassword.updateValueAndValidity(),
    );
  }

  errorDe(nombre: keyof typeof this.form.controls): string | null {
    const c: AbstractControl = this.form.controls[nombre];
    if (!c.touched || !c.errors) return null;

    const e = c.errors;
    if (e['required'] || e['requiredTrue']) {
      return nombre === 'aceptaTerminos' ? 'Debes aceptar los términos para continuar.' : 'Este campo es obligatorio.';
    }
    if (e['correo']) return 'Escribe un email válido, por ejemplo nombre@dominio.com.';
    if (e['minlength']) return `Debe tener al menos ${e['minlength'].requiredLength} caracteres.`;
    if (e['maxlength']) return `Máximo ${e['maxlength'].requiredLength} caracteres.`;
    if (e['pattern']) return 'Debe tener 10 dígitos y empezar con 09.';
    if (e['cedula']) return 'La cédula no es válida.';
    if (e['letrasYNumeros']) return 'Debe incluir letras y números.';
    if (e['noCoincide']) return 'Las contraseñas no coinciden.';
    if (e['menorDeEdad']) return `Debes tener al menos ${EDAD_MINIMA} años.`;
    if (e['fechaInvalida']) return 'La fecha no es válida.';
    return 'Valor no válido.';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.loading()) return;

    this.loading.set(true);
    this.errorMessage.set('');

    const v = this.form.getRawValue();

    this.authService
      .register({
        nombre: v.nombre.trim(),
        apellido: v.apellido.trim(),
        email: v.email.trim().toLowerCase(),
        celular: v.celular.trim(),
        cedula: v.cedula.trim() || null,
        fechaNacimiento: v.fechaNacimiento,
        ciudad: v.ciudad,
        password: v.password,
        confirmPassword: v.confirmPassword,
        aceptaTerminos: v.aceptaTerminos,
        aceptaPromociones: v.aceptaPromociones,
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (res) => this.router.navigate(['/verificar'], { queryParams: { email: res.email, nuevo: 1 } }),
        error: (err) =>
          this.errorMessage.set(mensajeDeError(err, 'No se pudo completar el registro. Inténtalo de nuevo.')),
      });
  }
}