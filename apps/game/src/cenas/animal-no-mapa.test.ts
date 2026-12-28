import type Phaser from 'phaser';
import { expect, it, vi } from 'vitest';
import type { JeitoDoAnimal } from '../dominio/comportamento-do-animal';
import { AnimalNoMapa } from './animal-no-mapa';

vi.mock('../interface/movimento', () => ({ pedeMenosMovimento: () => false }));

const QUADRO_MS = 1000 / 60;
const CASA = { x: 200, y: 200 };
const CERCADO = { largura: 400, altura: 400, obstaculos: [{ x: 0, y: 0, largura: 400, altura: 400 }] };

function criarImagem(): object {
  const imagem: Record<string, unknown> = { x: CASA.x, y: CASA.y, width: 60, height: 50, flipX: false, frame: { name: 0 }, texture: { key: 'animal' } };
  ['setOrigin', 'setDepth', 'setAlpha', 'setScale', 'setPosition', 'setTintFill', 'setRotation', 'setFlipY', 'setFlipX', 'setVisible', 'setFrame'].forEach(nome => { imagem[nome] = () => imagem; });
  return imagem;
}

const cenaFalsa = { add: { image: criarImagem }, tweens: { add: () => undefined, killTweensOf: () => undefined } } as unknown as Phaser.Scene;

function contarDesistencias(jeito: JeitoDoAnimal, distancia: number): number {
  const animal = new AnimalNoMapa(cenaFalsa, 'animal', CASA, jeito, CERCADO);
  const andou = vi.spyOn(animal as unknown as { andarAte: () => boolean }, 'andarAte');
  for (let quadro = 0; quadro < 600; quadro++) animal.atualizar(quadro * QUADRO_MS, QUADRO_MS, { x: CASA.x + distancia, y: CASA.y });
  expect(animal.posicao).toEqual(CASA);
  return andou.mock.results.filter(({ value }) => value === false).length;
}

it.each([['timido', 40], ['sociavel', 100]] as const)('%s cercado desiste de andar em vez de piscar entre duas poses', (jeito, distancia) => {
  expect(contarDesistencias(jeito, distancia)).toBe(1);
});
