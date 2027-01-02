import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header class="encabezado">
      <h1>Administración</h1>
      <p>Gestiona la cartelera y los usuarios del cine.</p>
    </header>

    <nav class="tabs" aria-label="Secciones de administración">
      <a routerLink="peliculas" routerLinkActive="activa">Películas</a>
      <a routerLink="usuarios" routerLinkActive="activa">Usuarios</a>
      <a routerLink="reportes" routerLinkActive="activa">Reportes</a>
    </nav>

    <router-outlet />
  `,
  styles: [
    `
      :host { display: block; font-family: system-ui, -apple-system, sans-serif; }
      h1 { margin: 0; font-size: 2rem; }
      .encabezado p { margin: 0.25rem 0 1.25rem; opacity: 0.7; }
      .tabs {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1.25rem;
        border-bottom: 1px solid color-mix(in srgb, CanvasText 15%, transparent);
      }
      .tabs a {
        padding: 0.6rem 1rem;
        margin-bottom: -1px;
        border-bottom: 3px solid transparent;
        color: inherit;
        font-weight: 600;
        text-decoration: none;
        opacity: 0.65;
      }
      .tabs a:hover { opacity: 1; }
      .tabs a.activa { opacity: 1; border-bottom-color: #4f46e5; }
    `,
  ],
})
export class AdminLayout {}