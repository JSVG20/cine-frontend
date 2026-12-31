import { Component, effect, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { MARCA } from '../../core/config';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  readonly marca = MARCA;
  
  readonly auth = inject(AuthService);
  private router = inject(Router);

  readonly menuAbierto = signal(false);

  constructor() {
    effect(() => {
      if (this.auth.logueado() && !this.auth.perfil()) this.auth.cargarPerfil();
    });
  }

  alternarMenu(): void {
    this.menuAbierto.update((v) => !v);
  }

  cerrarMenu(): void {
    this.menuAbierto.set(false);
  }

  salir(): void {
    this.cerrarMenu();
    this.auth.logout();
    this.router.navigate(['/cartelera']);
  }
}