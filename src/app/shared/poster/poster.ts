import { Component, input } from '@angular/core';

// Afiche de la pelicula. Si hay posterUrl muestra la imagen; si no, dibuja uno con los colores de la pelicula.
@Component({
  selector: 'app-poster',
  templateUrl: './poster.html',
  styleUrl: './poster.css',
})
export class Poster {
  readonly titulo = input.required<string>();
  readonly colorA = input.required<string>();
  readonly colorB = input.required<string>();
  readonly url = input<string | null>(null);
}