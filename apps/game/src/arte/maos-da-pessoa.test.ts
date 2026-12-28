import { describe, expect, it } from 'vitest';
import type { Ponto } from '../dominio/deslocamento';
import { APARENCIAS_DAS_PESSOAS, tonsDe } from './pessoa-aparencia';
import { criarTelaDaPessoa, criarTelaDoBraco, desenharBracoEmCena, desenharPerfil, emEscalaDeCena, FOLGA_DO_BRACO } from './pessoa-em-cena';
import { buscarPose, PONTA_DO_ACENO } from './pessoa-poses';
import { TelaColorida } from './tela-colorida';
import { TOM_EMENDA, TOM_VAZIO } from './tela-indexada';
import type { TelaIndexada } from './tela-indexada';

const ANTEBRACO = 10;
const FRENTE_DO_ROSTO = 8.5;
const BORDA_ESQUERDA_DA_PESSOA = 0;
const TEMPOS_DO_ACENO = Array.from({ length: 24 }, (_, indice) => indice * 50);

const medir = (de: Ponto, ate: Ponto): number => Math.hypot(ate.x - de.x, ate.y - de.y);

function desenharCarinhoEm(mao: Ponto): TelaIndexada {
  const tela = criarTelaDoBraco();
  const destino = new TelaColorida(tela.largura, tela.altura);
  desenharBracoEmCena(tela, destino, { ...buscarPose('acariciando', 0, 0), cotovelo: { x: mao.x + 11, y: mao.y - 4 }, mao }, APARENCIAS_DAS_PESSOAS.voluntario);
  return tela;
}

const temTintaNaBorda = (tela: TelaIndexada): boolean =>
  Array.from({ length: tela.altura }, (_, linha) => tela.lerTom(0, linha)).some(tom => tom !== TOM_VAZIO);

function contarRiscosEntreDedos(tela: TelaIndexada, mao: Ponto): number {
  const { x, y } = emEscalaDeCena({ x: mao.x + FOLGA_DO_BRACO, y: mao.y });
  const area = Array.from({ length: 441 }, (_, indice) => ({ coluna: x - 16 + (indice % 21), linha: y - 6 + Math.floor(indice / 21) }));
  return area.filter(({ coluna, linha }) => tela.lerTom(coluna, linha) === TOM_EMENDA).length;
}

describe('mão que acena', () => {
  it.each(TEMPOS_DO_ACENO)('mantém o antebraço do mesmo tamanho e longe do rosto aos %s ms', tempo => {
    const { cotovelo, mao, cabeca } = buscarPose('acenando', tempo, 0);
    expect(Math.abs(medir(cotovelo, mao) - ANTEBRACO)).toBeLessThan(0.6);
    expect(cabeca.x - mao.x).toBeGreaterThan(FRENTE_DO_ROSTO);
  });

  it('vai de um lado ao outro entre as duas pontas', () => {
    const [dentro, fora] = [buscarPose('acenando', PONTA_DO_ACENO.dentro, 0), buscarPose('acenando', PONTA_DO_ACENO.fora, 0)];
    expect(Math.abs(dentro.mao.x - fora.mao.x)).toBeGreaterThan(4);
  });
});

describe('mão no pelo', () => {
  it.each([4, 1, BORDA_ESQUERDA_DA_PESSOA, -3])('não corta os dedos com a mão em x=%s', x => {
    expect(temTintaNaBorda(desenharCarinhoEm({ x, y: 40 }))).toBe(false);
  });

  it.each([[true, false], [false, true]])('com o braço na frente = %s, o corpo pinta a própria mão = %s', (bracoNaFrente, pintaMao) => {
    const tela = criarTelaDaPessoa();
    const pose = { ...buscarPose('acariciando', 0, 0), cotovelo: { x: 14, y: 30 }, mao: { x: 5, y: 34 } };
    desenharPerfil(tela, pose, { piscando: false, bocaAberta: false, sorrindo: true }, APARENCIAS_DAS_PESSOAS.voluntario, bracoNaFrente);
    const { x, y } = emEscalaDeCena(pose.mao);
    const pele: readonly number[] = Object.values(tonsDe('pele'));
    expect(pele.includes(tela.lerTom(Math.round(x), Math.round(y)))).toBe(pintaMao);
  });

  it('mostra os dedos separados uns dos outros', () => {
    const mao = { x: 12, y: 40 };
    expect(contarRiscosEntreDedos(desenharCarinhoEm(mao), mao)).toBeGreaterThan(12);
  });
});
