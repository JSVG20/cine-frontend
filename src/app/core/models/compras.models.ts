export interface Compra {
  id: number;
  codigo: string;
  pelicula: string;
  sede: string;
  sala: string;
  formato: string;
  idioma: string;
  inicio: string;
  asientos: string;
  cantidad: number;
  total: number;
  creadoEn: string;
  vigente: boolean;
  posterUrl: string | null;
  colorA: string;
  colorB: string;
}