import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ComprasService } from '../../core/compras/compras.service';
import { mensajeDeError } from '../../core/http-error';
import { Compra } from '../../core/models/compras.models';
import { QrSvg, generarQr } from '../../core/qr';
import { Poster } from '../../shared/poster/poster';
@Component({
  selector: 'app-mis-entradas',
  imports: [RouterLink, DatePipe, Poster],
  templateUrl: './mis-entradas.html',
  styleUrl: './mis-entradas.css',
})
export class MisEntradas {
  private comprasService = inject(ComprasService);
  private route = inject(ActivatedRoute);

  readonly nueva = this.route.snapshot.queryParamMap.get('nueva');

  readonly compras = signal<Compra[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');

  private readonly qrs = computed(() => new Map(this.compras().map((c) => [c.codigo, generarQr(c.codigo)])));

  constructor() {
    this.cargar();
  }

  qr(codigo: string): QrSvg | undefined {
    return this.qrs().get(codigo);
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');

    this.comprasService
      .mias()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (lista) => this.compras.set(lista),
        error: (err) => this.error.set(mensajeDeError(err, 'No se pudieron cargar tus entradas.')),
      });
  }
}