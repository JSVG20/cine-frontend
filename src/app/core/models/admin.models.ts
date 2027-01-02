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
export interface ResumenVentas {
  compras: number;
  entradas: number;
  total: number;
  promedio: number;
}

export interface VentaItem {
  nombre: string;
  compras: number;
  entradas: number;
  total: number;
}

export interface VentaDia {
  dia: string;
  compras: number;
  entradas: number;
  total: number;
}

export interface ReporteVentas {
  desde: string;
  hasta: string;
  resumen: ResumenVentas;
  porPelicula: VentaItem[];
  porSede: VentaItem[];
  porDia: VentaDia[];
}