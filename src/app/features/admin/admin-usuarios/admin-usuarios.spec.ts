import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL } from '../../../core/config';
import { AuthService } from '../../../core/auth/auth.service';
import { AdminUsuarios } from './admin-usuarios';
import { cargarCatalogosDePrueba } from '../../../core/catalogos/catalogos.testing';

registerLocaleData(localeEs);

const usuario = (id: string, nombre: string, role: string) => ({
  id, nombre, apellido: 'Prueba', email: `${nombre.toLowerCase()}@x.com`, celular: '0911111111',
  ciudad: 'Quito', role, createdAt: '2026-12-01T10:00:00Z',
});

describe('AdminUsuarios', () => {
  let http: HttpTestingController;

  async function crear() {
    const fixture = TestBed.createComponent(AdminUsuarios);
    http.expectOne(`${API_URL}/admin/usuarios`).flush([usuario('a1', 'Ana', 'Admin'), usuario('b2', 'Beto', 'Cliente')]);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: LOCALE_ID, useValue: 'es' }],
    });
    http = TestBed.inject(HttpTestingController);
    cargarCatalogosDePrueba(http);
    TestBed.inject(AuthService).perfil.set({
      id: 'a1', nombre: 'Ana', apellido: 'Prueba', email: 'ana@x.com', celular: '0911111111', cedula: null,
      fechaNacimiento: '2000-01-01', ciudad: 'Quito', aceptaPromociones: false, role: 'Admin',
    });
  });

  it('lista los usuarios y bloquea el cambio del propio rol', async () => {
    const fixture = await crear();
    const selects = fixture.nativeElement.querySelectorAll('select.rol') as NodeListOf<HTMLSelectElement>;
    expect(selects.length).toBe(2);
    expect(selects[0].disabled).toBe(true); // yo (Ana)
    expect(selects[1].disabled).toBe(false);
  });

  it('cambiar el rol envia la peticion y actualiza la fila', async () => {
    const fixture = await crear();
    const select = fixture.nativeElement.querySelectorAll('select.rol')[1] as HTMLSelectElement;
    select.value = 'Admin';
    select.dispatchEvent(new Event('change'));

    const req = http.expectOne(`${API_URL}/admin/usuarios/b2/rol`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ role: 'Admin' });
    req.flush(usuario('b2', 'Beto', 'Admin'));
    await fixture.whenStable();

    expect(fixture.componentInstance.usuarios()[1].role).toBe('Admin');
    expect(fixture.componentInstance.aviso()).toContain('Admin');
  });

  it('si el servidor rechaza el cambio, muestra el error y deja el rol anterior', async () => {
    const fixture = await crear();
    const select = fixture.nativeElement.querySelectorAll('select.rol')[1] as HTMLSelectElement;
    select.value = 'Admin';
    select.dispatchEvent(new Event('change'));

    http
      .expectOne(`${API_URL}/admin/usuarios/b2/rol`)
      .flush({ message: 'Debe quedar al menos un administrador.' }, { status: 409, statusText: 'Conflict' });
    await fixture.whenStable();

    expect(fixture.componentInstance.error()).toBe('Debe quedar al menos un administrador.');
    expect(select.value).toBe('Cliente');
    expect(fixture.componentInstance.usuarios()[1].role).toBe('Cliente');
  });
});