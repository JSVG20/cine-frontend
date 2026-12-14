import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const EDAD_MINIMA = 14;

export function cedulaEcuatorianaValida(cedula: string): boolean {
  if (!/^\d{10}$/.test(cedula)) return false;
  const provincia = Number(cedula.slice(0, 2));
  if ((provincia < 1 || provincia > 24) && provincia !== 30) return false;
  if (Number(cedula[2]) >= 6) return false;

  let suma = 0;
  for (let i = 0; i < 9; i++) {
    let d = Number(cedula[i]) * (i % 2 === 0 ? 2 : 1);
    if (d > 9) d -= 9;
    suma += d;
  }
  return (10 - (suma % 10)) % 10 === Number(cedula[9]);
}

export const cedulaOpcional: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  const v = String(c.value ?? '').trim();
  return v === '' || cedulaEcuatorianaValida(v) ? null : { cedula: true };
};

export const letrasYNumeros: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  const v = String(c.value ?? '');
  if (!v) return null;
  return /[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(v) && /\d/.test(v) ? null : { letrasYNumeros: true };
};

export function igualA(otro: string): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const ref = c.parent?.get(otro);
    return ref && c.value !== ref.value ? { noCoincide: true } : null;
  };
}

export const fechaNacimiento: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  const v = String(c.value ?? '');
  if (!v) return null;
  const f = new Date(v + 'T00:00:00');
  if (Number.isNaN(f.getTime()) || f.getFullYear() < 1900) return { fechaInvalida: true };

  const hoy = new Date();
  if (f > hoy) return { fechaInvalida: true };

  const limite = new Date(hoy.getFullYear() - EDAD_MINIMA, hoy.getMonth(), hoy.getDate());
  return f > limite ? { menorDeEdad: true } : null;
};