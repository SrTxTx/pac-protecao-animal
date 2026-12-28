import { describe, expect, it } from 'vitest';
import { aproximarOpacidade, escondeOCorpo, medirCorpoEmPe, OPACIDADE_AO_REVELAR } from './cobertura';

const casa = { chao: 200, silhueta: [{ x: 100, y: 40, largura: 100, altura: 160 }] };
const esconde = (x: number, y: number, jaEscondia = false): boolean => escondeOCorpo(casa, medirCorpoEmPe({ x, y }), jaEscondia);

describe('escondeOCorpo', () => {
  it('percebe quem está inteiro atrás do objeto', () => {
    expect(esconde(150, 120)).toBe(true);
  });

  it('ignora quem está na frente ou na mesma linha do chão', () => {
    expect([esconde(150, 200), esconde(150, 230)]).toEqual([false, false]);
  });

  it('ignora quem está ao lado ou só com os pés atrás do telhado', () => {
    expect([esconde(80, 120), esconde(150, 50)]).toEqual([false, false]);
  });

  it('na borda, mantém o que já estava valendo', () => {
    expect([esconde(97, 120, false), esconde(97, 120, true)]).toEqual([false, true]);
  });

  it('volta ao normal quando o corpo quase todo aparece', () => {
    expect(esconde(93, 120, true)).toBe(false);
  });

  it('soma as partes de uma silhueta recortada', () => {
    const torres = { chao: 200, silhueta: [{ x: 100, y: 40, largura: 5, altura: 160 }, { x: 110, y: 40, largura: 5, altura: 160 }] };
    expect(escondeOCorpo(torres, medirCorpoEmPe({ x: 108, y: 120 }), false)).toBe(true);
  });
});

describe('aproximarOpacidade', () => {
  it('chega aos poucos e para no valor desejado', () => {
    const noMeio = aproximarOpacidade(1, OPACIDADE_AO_REVELAR, 90);
    expect(noMeio).toBeCloseTo(0.7);
    expect(aproximarOpacidade(noMeio, OPACIDADE_AO_REVELAR, 500)).toBe(OPACIDADE_AO_REVELAR);
    expect(aproximarOpacidade(noMeio, 1, 500)).toBe(1);
  });
});
