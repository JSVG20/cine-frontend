export interface PosicionAsiento {
    fila: number;
    columna: number;
}

export interface MapaAsientos {
    funcionId: number;
    peliculaId: number;
    pelicula: string;
    sede: string;
    sala: string;
    formato: string;
    idioma: string;
    inicio: string;
    precio: number;
    filas: number;
    columnas: number;
    maxPorCompra: number;
    minutosRetencion: number;
    ocupados: PosicionAsiento[];
    mios: PosicionAsiento[];
    expiraEn: string | null;
}