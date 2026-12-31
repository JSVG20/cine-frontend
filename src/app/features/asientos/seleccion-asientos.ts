import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AsientosService } from '../../core/asientos/asientos.service';
import { MapaAsientos, PosicionAsiento } from '../../core/models/asientos.models';
import { mensajeDeError } from '../../core/http-error';

export type EstadoAsiento = 'Libre' | 'Elegido' | 'Ocupado';

const clave = (fila: number, columna: number) => `${fila}-${columna}`;

const comoUtc = (fecha: string) => (/(Z|[+-]\d{2})$/.test(fecha) ? fecha: `${fecha}Z`);

@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-seleccion-asientos',
  styleUrl: './seleccion-asientos.css',
  templateUrl: './seleccion-asientos.html',
})
export class SeleccionAsientos {
  private route = inject(ActivatedRoute);
  private asientosService = inject(AsientosService);
  private destroyRef = inject(DestroyRef);

  private funcionId = 0;
  private temporizador: ReturnType<typeof setInterval> | null = null;

  readonly mapa = signal<MapaAsientos | null>(null);
  readonly cargando = signal(true);
  readonly guardando = signal(false);
  readonly error = signal('');
  readonly aviso = signal('');
  readonly seleccion = signal<PosicionAsiento[]>([]);
  readonly segundosRestantes = signal(0);

  readonly filas = computed(() => Array.from({ length: this.mapa()?.filas ?? 0 }, (_, i) => i));
  readonly columnas = computed(() => Array.from({ length: this.mapa()?.columnas ?? 0}, (_, i) => i));

  private readonly ocupados = computed(
    () => new Set((this.mapa()?.ocupados ?? []).map((a) => clave(a.fila, a.columna))),
  );
  private readonly elegidos = computed(() => new Set(this.seleccion().map((a) => clave(a.fila, a.columna))));

  readonly retenido = computed(() => (this.mapa()?.mios.length ?? 0) > 0);

  readonly sinCambios = computed(() => {
    const mios = new Set((this.mapa()?.mios ?? []).map((a) => clave(a.fila, a.columna)));
    const elegidos = this.elegidos();
    return mios.size === elegidos.size && [...elegidos].every((k) => mios.has(k));
  });

  readonly total = computed(() => this.seleccion().length * (this.mapa()?.precio ?? 0));

  readonly nombres = computed(() => 
  [...this.seleccion()]
.sort((a, b) => a.fila - b.fila || a.columna - b.columna)
.map((a) => this.nombre(a.fila, a.columna))
.join(', '),
);

private readonly pasillos = computed(() => {
  const total = this.mapa()?.columnas ?? 0;
  if(total < 0) return new Set<number>();
  const lateral = Math.round(total / 5);
  return new Set([lateral - 1, total - lateral -1]);
  });

readonly cuentaRegresiva = computed(() => {
  const s = this.segundosRestantes();
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
});

constructor(){
  const id = Number(this.route.snapshot.paramMap.get('id'));
  this.destroyRef.onDestroy(() => this.detenerCuentaRegresiva());

  if(!Number.isInteger(id) || id <= 0){
    this.cargando.set(false);
    this.error.set('Función no encontrada.');
    return;
  }

  this.funcionId = id;
  this.cargar();
}

letra(fila: number): string {
  return String.fromCharCode(65 + fila);
}

nombre(fila: number, columna: number): string {
  return `${this.letra(fila)}${columna + 1}`;

}

esOcupado(fila: number, columna: number): boolean {
  return this.ocupados().has(clave(fila, columna));
}

esElegido(fila: number, columna:number): boolean {
  return !this.esOcupado(fila, columna) && this.elegidos().has(clave(fila, columna));
}

HPasillo(columna: number): boolean {
  return this.pasillos().has(columna);
}

estado(fila: number, columna: number): EstadoAsiento {
  const k = clave(fila, columna);
  if (this.ocupados().has(k)) return 'Ocupado';
  return this.elegidos().has(k) ? 'Elegido' : 'Libre';
}

cargar(): void {
  this.cargando.set(true);
  this.error.set('');

  this.asientosService
  .mapa(this.funcionId)
  .pipe(finalize(() => this.cargando.set(false)))
  .subscribe({
    next: (m) => this.aplicarMapa(m),
    error: (err) => this.error.set(mensajeDeError(err, 'No se pudo cargar el mapa de asientos.')),  
  });
}

alternar(fila: number, columna: number): void {
  const estado = this.estado(fila, columna);
  if (estado === 'Ocupado' || this.guardando()) return;

  this.aviso.set('');
  this.error.set('');

  if(estado === 'Elegido') {
    this.seleccion.update((l) => l.filter((a) => !(a.fila === fila && a.columna === columna)));
    return;
  }

      const maximo = this.mapa()?.maxPorCompra ?? 0;
    if (this.seleccion().length >= maximo) {
      this.aviso.set(`Puedes elegir hasta ${maximo} asientos.`);
      return;
    }

    this.seleccion.update((l) => [...l, { fila, columna }]);
}

reservar(): void {
  if (this.seleccion().length === 0 || this.guardando()) return;

  this.guardando.set(true);
  this.error.set('');
  this.aviso.set('');

  this.asientosService
  .retener(this.funcionId, this.seleccion())
  .pipe(finalize(() => this.guardando.set(false)))
  .subscribe({
    next: (m) => {
      this.aplicarMapa(m);
      this.aviso.set(`Asientos retenidos por ${m.minutosRetencion} minutos.`);
    },
    error: (err) => {
      if (err instanceof HttpErrorResponse && err.status === 409 && err.error?.mapa){
        const m = err.error.mapa as MapaAsientos;
        const tomados = new Set(m.ocupados.map((a) => clave(a.fila, a.columna)));
        this.mapa.set(m);
        this.seleccion.update((l) => l.filter((a) => !tomados.has(clave(a.fila, a.columna))));
      }
      this.error.set(mensajeDeError(err , 'No se pudieron reservar los asientos.'));
    },
  });
}

liberar(): void {
  if (this.guardando()) return;
  
  this.guardando.set(true);
  this.error.set('');
  this.aviso.set('');
  
  this.asientosService
  .liberar(this.funcionId)
  .pipe(finalize(() => this.guardando.set(false)))
  .subscribe({
    next: (m) => {
      this.aplicarMapa(m);
      this.aviso.set('Liberaste tus asientos');
    },
    error: (err) => this.error.set('No se pudieron liberar los asientos.'),
  });
}

private aplicarMapa(m: MapaAsientos): void {
  this.mapa.set(m);
  this.seleccion.set([...m.mios]);
  this.iniciarCuentaRegresiva(m.expiraEn);
}

private iniciarCuentaRegresiva(expiraEn: string | null): void {
  this.detenerCuentaRegresiva();

  if(!expiraEn) {
    this.segundosRestantes.set(0);
    return;
  }

  const limite = Date.parse(comoUtc(expiraEn));
  const actualizar = () => Math.max(0, Math.ceil((limite - Date.now()) / 1000));

  this.segundosRestantes.set(actualizar());
  if (this.segundosRestantes() === 0) return;

  this.temporizador = setInterval(() => {
    this.segundosRestantes.set(actualizar());
    if (this.segundosRestantes() === 0){
      this.detenerCuentaRegresiva();
      this.cargar();
      this.aviso.set('Tu reserva venció. Elige tus asientos otra vez.');
    }
  }, 1000); 
}

private detenerCuentaRegresiva(): void {
  if ( this.temporizador !== null) {
    clearInterval(this.temporizador);
    this.temporizador = null;
  }
}
}
