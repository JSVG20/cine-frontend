import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AsientosService } from '../../core/asientos/asientos.service';
import { ComprasService } from '../../core/compras/compras.service';
import { comoUtc } from '../../core/fechas';
import { mensajeDeError } from '../../core/http-error';
import { MapaAsientos } from '../../core/models/asientos.models';

@Component({
  selector: 'app-pago',
  imports: [RouterLink, DatePipe],
  templateUrl: './pago.html',
  styleUrl: './pago.css',
})
export class Pago {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private asientosService = inject(AsientosService);
  private comprasService = inject(ComprasService);

  readonly id = Number(this.route.snapshot.paramMap.get('id'));

  readonly mapa = signal<MapaAsientos | null>(null);
  readonly cargando = signal(true);
  readonly pagando = signal(false);
  readonly cancelando = signal(false);
  readonly error = signal('');

  readonly cantidad = computed(() => this.mapa()?.mios.length ?? 0);
  readonly total = computed(() => this.cantidad() * (this.mapa()?.precio ?? 0));

  readonly asientos = computed(() =>
    [...(this.mapa()?.mios ?? [])]
      .sort((a, b) => a.fila - b.fila || a.columna - b.columna)
      .map((a) => `${String.fromCharCode(65 + a.fila)}${a.columna + 1}`)
      .join(', '),
  );

  readonly vence = computed(() => {
    const expira = this.mapa()?.expiraEn;
    return expira ? new Date(comoUtc(expira)) : null;
  });

  constructor() {
    if (!Number.isInteger(this.id) || this.id <= 0) {
      this.cargando.set(false);
      this.error.set('Función no encontrada.');
      return;
    }
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');

    this.asientosService
      .mapa(this.id)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (m) => this.mapa.set(m),
        error: (err) => this.error.set(mensajeDeError(err, 'No se pudo cargar tu reserva.')),
      });
  }

  pagar(): void {
    if (this.pagando() || this.cancelando() || this.cantidad() === 0) return;

    this.pagando.set(true);
    this.error.set('');

    this.comprasService
      .comprar(this.id)
      .pipe(finalize(() => this.pagando.set(false)))
      .subscribe({
        next: (compra) => this.router.navigate(['/mis-entradas'], { queryParams: { nueva: compra.codigo } }),
        error: (err) => this.error.set(mensajeDeError(err, 'No se pudo completar el pago.')),
      });
  }

  cancelar(): void{
    if(this.pagando() || this.cancelando()) return;

    this.cancelando.set(true);
    this.error.set('');

    this.asientosService
    .liberar(this.id)
    .pipe(finalize(() => this.cancelando.set(false)))
    .subscribe({
      next: () => this.router.navigate(['/cartelera']),
      error: (err) => this.error.set(mensajeDeError(this.error, 'No se pudo cancelar la reserva.')),
    });
  }
}