import { describe, expect, it } from 'vitest';
import { SEM_DIRECAO } from '../dominio/comando';
import { criarDesafio } from '../dominio/desafios';
import type { TipoDeDesafio } from '../dominio/desafios';
import { escolherComemoracao, medirEntrega } from './comemoracao-do-animal';
import { CorpoDoAnimalEmCena } from './corpo-do-animal-em-cena';
import { posarEmJogo } from './pessoa-em-jogo';
import { buscarPose } from './pessoa-poses';
import { reagirAoDesafio } from './reacao-ao-desafio';
import { POSES } from './animal-poses';
import { buscarAnimal } from '../conteudo/biblioteca';

const TIPOS: readonly TipoDeDesafio[] = ['respiracao', 'voz', 'agua', 'descida', 'esquiva', 'ritmo', 'melodia', 'escudo', 'equilibrio', 'folhas', 'carinho'];
const ANIMO_NEUTRO = { soltura: 0, susto: 0, alivio: 0 };
const PLACAR = { acertos: 0, erros: 0 };

function criarCorpo(semMovimento = false): CorpoDoAnimalEmCena {
  return new CorpoDoAnimalEmCena(buscarAnimal('a_001'), 'orelhasBaixas', semMovimento, 1);
}

function deixarPassar(corpo: CorpoDoAnimalEmCena, duracao: number): CorpoDoAnimalEmCena {
  for (let tempo = 0; tempo < duracao; tempo += 16) corpo.avancar(16, { andando: false });
  return corpo;
}

describe('reagirAoDesafio', () => {
  it.each(TIPOS)('descreve um corpo com os pés no lugar em %s', tipo => {
    const desafio = criarDesafio(tipo, 0, 'Cão');
    desafio.avancar(16, { segurando: true, direcao: SEM_DIRECAO });
    const { gesto, corpo = {}, andamento } = reagirAoDesafio(desafio, true, PLACAR);
    const pose = buscarPose(gesto, 0, 0);
    expect(andamento.progresso).toBeGreaterThanOrEqual(0);
    if (!corpo.descida && !corpo.objeto) expect(posarEmJogo(pose, corpo, ANIMO_NEUTRO).pes).toEqual(pose.pes);
  });

  it('marca susto só no quadro em que o erro acontece', () => {
    const desafio = criarDesafio('ritmo', 0);
    expect(reagirAoDesafio(desafio, false, PLACAR).susto).toBe(false);
    expect(reagirAoDesafio(desafio, false, { acertos: 0, erros: -1 }).susto).toBe(true);
  });
});

describe('corpo do animal durante o desafio', () => {
  it('encolhe para trás no erro e volta sozinho', () => {
    const corpo = deixarPassar(criarCorpo(true), 500);
    const antes = corpo.pose;
    corpo.animo.assustar();
    const { quadril, cabeca } = deixarPassar(corpo, 400).pose;
    expect(quadril.x).toBeLessThan(antes.quadril.x);
    expect(cabeca.y).toBeGreaterThan(antes.cabeca.y);
    expect(deixarPassar(corpo, 6000).pose.quadril.x).toBeCloseTo(antes.quadril.x, 0);
  });

  it('não treme nem abana quando a pessoa pede menos movimento', () => {
    const corpo = criarCorpo(true);
    corpo.comemorar(3, true);
    expect(Object.keys(deixarPassar(corpo, 600).movimento)).toEqual(['pisadas']);
  });

  it('convida o cão tranquilo para brincar e só sacode o cão tenso', () => {
    const poses = (tranquilo: boolean): readonly unknown[] => escolherComemoracao(3, { especie: 'Cão', tranquilo }).map(({ pose }) => pose);
    expect(poses(true)).toContain(POSES.convidando);
    expect(poses(false)).not.toContain(POSES.convidando);
    expect(medirEntrega(1, false)).toBeLessThan(medirEntrega(3, false));
  });
});
