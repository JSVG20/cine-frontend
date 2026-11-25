import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from '../navbar/navbar';

// Marco comun de las pantallas con menu superior: menu + contenido de la ruta.
@Component({
  selector: 'app-shell',
  imports: [Navbar, RouterOutlet],
  template: `
    <app-navbar />
    <main><router-outlet /></main>
  `,
  styles: [
    `
      main {
        max-width: 1200px;
        margin: 0 auto;
        padding: 1.5rem 1.5rem 3rem;
        font-family: system-ui, -apple-system, sans-serif;
      }
      @media (max-width: 640px) {
        main {
          padding: 1rem 1rem 2rem;
        }
      }
    `,
  ],
})
export class Shell {}