import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { finalize } from 'rxjs';
import { AdminService } from '../../../core/admin/admin.service';
import { ReporteVentas, VentaItem } from '../../../core/models/admin.models';
import { mensajeDeError } from '../../../core/http-error';

export interface BarraVenta extends VentaItem {
  porcentaje: number;
}

const formato = (fecha: Date) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;

const conPorcentaje = (items: VentaItem[]): BarraVenta[] => {
  const maximo = Math.max(0, ...items.map((i) => i.total));
  return items.map((i) => ({ ...i, porcentaje: maximo > 0 ? (i.total / maximo) * 100 : 0 }));
};

@Component({
  selector: 'app-admin-reportes',
  imports: [DatePipe],
  templateUrl: './admin-reportes.html',
  styleUrls: ['../admin.css', './admin-reportes.css'],
})
export class AdminReportes {
  private admin = inject(AdminService);

  readonly presets = [7, 30, 90];

  readonly reporte = signal<ReporteVentas | null>(null);
  readonly desde = signal('');
  readonly hasta = signal('');
  readonly cargando = signal(true);
  readonly error = signal('');

  readonly peliculas = computed(() => conPorcentaje(this.reporte()?.porPelicula ?? []));
  readonly sedes = computed(() => conPorcentaje(this.reporte()?.porSede ?? []));

  readonly dias = computed(() => {
    const lista = this.reporte()?.porDia ?? [];
    const maximo = Math.max(0, ...lista.map((d) => d.total));
    return lista.map((d) => ({ ...d, porcentaje: maximo > 0 ? (d.total / maximo) * 100 : 0 }));
  });

  readonly sinVentas = computed(() => (this.reporte()?.resumen.compras ?? 0) === 0);

  constructor() {
    this.cargar();
  }

  dinero(valor: number): string {
    return `$${valor.toFixed(2)}`;
  }

  cambiarDesde(evento: Event): void {
    this.desde.set((evento.target as HTMLInputElement).value);
  }

  cambiarHasta(evento: Event): void {
    this.hasta.set((evento.target as HTMLInputElement).value);
  }

  ultimosDias(dias: number): void {
    const fin = new Date();
    const inicio = new Date();
    inicio.setDate(inicio.getDate() - (dias - 1));
    this.desde.set(formato(inicio));
    this.hasta.set(formato(fin));
    this.cargar();
  }

  consultar(evento: Event): void {
    evento.preventDefault();

    if (!this.desde() || !this.hasta()) {
      this.error.set('Elige las dos fechas.');
      return;
    }
    if (this.desde() > this.hasta()) {
      this.error.set('La fecha inicial no puede ser posterior a la final.');
      return;
    }
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    this.error.set('');

    this.admin
      .reporteVentas(this.desde() || undefined, this.hasta() || undefined)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (r) => {
          this.reporte.set(r);
          this.desde.set(r.desde);
          this.hasta.set(r.hasta);
        },
        error: (err) => this.error.set(mensajeDeError(err, 'No se pudo cargar el reporte.')),
      });
  }
}