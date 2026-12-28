import { describe, expect, it } from 'vitest';
import { escolherMarcha, percorrerComEmbalo } from './andadura';
import { CorpoEmMovimento } from './corpo-em-movimento';
import { localizarBolaNoLance } from './quique-da-bola';

const CAMPO = { largura: 1000, altura: 1000, obstaculos: [] };
const QUADRO_MS = 16;

function correrAte(destino: number): readonly number[] {
  const corpo = new CorpoEmMovimento({ x: 100, y: 500 }, CAMPO);
  const velocidades: number[] = [];
  while (corpo.lugar.x < destino - 0.5 && velocidades.length < 1000) {
    corpo.avancar({ x: destino, y: 500 }, { cruzeiro: 158 }, QUADRO_MS);
    velocidades.push(corpo.velocidade);
  }
  return velocidades;
}

describe('corpo em movimento', () => {
  it('arranca e freia aos poucos e chega ao destino', () => {
    const velocidades = correrAte(400);
    expect(velocidades.length).toBeLessThan(1000);
    expect(Math.max(...velocidades)).toBeCloseTo(158);
    expect(velocidades[0]).toBeLessThan(10);
    expect(velocidades.at(-1)).toBeLessThan(40);
  });

  it('para diante de um obstáculo e atravessa quando é conduzido', () => {
    const cercado = { ...CAMPO, obstaculos: [{ x: 120, y: 0, largura: 40, altura: 1000 }] };
    const barrado = new CorpoEmMovimento({ x: 109, y: 500 }, cercado);
    const conduzido = new CorpoEmMovimento({ x: 109, y: 500 }, cercado);
    const destino = { x: 300, y: 500 };
    for (let vez = 0; vez < 200; vez++) {
      barrado.avancar(destino, { cruzeiro: 84 }, QUADRO_MS);
      conduzido.avancar(destino, { cruzeiro: 84, atravessando: true }, QUADRO_MS);
    }
    expect(barrado.lugar.x).toBeLessThan(120);
    expect(conduzido.lugar.x).toBeGreaterThan(250);
  });

  it('não troca de marcha a cada quadro perto do limite', () => {
    expect(escolherMarcha(48, 'andando')).toBe('andando');
    expect(escolherMarcha(48, 'trotando')).toBe('trotando');
  });
});

describe('embalo e lance', () => {
  it('sai devagar, chega devagar e percorre o caminho todo', () => {
    expect(percorrerComEmbalo(0, 0.2)).toBe(0);
    expect(percorrerComEmbalo(1, 0.2)).toBe(1);
    expect(percorrerComEmbalo(0.05, 0.2)).toBeLessThan(0.05);
    expect(percorrerComEmbalo(0.2, 0.2)).toBeCloseTo(0.125);
  });

  it('faz a bola quicar cada vez mais baixo até o alvo', () => {
    const [mao, alvo] = [{ x: 0, y: 0 }, { x: 100, y: 0 }];
    const altura = (avanco: number): number => localizarBolaNoLance(mao, alvo, 20, avanco).altura;
    expect(altura(0)).toBe(20);
    expect(altura(0.26)).toBeGreaterThan(altura(0.64));
    expect(altura(0.64)).toBeGreaterThan(altura(0.83));
    expect(localizarBolaNoLance(mao, alvo, 20, 1).x).toBe(100);
  });
});
