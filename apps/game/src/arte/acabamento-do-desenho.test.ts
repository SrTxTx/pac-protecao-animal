import { describe, expect, it } from 'vitest';
import { moradores } from '../conteudo/biblioteca';
import { desenharAnimal, TAMANHO_DO_ANIMAL } from './animal';
import { montarFisico } from './animal-fisico';
import { POSES } from './animal-poses';
import { iluminar } from './iluminacao';
import { montarPelagem } from './pelagens';
import { APARENCIAS_DAS_PESSOAS } from './pessoa-aparencia';
import { criarTelaDaPessoa, desenharPessoaEmCena } from './pessoa-em-cena';
import { buscarPose } from './pessoa-poses';
import { TelaColorida } from './tela-colorida';
import { TelaIndexada } from './tela-indexada';

const CORES_POR_TOM = 3;

function contarCores({ pontos }: TelaColorida): number {
  const cores = new Set<string>();
  for (let indice = 0; indice < pontos.length; indice += 4) if (pontos[indice + 3]) cores.add(pontos.slice(indice, indice + 3).join());
  return cores.size;
}

describe('acabamento do desenho', () => {
  it.each(moradores.animais.slice(0, 8))('pinta $nome com poucas cores chapadas, sem degradê', animal => {
    const tela = new TelaIndexada(TAMANHO_DO_ANIMAL.largura, TAMANHO_DO_ANIMAL.altura);
    const pintada = new TelaColorida(tela.largura, tela.altura);
    const paleta = montarPelagem(animal.visual);
    desenharAnimal(tela, POSES.calmo, 'calmo', {}, animal);
    iluminar(tela, paleta, { x: 0.7, y: -0.72 }, pintada);
    expect(contarCores(pintada)).toBeLessThanOrEqual(new Set(tela.pixels).size * CORES_POR_TOM);
  });

  it('dá um corpo próprio a animais de aparência diferente', () => {
    const caes = moradores.animais.filter(({ especie, visual }) => especie === 'Cão' && !visual.filhote && visual.pelagem !== 'longa');
    const corpos = caes.map(animal => montarFisico(animal).orelha);
    expect(new Set(corpos).size).toBeGreaterThan(caes.length / 2);
    expect(montarFisico(caes[0]!)).toEqual(montarFisico({ ...caes[0]!, visual: { ...caes[0]!.visual } }));
  });

  it('desenha cada pessoa diferente das outras', () => {
    const desenhos = Object.values(APARENCIAS_DAS_PESSOAS).map(aparencia => {
      const tela = criarTelaDaPessoa();
      const pintada = new TelaColorida(tela.largura, tela.altura);
      desenharPessoaEmCena(tela, pintada, buscarPose('parado', 0, 0), { piscando: false, bocaAberta: false, sorrindo: true }, aparencia);
      return pintada.pontos.join();
    });
    expect(new Set(desenhos).size).toBe(desenhos.length);
  });
});
