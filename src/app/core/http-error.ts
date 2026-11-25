import { HttpErrorResponse } from '@angular/common/http';

/** Convierte cualquier error HTTP en un mensaje legible para el usuario. */
export function mensajeDeError(err: unknown, porDefecto: string): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'No se pudo conectar con el servidor. Revisa tu conexión.';
    const msg = err.error?.message;
    if (typeof msg === 'string' && msg) return msg;
    if (err.status >= 500) return 'Error del servidor. Inténtalo más tarde.';
  }
  return porDefecto;
}