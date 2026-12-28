import type { Ponto } from '../dominio/deslocamento';
import type { Expressao } from './cachorro-poses';
import { TOM } from './pelagens';
import type { TelaIndexada } from './tela-indexada';

type Bloco = readonly [x: number, y: number, largura: number, altura: number, tom: number];

const NARIZ: readonly Bloco[] = [[16, 0, 4, 3, TOM.FOCINHO], [17, 0, 1, 1, TOM.CREME_SOMBRA]];
const OLHO_FECHADO: readonly Bloco[] = [[4, -1, 5, 1, TOM.TRACO]];
const BOCA_FECHADA: readonly Bloco[] = [[9, 7, 8, 1, TOM.TRACO], [8, 6, 1, 1, TOM.TRACO]];
const OLHO_TRANQUILO: readonly Bloco[] = [[5, -3, 3, 4, TOM.PUPILA], [6, -3, 1, 1, TOM.BRANCO]];

const BOCAS: Readonly<Record<Expressao, readonly Bloco[]>> = {
  calmo: [...BOCA_FECHADA, [12, 8, 4, 4, TOM.LINGUA], [13, 12, 2, 1, TOM.LINGUA]],
  atento: BOCA_FECHADA,
  desconforto: [...BOCA_FECHADA, [15, 3, 4, 3, TOM.LINGUA], [14, 6, 3, 2, TOM.LINGUA]],
  medo: [[10, 8, 7, 1, TOM.TRACO], [9, 9, 1, 1, TOM.TRACO]],
  ameaca: [
    [7, 6, 11, 5, TOM.TRACO], [8, 6, 1, 1, TOM.BRANCO], [10, 6, 1, 2, TOM.BRANCO], [12, 6, 1, 2, TOM.BRANCO],
    [15, 6, 2, 3, TOM.BRANCO], [9, 10, 1, 1, TOM.BRANCO], [11, 10, 1, 1, TOM.BRANCO], [13, 9, 1, 2, TOM.BRANCO],
    [10, 1, 1, 3, TOM.ESCURO], [12, 1, 1, 3, TOM.ESCURO]
  ]
};

const OLHOS: Readonly<Record<Expressao, readonly Bloco[]>> = {
  calmo: OLHO_TRANQUILO,
  atento: OLHO_TRANQUILO,
  desconforto: [[3, -3, 6, 4, TOM.BRANCO], [3, -4, 6, 1, TOM.TRACO], [3, -2, 2, 3, TOM.PUPILA]],
  medo: [[3, -4, 6, 5, TOM.BRANCO], [3, -5, 6, 1, TOM.TRACO], [3, 1, 6, 1, TOM.ESCURO], [4, -3, 3, 3, TOM.PUPILA]],
  ameaca: [[3, -3, 6, 3, TOM.BRANCO], [6, -3, 2, 3, TOM.PUPILA], [2, -5, 3, 2, TOM.TRACO], [4, -4, 3, 2, TOM.TRACO], [7, -3, 3, 1, TOM.TRACO]]
};

export function desenharRosto(tela: TelaIndexada, cabeca: Ponto, expressao: Expressao, piscando: boolean): void {
  const origemX = Math.round(cabeca.x);
  const origemY = Math.round(cabeca.y);
  [...NARIZ, ...BOCAS[expressao], ...(piscando ? OLHO_FECHADO : OLHOS[expressao])].forEach(([x, y, largura, altura, tom]) =>
    tela.bloco(origemX + x, origemY + y, largura, altura, tom)
  );
}
