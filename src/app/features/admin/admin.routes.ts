import { Routes } from '@angular/router';
import { AdminLayout } from './admin-layout/admin-layout';
import { AdminPeliculas } from './admin-peliculas/admin-peliculas';
import { AdminPeliculaForm } from './admin-pelicula-form/admin-pelicula-form';
import { AdminUsuarios } from './admin-usuarios/admin-usuarios';
import { AdminReportes } from './admin-reportes/admin-reportes';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayout,
    children: [
      { path: '', redirectTo: 'peliculas', pathMatch: 'full' },
      { path: 'peliculas', component: AdminPeliculas },
      { path: 'peliculas/nueva', component: AdminPeliculaForm },
      { path: 'peliculas/:id', component: AdminPeliculaForm },
      { path: 'usuarios', component: AdminUsuarios },
      { path: 'reportes', component: AdminReportes },
    ],
  },
];