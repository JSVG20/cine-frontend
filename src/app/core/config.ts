import { isDevMode } from '@angular/core';

const API_DESARROLLO = 'http://localhost:5050/api';
const API_PRODUCCION = 'https://cine-api-ssd6.onrender.com/api';

export const API_URL = isDevMode() ? API_DESARROLLO : API_PRODUCCION;

/** Nombre de la marca que se muestra en la barra superior. */
export const MARCA = 'MEGACINES';