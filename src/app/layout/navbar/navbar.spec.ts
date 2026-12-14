import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { Navbar } from './navbar';

describe('Navbar', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('sin sesion muestra Ingresar y Crear cuenta', async () => {
    const fixture = TestBed.createComponent(Navbar);
    await fixture.whenStable();
    const texto = fixture.nativeElement.textContent as string;
    expect(texto).toContain('Ingresar');
    expect(texto).toContain('Crear cuenta');
    expect(texto).not.toContain('Cerrar sesión');
  });

  it('el menu movil se abre y se cierra', () => {
    const fixture = TestBed.createComponent(Navbar);
    const c = fixture.componentInstance;
    expect(c.menuAbierto()).toBe(false);
    c.alternarMenu();
    expect(c.menuAbierto()).toBe(true);
    c.cerrarMenu();
    expect(c.menuAbierto()).toBe(false);
  });

  it('el enlace de Administración solo aparece para administradores', async () => {
    const fixture = TestBed.createComponent(Navbar);
    const auth = TestBed.inject(AuthService);
    const base = {
      id: 'u1', nombre: 'Ana', apellido: 'Paz', email: 'a@x.com', celular: '0911111111', cedula: null,
      fechaNacimiento: '2000-01-01', ciudad: 'Quito', generosFavoritos: [], aceptaPromociones: false,
    };

    auth.perfil.set({ ...base, role: 'Cliente' });
    await fixture.whenStable();
    expect((fixture.nativeElement.textContent as string)).not.toContain('Administración');

    auth.perfil.set({ ...base, role: 'Admin' });
    await fixture.whenStable();
    expect((fixture.nativeElement.textContent as string)).toContain('Administración');
  });
});