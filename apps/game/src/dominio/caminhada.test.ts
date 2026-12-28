import { describe, expect, it } from 'vitest';
import { Caminhada, CORRENDO } from './caminhada';

const QUADRO = 16;

function percorrer(caminhada: Caminhada, destino: number, quadros: number): readonly number[] {
  return Array.from({ length: quadros }, () => {
    caminhada.avancar(QUADRO, destino);
    return caminhada.posicao;
  });
}

describe('caminhada', () => {
  it('chega ao destino e para', () => {
    const caminhada = new Caminhada(0);
    percorrer(caminhada, 100, 400);
    expect(caminhada).toMatchObject({ posicao: 100, velocidade: 0, passada: 0 });
  });

  it('não dá saltos entre um quadro e outro', () => {
    const posicoes = percorrer(new Caminhada(0), 100, 200);
    const saltos = posicoes.slice(1).map((posicao, indice) => posicao - (posicoes[indice] ?? 0));
    expect(Math.max(...saltos)).toBeLessThan(1.1);
    expect(Math.min(...saltos)).toBeGreaterThanOrEqual(-0.1);
  });

  it('move as patas para trás quando recua sem se virar', () => {
    const caminhada = new Caminhada(0);
    percorrer(caminhada, -20, 30);
    expect(caminhada.fase).toBeLessThan(0);
  });

  it('move as patas para a frente quando corre virado para a esquerda', () => {
    const caminhada = new Caminhada(0);
    for (let quadro = 0; quadro < 30; quadro++) caminhada.avancar(QUADRO, -200, CORRENDO, true);
    expect(caminhada.fase).toBeGreaterThan(0);
  });
});
