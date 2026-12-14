import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const EDAD_MINIMA = 14;
export const PASSWORD_MINIMO = 12;
export const PASSWORD_MAXIMO = 128;

const CORREO_REGEX = /^[A-Za-z0-9]+([._%+\-][A-Za-z0-9]+)*@([A-Za-z0-9]+(-[A-Za-z0-9]+)*\.)+[A-Za-z]{2,}$/;

export function correoEsValido(correo: string): boolean {
  const c = correo.trim();
  const arroba = c.indexOf('@');
  return c.length <= 254 && arroba >= 1 && arroba <= 64 && CORREO_REGEX.test(c);
}

export const correoValido: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  const v = String(c.value ?? '');
  return v.trim() === '' || correoEsValido(v) ? null : { correo: true };
};

/** Cedula ecuatoriana (10 digitos, provincia 01-24 o 30, tercer digito < 6, verificador modulo 10). */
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

/** Campo opcional: vacio es valido; si tiene valor debe ser una cedula valida. */
export const cedulaOpcional: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  const v = String(c.value ?? '').trim();
  return v === '' || cedulaEcuatorianaValida(v) ? null : { cedula: true };
};

/** Al menos una letra y un numero. */
export const letrasYNumeros: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  const v = String(c.value ?? '');
  if (!v) return null;
  return /[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(v) && /\d/.test(v) ? null : { letrasYNumeros: true };
};

/** El valor del control debe ser igual al de otro control hermano (p. ej. confirmar contrasena). */
export function igualA(otro: string): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const ref = c.parent?.get(otro);
    return ref && c.value !== ref.value ? { noCoincide: true } : null;
  };
}

/** Fecha yyyy-MM-dd valida, no futura, y con la edad minima. */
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