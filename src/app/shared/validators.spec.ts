import { cedulaEcuatorianaValida } from './validators';

describe('cedulaEcuatorianaValida', () => {
  it('acepta una cedula valida', () => expect(cedulaEcuatorianaValida('0926687856')).toBe(true));
  it('rechaza digito verificador incorrecto', () => expect(cedulaEcuatorianaValida('0926687857')).toBe(false));
  it('rechaza provincia invalida', () => expect(cedulaEcuatorianaValida('9926687856')).toBe(false));
  it('rechaza longitud incorrecta o letras', () => {
    expect(cedulaEcuatorianaValida('092668785')).toBe(false);
    expect(cedulaEcuatorianaValida('09266878a6')).toBe(false);
  });
});