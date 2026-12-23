import { formasValidas } from './utilidades'

describe('formasValidas', () => {
  it('acepta la raíz y la forma con a', () => {
    expect(formasValidas(['katu(a)'])).toEqual(new Set(['katua', 'katu']));
  }),
  it('acepta la raíz y la forma con ra', () => {
    expect(formasValidas(['txakur(ra)'])).toEqual(new Set(['txakur', 'txakurra']));
  }),
  it('acepta solo la sin marca', () => {
    expect(formasValidas(['neska'])).toEqual(new Set(['neska']));
  }),
  it('acepta las versiones de varias palabras', () => {
    expect(formasValidas(['gizon(a)/senar(ra)'])).toEqual(new Set(['gizona/senarra','gizon','gizona','senar','senarra']));
  });
  it('acepta palabras cortas', () => {
    expect(formasValidas(['ur(a)'])).toEqual(new Set(['ur','ura']));
  });
  it('acepta palabras con espacios al final', () => {
    expect(formasValidas(['katu(a) '])).toEqual(new Set(['katu','katua']));
  });
  it('acepta varias palabras algunas sin a y otras con ella', () => {
    expect(formasValidas(['sarbide(a)/sarrera'])).toEqual(new Set(['sarbide','sarbidea','sarrera','sarbidea/sarrera']));
  });
});