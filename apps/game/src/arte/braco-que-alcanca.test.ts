import { expect, it } from 'vitest';
import { alcancarCom } from './braco-que-alcanca';
import { buscarPose } from './pessoa-poses';

const ajoelhado = buscarPose('acariciando', 0, 0);

it('leva a mão exatamente até um ponto próximo', () => {
  const destino = { x: ajoelhado.ombro.x - 12, y: ajoelhado.ombro.y + 14 };
  const { mao } = alcancarCom(ajoelhado, destino);
  expect(mao.x).toBeCloseTo(destino.x);
  expect(mao.y).toBeCloseTo(destino.y);
});

it('inclina o corpo quando o ponto está longe', () => {
  const { ombro, mao } = alcancarCom(ajoelhado, { x: ajoelhado.ombro.x - 30, y: ajoelhado.ombro.y + 6 });
  expect(ombro.x).toBeLessThan(ajoelhado.ombro.x - 5);
  expect(mao.x).toBeCloseTo(ajoelhado.ombro.x - 30);
});

it('curva o tronco pelo quadril sem esticar o corpo', () => {
  const medirTronco = ({ ombro, quadril }: typeof ajoelhado): number => Math.hypot(ombro.x - quadril.x, ombro.y - quadril.y);
  for (let distancia = 5; distancia < 60; distancia += 5) {
    const curvada = alcancarCom(ajoelhado, { x: ajoelhado.ombro.x - distancia, y: ajoelhado.ombro.y + 6 });
    expect(medirTronco(curvada)).toBeCloseTo(medirTronco(ajoelhado));
    expect(ajoelhado.quadril.x - curvada.quadril.x).toBeLessThanOrEqual(5);
  }
});

it('mantém o tamanho do braço ao dobrar o cotovelo', () => {
  const { ombro, cotovelo, mao } = alcancarCom(ajoelhado, { x: ajoelhado.ombro.x - 8, y: ajoelhado.ombro.y + 9 });
  expect(Math.hypot(cotovelo.x - ombro.x, cotovelo.y - ombro.y)).toBeCloseTo(11);
  expect(Math.hypot(mao.x - cotovelo.x, mao.y - cotovelo.y)).toBeCloseTo(12);
});
