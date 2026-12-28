import type { CorpoDoAnimal, Fisico } from './animal-fisico';
import type { Movimento } from './animal';
import { girar } from './animal-poses';
import type { Expressao, Pose } from './animal-poses';
import { TOM } from './pelagens';
import type { TelaIndexada } from './tela-indexada';

type Bloco = readonly [x: number, y: number, largura: number, altura: number, tom: number];
type Boca = CorpoDoAnimal['especie'];

const FOLGA_DO_GIRO = 1.25;
const NARIZ: Readonly<Record<Boca, readonly Bloco[]>> = {
  Cão: [[16, 0, 4, 3, TOM.FOCINHO], [17, 0, 1, 1, TOM.CREME_SOMBRA]],
  Gato: [[11, 1, 2, 2, TOM.FOCINHO]]
};
const BIGODES: readonly Bloco[] = [[10, 5, 5, 0.6, TOM.BRANCO], [10, 7, 4, 0.6, TOM.BRANCO]];
const OLHO_FECHADO: readonly Bloco[] = [[4, -1, 5, 1, TOM.TRACO]];
const OLHO_SERENO: readonly Bloco[] = [[3, -2, 1, 1, TOM.TRACO], [4, -1, 4, 1, TOM.TRACO], [8, -2, 1, 1, TOM.TRACO]];
const PALPEBRA = { pesada: 0.35, fechada: 0.8 };
const BOCA_FECHADA: Readonly<Record<Boca, readonly Bloco[]>> = {
  Cão: [[9, 7, 8, 1, TOM.TRACO], [8, 6, 1, 1, TOM.TRACO]],
  Gato: [[7, 5, 4, 1, TOM.TRACO], [11, 4, 1, 1, TOM.TRACO], [6, 4, 1, 1, TOM.TRACO]]
};
const LINGUA: Readonly<Record<Boca, readonly Bloco[]>> = {
  Cão: [[12, 8, 4, 4, TOM.LINGUA], [13, 12, 2, 1, TOM.LINGUA]],
  Gato: []
};
const LAMBIDA: Readonly<Record<Boca, readonly Bloco[]>> = {
  Cão: [[15, 3, 4, 3, TOM.LINGUA], [14, 6, 3, 2, TOM.LINGUA]],
  Gato: [[10, 3, 3, 2, TOM.LINGUA]]
};
const BOCA_COM_MEDO: readonly Bloco[] = [[10, 8, 7, 1, TOM.TRACO], [9, 9, 1, 1, TOM.TRACO]];
const BOCA_DE_AMEACA: readonly Bloco[] = [
  [7, 6, 11, 5, TOM.TRACO], [8, 6, 1, 1, TOM.BRANCO], [10, 6, 1, 2, TOM.BRANCO], [12, 6, 1, 2, TOM.BRANCO],
  [15, 6, 2, 3, TOM.BRANCO], [9, 10, 1, 1, TOM.BRANCO], [11, 10, 1, 1, TOM.BRANCO], [13, 9, 1, 2, TOM.BRANCO],
  [10, 1, 1, 3, TOM.ESCURO], [12, 1, 1, 3, TOM.ESCURO]
];

const OLHO_TRANQUILO: Readonly<Record<Boca, readonly Bloco[]>> = {
  Cão: [[4, -3, 4, 4, TOM.OLHO], [5, -3, 3, 4, TOM.PUPILA], [6, -3, 1, 1, TOM.BRANCO]],
  Gato: [[2, -4, 6, 1, TOM.TRACO], [2, -3, 6, 4, TOM.OLHO], [4, -3, 2, 4, TOM.PUPILA], [4, -3, 1, 1, TOM.BRANCO]]
};
const OLHO_SEMICERRADO: Readonly<Record<Boca, readonly Bloco[]>> = {
  Cão: [[4, -2, 5, 1, TOM.TRACO], [4, -1, 4, 2, TOM.OLHO], [5, -1, 3, 2, TOM.PUPILA]],
  Gato: [[2, -2, 6, 1, TOM.TRACO], [2, -1, 6, 2, TOM.OLHO], [4, -1, 2, 2, TOM.PUPILA]]
};
const OLHOS_EM_ALERTA: Readonly<Record<'desconforto' | 'medo' | 'ameaca', readonly Bloco[]>> = {
  desconforto: [[3, -3, 6, 4, TOM.BRANCO], [3, -4, 6, 1, TOM.TRACO], [3, -2, 2, 3, TOM.PUPILA]],
  medo: [[3, -4, 6, 5, TOM.BRANCO], [3, -5, 6, 1, TOM.TRACO], [3, 1, 6, 1, TOM.ESCURO], [4, -3, 3, 3, TOM.PUPILA]],
  ameaca: [[3, -3, 6, 3, TOM.BRANCO], [6, -3, 2, 3, TOM.PUPILA], [2, -5, 3, 2, TOM.TRACO], [4, -4, 3, 2, TOM.TRACO], [7, -3, 3, 1, TOM.TRACO]]
};

export function desenharRosto(tela: TelaIndexada, { cabeca, inclinacao }: Pose, expressao: Expressao, movimento: Movimento, animal: CorpoDoAnimal & { readonly fisico: Fisico }): void {
  const origem = { x: Math.round(cabeca.x), y: Math.round(cabeca.y) };
  const { especie } = animal;
  const blocos = [...NARIZ[especie], ...(especie === 'Gato' ? BIGODES : []), ...escolherBoca(expressao, movimento, especie), ...escolherOlho(expressao, movimento, animal)];
  blocos.forEach(([x, y, largura, altura, tom]) => {
    if (!inclinacao) return tela.bloco(origem.x + x, origem.y + y, largura, altura, tom);
    for (let coluna = 0; coluna < largura; coluna++)
      for (let linha = 0; linha < altura; linha++) {
        const giro = girar({ x: x + coluna, y: y + linha }, inclinacao);
        tela.bloco(origem.x + giro.x, origem.y + giro.y, FOLGA_DO_GIRO, FOLGA_DO_GIRO, tom);
      }
  });
}

function escolherBoca(expressao: Expressao, { bocaFechada }: Movimento, especie: Boca): readonly Bloco[] {
  const fechada = BOCA_FECHADA[especie];
  if (bocaFechada || expressao === 'atento') return fechada;
  if (expressao === 'calmo') return [...fechada, ...LINGUA[especie]];
  if (expressao === 'desconforto') return [...fechada, ...LAMBIDA[especie]];
  return expressao === 'medo' ? BOCA_COM_MEDO : BOCA_DE_AMEACA;
}

function escolherOlho(expressao: Expressao, { piscando, palpebra = 0, olhar = 0 }: Movimento, { especie, visual }: CorpoDoAnimal): readonly Bloco[] {
  if (piscando || visual.umOlho) return OLHO_FECHADO;
  if (expressao !== 'calmo' && expressao !== 'atento') return OLHOS_EM_ALERTA[expressao];
  if (palpebra > PALPEBRA.fechada) return OLHO_SERENO;
  return moverPupila(palpebra > PALPEBRA.pesada ? OLHO_SEMICERRADO[especie] : OLHO_TRANQUILO[especie], Math.round(olhar));
}

function moverPupila(olho: readonly Bloco[], desvio: number): readonly Bloco[] {
  if (!desvio) return olho;
  return olho.map(bloco => (bloco[4] === TOM.PUPILA || bloco[4] === TOM.BRANCO ? [bloco[0] + desvio, bloco[1], bloco[2], bloco[3], bloco[4]] : bloco));
}
