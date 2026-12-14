import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { Register } from './register';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('no envia si faltan datos', () => {
    component.onSubmit();
    http.expectNone(() => true);
  });

  it('detecta contrasenas que no coinciden', () => {
    component.form.patchValue({ password: 'Demo12345abcd', confirmPassword: 'otra' });
    expect(component.form.controls.confirmPassword.hasError('noCoincide')).toBe(true);
    component.form.patchValue({ confirmPassword: 'Demo12345abcd' });
    expect(component.form.controls.confirmPassword.hasError('noCoincide')).toBe(false);
  });

  it('la contrasena exige minimo 12 caracteres con letras y numeros', () => {
    const c = component.form.controls.password;
    c.setValue('Corta1abc');
    expect(c.hasError('minlength')).toBe(true);
    c.setValue('SoloLetrasAquiii');
    expect(c.hasError('letrasYNumeros')).toBe(true);
    c.setValue('1234567890123');
    expect(c.hasError('letrasYNumeros')).toBe(true);
    c.setValue('Cine2026_ok#1');
    expect(c.valid).toBe(true);
    c.setValue('Cine2026ok12');
    expect(c.valid).toBe(true);
  });

  it('rechaza correos sin dominio completo', () => {
    const c = component.form.controls.email;
    c.setValue('ana@x');
    expect(c.hasError('correo')).toBe(true);
    c.setValue('ana@x.com');
    expect(c.valid).toBe(true);
  });

  it('exige aceptar terminos', () => {
    expect(component.form.controls.aceptaTerminos.hasError('required')).toBe(true);
  });
});