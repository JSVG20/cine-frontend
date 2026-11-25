import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Shell } from './layout/shell/shell';
import { Cartelera } from './features/cartelera/cartelera';
import { PeliculaDetalle } from './features/detalle-pelicula/detalle-pelicula';
import { guestGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'register', component: Register, canActivate: [guestGuard] },

  {
    path: '',
    component: Shell,
    children: [
      { path: 'cartelera', component: Cartelera },
      { path: 'cartelera/:id', component: PeliculaDetalle },
      { path: '', redirectTo: 'cartelera', pathMatch: 'full' },
    ],
  },

  { path: '**', redirectTo: 'cartelera' },
];