import { EstadoPelicula } from './cartelera.models';

export const CLASIFICACIONES = ['Todo público', '+12', '+15', '+18'] as const;
export const ROLES = ['Cliente', 'Admin'] as const;
export type Rol = (typeof ROLES)[number];

export interface PeliculaAdmin {
  id: number;
  titulo: string;
  sinopsis: string;
  generos: string[];
  duracionMin: number;
  clasificacion: string;
  estado: EstadoPelicula;
  fechaEstreno: string; 
  director: string;
  reparto: string[];
  colorA: string;
  colorB: string;
  posterUrl: string | null;
  funcionesProximas: number;
}

export type PeliculaGuardar = Omit<PeliculaAdmin, 'id' | 'funcionesProximas'>;

export interface UsuarioAdmin {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  celular: string;
  ciudad: string;
  role: string;
  createdAt: string;
}