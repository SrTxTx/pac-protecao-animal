import { describe, expect, it } from 'vitest';
import { buscarAnimal } from '../conteudo/biblioteca';
import { ATITUDES_DO_ANIMAL } from '../dominio/atitudes-do-animal';
import type { Ponto } from '../dominio/deslocamento';
import type { NomeDaPata } from './animal';
import { POSES } from './animal-poses';
import type { Pose, Trio } from './animal-poses';
import { CorpoDoAnimalEmCena } from './corpo-do-animal-em-cena';
import { coreografar } from './mapa/coreografia-do-animal';
import { moverPerna } from './passo-do-animal';

const QUADRO = 16;
const PATAS: readonly NomeDaPata[] = ['traseiraPerto', 'traseiraLonge', 'dianteiraPerto', 'dianteiraLonge'];
const ESPECIES = ['Cão', 'Gato'] as const;
const distancia = (de: Ponto, ate: Ponto): number => Math.hypot(ate.x - de.x, ate.y - de.y);
const medirPerna = ([ombro, joelho, pata]: Trio): number => distancia(ombro, joelho) + distancia(joelho, pata);
const buscarPerna = (pose: Pose, pata: NomeDaPata): Trio => (pata.startsWith('traseira') ? pose.traseira : pose.dianteira);

describe('perna do animal que anda', () => {
  it.each(ESPECIES)('dobra o joelho em vez de esticar ou encolher: %s', especie => {
    (['andando', 'trotando', 'correndo', 'recuando'] as const).forEach(marcha => {
      const { quadros } = ATITUDES_DO_ANIMAL[marcha];
      for (let quadro = 0; quadro < quadros; quadro++) {
        const { pose, movimento } = coreografar(marcha, especie, quadro, quadros, 0);
        PATAS.forEach(pata => {
          const parada = buscarPerna(pose, pata);
          const proporcao = medirPerna(moverPerna(parada, pata, movimento)) / medirPerna(parada);
          expect(proporcao).toBeGreaterThan(0.9);
          expect(proporcao).toBeLessThan(1.1);
        });
      }
    });
  });

  it.each(ESPECIES)('não junta as patas da frente com as de trás na corrida: %s', especie => {
    const { quadros } = ATITUDES_DO_ANIMAL.correndo;
    for (let quadro = 0; quadro < quadros; quadro++) {
      const { pose, movimento } = coreografar('correndo', especie, quadro, quadros, 0);
      const [, , traseira] = moverPerna(pose.traseira, 'traseiraPerto', movimento);
      const [, , dianteira] = moverPerna(pose.dianteira, 'dianteiraPerto', movimento);
      expect(dianteira.x - traseira.x).toBeGreaterThan(10);
    }
  });
});

describe('troca de postura do animal', () => {
  it('senta, deita e levanta sem o joelho pular de um quadro para o outro', () => {
    const { especie, condicao, visual } = buscarAnimal('a_001');
    const corpo = new CorpoDoAnimalEmCena({ especie, condicao, visual }, 'relaxado', false, 4);
    const lerJoelhos = (): readonly Ponto[] => PATAS.map(pata => moverPerna(buscarPerna(corpo.pose, pata), pata, corpo.movimento)[1]);
    corpo.avancar(QUADRO, { andando: false });
    let anteriores = lerJoelhos();
    [POSES.sentado, POSES.deitado, undefined].forEach(pose => {
      for (let tempo = 0; tempo < 1000; tempo += QUADRO) {
        corpo.avancar(QUADRO, { andando: false, pose });
        const joelhos = lerJoelhos();
        joelhos.forEach((joelho, indice) => expect(distancia(joelho, anteriores[indice] ?? joelho)).toBeLessThan(2.5));
        anteriores = joelhos;
      }
    });
  });
});
