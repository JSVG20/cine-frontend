import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { finalize } from 'rxjs';
import { AdminService } from '../../../core/admin/admin.service';
import { AuthService } from '../../../core/auth/auth.service';
import { UsuarioAdmin } from '../../../core/models/admin.models';
import { mensajeDeError } from '../../../core/http-error';
import { CatalogosService } from '../../../core/catalogos/catalogos.service';

@Component({
  selector: 'app-admin-usuarios',
  imports: [DatePipe],
  templateUrl: './admin-usuarios.html',
  styleUrl: '../admin.css',
})
export class AdminUsuarios {
  private admin = inject(AdminService);
  private auth = inject(AuthService);

  readonly roles = inject(CatalogosService).roles;
  readonly usuarios = signal<UsuarioAdmin[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly aviso = signal('');
  readonly busqueda = signal('');
  readonly guardandoId = signal<string | null>(null);

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.admin
      .usuarios(this.busqueda())
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (lista) => this.usuarios.set(lista),
        error: (err) => this.error.set(mensajeDeError(err, 'No se pudo cargar la lista de usuarios.')),
      });
  }

  escribir(evento: Event): void {
    this.busqueda.set((evento.target as HTMLInputElement).value);
  }

  buscar(evento: Event): void {
    evento.preventDefault();
    this.aviso.set('');
    this.cargar();
  }

  /** El administrador no puede cambiar su propio rol (el servidor tambien lo impide). */
  esYo(u: UsuarioAdmin): boolean {
    return this.auth.perfil()?.id === u.id;
  }

  cambiarRol(u: UsuarioAdmin, evento: Event): void {
    const select = evento.target as HTMLSelectElement;
    const rol = select.value;
    if (rol === u.role) return;

    if (this.guardandoId() !== null) {
      select.value = u.role;
      return;
    }

    this.guardandoId.set(u.id);
    this.error.set('');
    this.aviso.set('');
    this.admin
      .cambiarRol(u.id, rol)
      .pipe(finalize(() => this.guardandoId.set(null)))
      .subscribe({
        next: (actualizado) => {
          this.usuarios.update((l) => l.map((x) => (x.id === actualizado.id ? actualizado : x)));
          this.aviso.set(`${actualizado.nombre} ${actualizado.apellido} ahora es ${actualizado.role}.`);
        },
        error: (err) => {
          select.value = u.role; // vuelve a mostrar el rol real
          this.error.set(mensajeDeError(err, 'No se pudo cambiar el rol.'));
        },
      });
  }
}