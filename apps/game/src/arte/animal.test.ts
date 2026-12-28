import { describe, expect, it } from 'vitest';
import { desenharAnimal, TAMANHO_DO_ANIMAL } from './animal';
import { interpolarPose, POSES } from './animal-poses';
import type { Expressao, Pose } from './animal-poses';
import { buscarAnimal, vestirParaAcolhimento } from '../conteudo/biblioteca';
import { TOM } from './pelagens';
import { TelaIndexada } from './tela-indexada';

function desenhar(pose: Pose, expressao: Expressao, animal = buscarAnimal('a_001')): TelaIndexada {
  const tela = new TelaIndexada(TAMANHO_DO_ANIMAL.largura, TAMANHO_DO_ANIMAL.altura);
  desenharAnimal(tela, pose, expressao, {}, animal);
  return tela;
}

const alturaOcupada = ({ pixels, largura, altura }: TelaIndexada): number => altura - Math.floor(pixels.findIndex(Boolean) / largura);

describe('desenharAnimal', () => {
  it('encolhe o corpo na pose de medo', () => {
    expect(alturaOcupada(desenhar(POSES.medo, 'medo'))).toBeLessThan(alturaOcupada(desenhar(POSES.calmo, 'calmo')) - 15);
  });

  it('mostra a língua só quando está calmo', () => {
    expect(desenhar(POSES.calmo, 'calmo').pixels).toContain(TOM.LINGUA);
    expect(desenhar(POSES.medo, 'medo').pixels).not.toContain(TOM.LINGUA);
    expect(desenhar(POSES.ameaca, 'ameaca').pixels).not.toContain(TOM.LINGUA);
  });

  it('ergue a pata machucada e mostra o curativo depois do cuidado', () => {
    const limonada = buscarAnimal('a_010');
    const contarSola = ({ pixels, largura }: TelaIndexada): number => pixels.slice(largura * 88).filter(Boolean).length;
    const cuidada = vestirParaAcolhimento(limonada);
    expect(contarSola(desenhar(POSES.calmo, 'calmo', limonada))).toBeLessThan(contarSola(desenhar(POSES.calmo, 'calmo', cuidada)));
    expect([limonada.visual.curativo, cuidada.visual.curativo]).toEqual([false, true]);
  });

  it('interpola entre as duas poses extremas', () => {
    expect(interpolarPose(POSES.calmo, POSES.medo, 0)).toEqual(POSES.calmo);
    expect(interpolarPose(POSES.calmo, POSES.medo, 1)).toEqual(POSES.medo);
    expect(interpolarPose(POSES.calmo, POSES.medo, 0.5).cabeca.y).toBe(44);
  });
});
