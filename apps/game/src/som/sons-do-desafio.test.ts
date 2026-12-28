import { describe, expect, it } from 'vitest';
import { SEM_DIRECAO, VETORES } from '../dominio/comando';
import type { ComandoDoJogador } from '../dominio/comando';
import { criarDesafio } from '../dominio/desafios';
import type { Desafio } from '../dominio/desafios';
import { DesafioDeMelodia } from '../dominio/melodia';
import { SonsDoDesafio, volumeDaMusicaDurante } from './sons-do-desafio';

const QUADRO = 16;
const PARADO: ComandoDoJogador = { segurando: false, direcao: SEM_DIRECAO };
const SEGURANDO: ComandoDoJogador = { segurando: true, direcao: SEM_DIRECAO };

function escutar(desafio: Desafio, duracao: number, comandar: (tempo: number) => ComandoDoJogador): string[] {
  const sons = new SonsDoDesafio();
  const ouvidos: string[] = [];
  for (let tempo = 0; tempo < duracao; tempo += QUADRO) {
    const comando = comandar(tempo);
    desafio.avancar(QUADRO, comando);
    ouvidos.push(...sons.ouvir(desafio, comando.segurando, QUADRO).map(({ efeito }) => efeito));
  }
  return ouvidos;
}

const contar = (ouvidos: readonly string[], efeito: string): number => ouvidos.filter(ouvido => ouvido === efeito).length;

describe('SonsDoDesafio', () => {
  it('toca cada nota da melodia uma vez, sem repetir a cada quadro', () => {
    expect(contar(escutar(criarDesafio('melodia', 0), 2600, () => PARADO), 'nota')).toBe(3);
  });

  it('na melodia, a resposta certa toca a própria nota, e só o fim da fase ganha o som de acerto', () => {
    const desafio = new DesafioDeMelodia(0);
    const ouvidos = escutar(desafio, 2900, tempo => {
      const sentido = desafio.ouvindo || tempo % 160 < 80 ? undefined : desafio.notas[desafio.respondidas];
      return { segurando: false, direcao: sentido ? VETORES[sentido] : SEM_DIRECAO };
    });
    expect([desafio.fase, contar(ouvidos, 'nota'), contar(ouvidos, 'acerto')]).toEqual([1, 5, 1]);
  });

  it('marca cada batida do ritmo, mesmo que o jogador perca todas', () => {
    const ouvidos = escutar(criarDesafio('ritmo', 0), 12_000, tempo => (tempo < 100 ? SEGURANDO : PARADO));
    expect([contar(ouvidos, 'batida'), contar(ouvidos, 'erro')]).toEqual([10, 10]);
  });

  it('acompanha a respiração: inspira e solta duas vezes', () => {
    const ouvidos = escutar(criarDesafio('respiracao', 0), 9000, () => SEGURANDO);
    expect([contar(ouvidos, 'inspirar'), contar(ouvidos, 'expirar')]).toEqual([2, 2]);
  });

  it('só faz som de água enquanto a tigela enche', () => {
    expect(escutar(criarDesafio('agua', 0), 1000, () => PARADO)).toEqual([]);
    expect(contar(escutar(criarDesafio('agua', 0), 1000, () => SEGURANDO), 'gota')).toBeGreaterThan(5);
  });

  it.each([['Gato', ['ronronar']], ['Cão', ['arfar', 'suspiroFeliz']]] as const)('no carinho, %s mostra que gosta com %s', (especie, efeitos) => {
    const ouvidos = escutar(criarDesafio('carinho', 0, especie), 6500, tempo => ({ segurando: false, direcao: tempo < 1300 ? VETORES.direita : VETORES.esquerda }));
    efeitos.forEach(efeito => expect(ouvidos).toContain(efeito));
  });

  it('no carinho, o animal só faz som de prazer enquanto a mão está nele', () => {
    const ouvidos = escutar(criarDesafio('carinho', 0, 'Cão'), 3500, () => PARADO);
    expect(ouvidos).not.toContain('arfar');
  });

  it('cala a música quando o som do jogador é a música', () => {
    expect([volumeDaMusicaDurante('melodia'), volumeDaMusicaDurante('ritmo')]).toEqual([0, 0]);
    expect(volumeDaMusicaDurante('escudo')).toBeGreaterThan(0);
  });
});
