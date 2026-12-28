import { describe, expect, it } from 'vitest';
import { CaminhoBarrado } from './caminho-barrado';

const PERTO = { x: 100, y: 100 };
const LONGE = { x: 140, y: 100 };

describe('caminho barrado', () => {
  it('permite andar enquanto nada barrou o caminho', () => {
    expect(new CaminhoBarrado().permiteTentar(PERTO, 0)).toBe(true);
  });

  it('não insiste enquanto a pessoa continua no mesmo lugar', () => {
    const caminho = new CaminhoBarrado();
    caminho.registrar(PERTO, 1000);
    expect(caminho.permiteTentar(PERTO, 60000)).toBe(false);
  });

  it('só tenta de novo depois de uma espera e de a pessoa mudar de lugar', () => {
    const caminho = new CaminhoBarrado();
    caminho.registrar(PERTO, 1000);
    expect(caminho.permiteTentar(LONGE, 1500)).toBe(false);
    expect(caminho.permiteTentar(LONGE, 2000)).toBe(true);
  });
});
