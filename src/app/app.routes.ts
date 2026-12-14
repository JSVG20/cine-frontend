import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Shell } from './layout/shell/shell';
import { Cartelera } from './features/cartelera/cartelera';
import { PeliculaDetalle } from './features/detalle-pelicula/detalle-pelicula';
import { adminGuard, guestGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'register', component: Register, canActivate: [guestGuard] },

  {
    path: '',
    component: Shell,
    children: [
      { path: 'cartelera', component: Cartelera },
      { path: 'cartelera/:id', component: PeliculaDetalle },
      // Panel de administracion: solo rol Admin (se carga bajo demanda, los demas usuarios no lo descargan).
      {
        path: 'admin',
        canActivate: [adminGuard],
        loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
      },
      { path: '', redirectTo: 'cartelera', pathMatch: 'full' },
    ],
  },

  { path: '**', redirectTo: 'cartelera' },
];