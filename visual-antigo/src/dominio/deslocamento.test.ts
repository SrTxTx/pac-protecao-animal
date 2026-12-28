import { describe, expect, it } from 'vitest';
import { mover } from './deslocamento';

const terreno = { largura: 100, altura: 100, obstaculos: [{ x: 60, y: 40, largura: 20, altura: 20 }] };

describe('mover', () => {
  it('mantém a posição sem direção', () => {
    const posicao = { x: 50, y: 50 };
    expect(mover(posicao, { x: 0, y: 0 }, 5, terreno)).toBe(posicao);
  });

  it('percorre a mesma distância na diagonal', () => {
    const destino = mover({ x: 20, y: 20 }, { x: 1, y: 1 }, 10, terreno);
    expect(Math.hypot(destino.x - 20, destino.y - 20)).toBeCloseTo(10);
  });

  it('para diante de um obstáculo e desliza no eixo livre', () => {
    const destino = mover({ x: 54, y: 50 }, { x: 1, y: 1 }, 5, terreno);
    expect(destino.x).toBe(54);
    expect(destino.y).toBeGreaterThan(50);
  });

  it('não sai do terreno', () => {
    expect(mover({ x: 5, y: 50 }, { x: -1, y: 0 }, 5, terreno).x).toBe(5);
  });
});
