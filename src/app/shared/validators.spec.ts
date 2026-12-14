import { cedulaEcuatorianaValida, correoEsValido } from './validators';

describe('cedulaEcuatorianaValida', () => {
  it('acepta una cedula valida', () => expect(cedulaEcuatorianaValida('0926687856')).toBe(true));
  it('rechaza digito verificador incorrecto', () => expect(cedulaEcuatorianaValida('0926687857')).toBe(false));
  it('rechaza provincia invalida', () => expect(cedulaEcuatorianaValida('9926687856')).toBe(false));
  it('rechaza longitud incorrecta o letras', () => {
    expect(cedulaEcuatorianaValida('092668785')).toBe(false);
    expect(cedulaEcuatorianaValida('09266878a6')).toBe(false);
  });
});

describe('correoEsValido', () => {
  it('acepta correos normales', () => {
    for (const c of ['ana@x.com', 'ANA@X.COM', 'ana+cine@x.com', 'ana.p@x.co.ec', 'ana_p@x.com', 'ana-p@x.com', ' ana@x.com ']) {
      expect(correoEsValido(c), c).toBe(true);
    }
  });

  it('rechaza correos mal formados', () => {
    for (const c of ['', 'a@b', 'ana@x', 'ana@x..com', 'ana..p@x.com', '.ana@x.com', 'ana.@x.com', 'ana@.com', 'ana@x.c',
      'ana x@x.com', 'ana@@x.com', 'ñandú@x.com', 'ana@x.com.', 'ana@-x.com', 'ana@x-.com', 'a'.repeat(65) + '@x.com']) {
      expect(correoEsValido(c), c).toBe(false);
    }
  });
});