import type { Pincel } from './pincel';

export type Direcao = 'baixo' | 'cima' | 'esquerda' | 'direita';

export interface CoresDaPessoa {
  readonly cabelo: string;
  readonly pele: string;
  readonly camisa: string;
  readonly camisaSombra: string;
  readonly calca: string;
}

export const TAMANHO_NO_MAPA = { largura: 16, altura: 24 };
export const DIRECOES: readonly Direcao[] = ['baixo', 'cima', 'esquerda', 'direita'];
export const QUADROS_POR_DIRECAO = 4;

export const CORES = {
  jogador: { cabelo: '#4a2e20', pele: '#e0a77e', camisa: '#e07a3f', camisaSombra: '#b9582a', calca: '#3d5a80' },
  coordenadora: { cabelo: '#2b1d1a', pele: '#a86f4a', camisa: '#4f8a78', camisaSombra: '#386657', calca: '#4a4453' },
  colega: { cabelo: '#8a4b2a', pele: '#f0c4a0', camisa: '#4f8a78', camisaSombra: '#386657', calca: '#3d5a80' }
} as const satisfies Record<string, CoresDaPessoa>;

const TRACO = '#2b1d1a';
const COLETE = '#f7e3a1';
const PASSOS: readonly (readonly [number, number])[] = [[5, 5], [3, 5], [5, 5], [5, 3]];

export function desenharPessoaNoMapa(pincel: Pincel, origemX: number, direcao: Direcao, quadro: number, cores: CoresDaPessoa): void {
  const bloco = (x: number, y: number, largura: number, altura: number, cor: string): void => {
    const espelhado = direcao === 'esquerda' ? TAMANHO_NO_MAPA.largura - x - largura : x;
    pincel.retangulo(origemX + espelhado, y, largura, altura, cor);
  };
  const [pernaEsquerda, pernaDireita] = PASSOS[quadro] ?? [5, 5];
  bloco(3, 17, 10, 3, TRACO);
  [[4, pernaEsquerda], [9, pernaDireita]].forEach(([x = 0, altura = 0]) => {
    bloco(x - 1, 18, 5, altura + 1, TRACO);
    bloco(x, 18, 3, altura - 1, cores.calca);
  });
  bloco(2, 11, 12, 8, TRACO);
  bloco(4, 11, 8, 7, cores.camisa);
  bloco(4, 14, 8, 1, COLETE);
  [3, 12].forEach(x => { bloco(x, 12, 1, 4, cores.camisa); bloco(x, 16, 1, 2, cores.pele); });
  desenharCabeca(bloco, direcao, cores);
}

function desenharCabeca(bloco: Pincel['retangulo'], direcao: Direcao, { cabelo, pele }: CoresDaPessoa): void {
  bloco(4, 0, 8, 12, TRACO);
  bloco(3, 1, 10, 10, TRACO);
  bloco(4, 1, 8, 9, cabelo);
  if (direcao === 'cima') return;
  if (direcao === 'baixo') {
    bloco(5, 5, 6, 6, pele);
    [6, 9].forEach(x => bloco(x, 7, 1, 2, TRACO));
    return;
  }
  bloco(7, 5, 5, 6, pele);
  bloco(10, 7, 1, 2, TRACO);
}
