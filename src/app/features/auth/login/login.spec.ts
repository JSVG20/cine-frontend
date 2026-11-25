import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('no envia la peticion si el formulario es invalido', () => {
    component.onSubmit();
    http.expectNone(() => true);
    expect(component.form.touched).toBe(true);
  });

  it('muestra el error del servidor y libera el boton (401)', () => {
    component.form.setValue({ email: 'a@b.com', password: 'x' });
    component.onSubmit();
    expect(component.loading()).toBe(true);

    http.expectOne((r) => r.url.endsWith('/auth/login')).flush(
      { message: 'Email o contraseña incorrectos.' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(component.loading()).toBe(false);
    expect(component.errorMessage()).toBe('Email o contraseña incorrectos.');
  });
});