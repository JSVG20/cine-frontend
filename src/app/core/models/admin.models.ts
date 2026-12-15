import { EstadoPelicula } from './cartelera.models';

export type Rol = string;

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