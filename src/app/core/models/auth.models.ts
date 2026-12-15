export interface AuthResponse {
  token: string;
  nombre: string;
  email: string;
  role: string;
}

export interface RegisterResponse {
  email: string;
  requiereVerificacion: boolean;
  segundosParaReenviar: number;
  minutosDeVigencia: number;
}

export interface RegisterRequest {
  nombre: string;
  apellido: string;
  email: string;
  celular: string;
  cedula: string | null;
  fechaNacimiento: string; 
  ciudad: string;
  password: string;
  confirmPassword: string;
  aceptaTerminos: boolean;
  aceptaPromociones: boolean;
}

export interface Profile {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  celular: string;
  cedula: string | null;
  fechaNacimiento: string;
  ciudad: string;
  aceptaPromociones: boolean;
  role: string;
}