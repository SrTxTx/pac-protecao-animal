import { describe, expect, it } from 'vitest';
import { desenharCachorro, TAMANHO_DO_CACHORRO } from './cachorro';
import { interpolarPose, POSES } from './cachorro-poses';
import type { Expressao, Pose } from './cachorro-poses';
import { TOM } from './pelagens';
import { TelaIndexada } from './tela-indexada';

function desenhar(pose: Pose, expressao: Expressao): TelaIndexada {
  const tela = new TelaIndexada(TAMANHO_DO_CACHORRO.largura, TAMANHO_DO_CACHORRO.altura);
  desenharCachorro(tela, pose, expressao, {});
  return tela;
}

const alturaOcupada = ({ pixels, largura, altura }: TelaIndexada): number => altura - Math.floor(pixels.findIndex(Boolean) / largura);

describe('desenharCachorro', () => {
  it('encolhe o corpo na pose de medo', () => {
    expect(alturaOcupada(desenhar(POSES.medo, 'medo'))).toBeLessThan(alturaOcupada(desenhar(POSES.calmo, 'calmo')) - 15);
  });

  it('mostra a língua só quando está calmo', () => {
    expect(desenhar(POSES.calmo, 'calmo').pixels).toContain(TOM.LINGUA);
    expect(desenhar(POSES.medo, 'medo').pixels).not.toContain(TOM.LINGUA);
    expect(desenhar(POSES.ameaca, 'ameaca').pixels).not.toContain(TOM.LINGUA);
  });

  it('interpola entre as duas poses extremas', () => {
    expect(interpolarPose(POSES.calmo, POSES.medo, 0)).toEqual(POSES.calmo);
    expect(interpolarPose(POSES.calmo, POSES.medo, 1)).toEqual(POSES.medo);
    expect(interpolarPose(POSES.calmo, POSES.medo, 0.5).cabeca.y).toBe(44);
  });
});
