export type EstadoPelicula = 'EnCartelera' | 'Proximamente';

export interface PeliculaResumen {
  id: number;
  titulo: string;
  generos: string[];
  duracionMin: number;
  clasificacion: string;
  estado: EstadoPelicula;
  fechaEstreno: string; 
  colorA: string;
  colorB: string;
  posterUrl: string | null;
}

export interface Funcion {
  id: number;
  sede: string;
  sala: string;
  formato: string; 
  idioma: string; 
  inicio: string; 
  precio: number;
}

export interface PeliculaDetalle extends PeliculaResumen {
  sinopsis: string;
  director: string;
  reparto: string[];
  funciones: Funcion[];
}