import { encode } from 'uqr';

export interface QrSvg {
    lado: number;
    ruta: string;
}
    
export function generarQr(texto: string): QrSvg {
    const { data, size } = encode(texto, {ecc: 'M', border: 2 });
    let ruta = '';

    for (let fila = 0; fila < size; fila++){
        for (let columna = 0; columna < size; columna++){
            if (data[fila][columna]) ruta += `M${columna} ${fila}h1v1h-1z`;
        }
    }

    return { lado: size, ruta };
}