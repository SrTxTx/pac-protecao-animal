import { describe, expect, it } from 'vitest';
import { localizarNoPercurso, medirPercurso } from './percurso';

const PELO_PORTAO = [{ x: 0, y: 0 }, { x: 30, y: 0 }, { x: 30, y: 40 }];

describe('percurso', () => {
  it('mede o caminho inteiro, com as curvas', () => {
    expect(medirPercurso(PELO_PORTAO)).toBe(70);
    expect(medirPercurso([])).toBe(0);
  });

  it('passa por cada ponto na ordem, olhando para onde vai', () => {
    expect(localizarNoPercurso(PELO_PORTAO, 10)).toEqual({ lugar: { x: 10, y: 0 }, direcao: { x: 1, y: 0 } });
    expect(localizarNoPercurso(PELO_PORTAO, 50)).toEqual({ lugar: { x: 30, y: 20 }, direcao: { x: 0, y: 1 } });
  });

  it('para no último ponto', () => {
    expect(localizarNoPercurso(PELO_PORTAO, 500)).toEqual({ lugar: { x: 30, y: 40 }, direcao: { x: 0, y: 0 } });
  });

  it('não trava em pontos repetidos', () => {
    expect(localizarNoPercurso([{ x: 5, y: 5 }, { x: 5, y: 5 }, { x: 9, y: 5 }], 1).lugar).toEqual({ x: 6, y: 5 });
  });
});
