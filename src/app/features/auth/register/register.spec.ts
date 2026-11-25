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
    component.form.patchValue({ password: 'Demo12345', confirmPassword: 'otra' });
    expect(component.form.controls.confirmPassword.hasError('noCoincide')).toBe(true);
    component.form.patchValue({ confirmPassword: 'Demo12345' });
    expect(component.form.controls.confirmPassword.hasError('noCoincide')).toBe(false);
  });

  it('exige aceptar terminos', () => {
    expect(component.form.controls.aceptaTerminos.hasError('required')).toBe(true);
  });
});