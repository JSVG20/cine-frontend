import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated() ? true : router.parseUrl('/login');
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated() ? router.parseUrl('/cartelera') : true;
};

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) return router.parseUrl('/login');

  return auth.me().pipe(
    map((perfil) => {
      auth.perfil.set(perfil);
      return perfil.role === 'Admin' ? true : router.parseUrl('/cartelera');
    }),
    catchError((err) => of(router.parseUrl(err?.status === 401 ? '/login' : '/cartelera'))),
  );
};