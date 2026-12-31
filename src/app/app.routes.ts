import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Shell } from './layout/shell/shell';
import { Cartelera } from './features/cartelera/cartelera';
import { PeliculaDetalle } from './features/detalle-pelicula/detalle-pelicula';
import { adminGuard, guestGuard, authGuard } from './core/auth/auth.guard';
import { VerificarCorreo } from './features/auth/verificar-correo/verificar-correo';
import { SeleccionAsientos } from './features/asientos/seleccion-asientos';
//import { Pago } from './features/pago/pago';
//import { MisEntradas } from './features/mis-entradas/mis-entradas';
export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'register', component: Register, canActivate: [guestGuard] },

  {
    path: '',
    component: Shell,
    children: [
      { path: 'cartelera', component: Cartelera },
      { path: 'funcion/:id/asientos', component: SeleccionAsientos, canActivate: [authGuard] },
      //{ path: 'funcion/:id/pago', component: Pago, canActivate: [authGuard] },
      //{ path: 'mis-entradas', component: MisEntradas, canActivate: [authGuard] },
      { path: 'cartelera/:id', component: PeliculaDetalle },
      { path: 'verificar', component: VerificarCorreo, canActivate
: [guestGuard]},      {
        path: 'admin',
        canActivate: [adminGuard],
        loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
      },
      { path: '', redirectTo: 'cartelera', pathMatch: 'full' },
    ],
  },

  { path: '**', redirectTo: 'cartelera' },
];