import { ruido } from '../pincel';
import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa } from '../tela-colorida';
import type { Cor, TelaColorida } from '../tela-colorida';
import { brilhoDoSol, MUNDO } from './composicao';

interface Pilar {
  readonly x: number;
  readonly largura: number;
  readonly base: number;
}

const CONCRETO = criarRampa('#2a2534', '#40384a', '#5f515d', '#85706e', '#b3957f', '#e0bd92', '#fff0c4');
const TABULEIRO = { topo: [104, 238], quina: [160, 250], fundo: [196, 258] } as const;
const GUARDA_CORPO = { altura: 24, intervalo: 34 };
const PILARES: readonly Pilar[] = [{ x: 664, largura: 8, base: 350 }, { x: 588, largura: 11, base: 353 }, { x: 474, largura: 16, base: 359 }, { x: 306, largura: 25, base: 368 }, { x: 24, largura: 50, base: 390 }];

const aoLongoDaPonte = ([perto, longe]: readonly [number, number], x: number): number => perto + (longe - perto) * (x / MUNDO.largura) ** 0.86;

export function pintarPonte(tela: TelaColorida): void {
  PILARES.forEach(pilar => pintarPilar(tela, pilar));
  tela.preencher(escolherCorDoTabuleiro, { x: 0, y: TABULEIRO.topo[0], largura: MUNDO.largura, altura: TABULEIRO.fundo[1] - TABULEIRO.topo[0] });
  pintarGuardaCorpo(tela);
}

function escolherCorDoTabuleiro(x: number, y: number): Cor | undefined {
  const [topo, quina, fundo] = [TABULEIRO.topo, TABULEIRO.quina, TABULEIRO.fundo].map(limites => aoLongoDaPonte(limites, x)) as [number, number, number];
  if (y < topo || y > fundo) return undefined;
  const mancha = (ruidoEmCamadas(x / 12, y / 20, 3) - 0.5) * 0.3;
  const luz = brilhoDoSol(x, y, 120) * 0.35;
  if (y > quina) return escolherNaRampa(CONCRETO, 0.12 + luz + mancha * 0.6 + (y > fundo - 2 ? 0.3 : 0), x, y);
  const emenda = Math.floor((x / MUNDO.largura) ** 0.7 * 9) !== Math.floor(((x + 1) / MUNDO.largura) ** 0.7 * 9) ? -0.22 : 0;
  return escolherNaRampa(CONCRETO, 0.4 + luz + mancha + emenda + (y < topo + 3 ? 0.32 : 0), x, y);
}

function pintarPilar(tela: TelaColorida, { x, largura, base }: Pilar): void {
  const topo = Math.round(aoLongoDaPonte(TABULEIRO.fundo, x)) - 6;
  tela.preencher((coluna, linha) => {
    const naFace = (coluna - x) / largura;
    const limo = Math.max(0, (linha - base + 26) / 26) * 0.2;
    const luz = naFace > 0.8 ? 0.34 : naFace < 0.12 ? -0.14 : 0;
    const sombraDoTabuleiro = Math.max(0, 0.18 - (linha - topo) * 0.005);
    return escolherNaRampa(CONCRETO, 0.34 + luz - limo - sombraDoTabuleiro + (ruidoEmCamadas(coluna / 6, linha / 15, 3) - 0.5) * 0.3 + (ruido(coluna, linha) - 0.5) * 0.06, coluna, linha);
  }, { x, y: topo, largura, altura: base - topo });
}

function pintarGuardaCorpo(tela: TelaColorida): void {
  for (let x = 0; x < MUNDO.largura; x++) {
    const distancia = 1 - (x / MUNDO.largura) * 0.72;
    const topo = Math.round(aoLongoDaPonte(TABULEIRO.topo, x));
    const altura = Math.round(GUARDA_CORPO.altura * distancia);
    const poste = Math.floor((x / distancia) / GUARDA_CORPO.intervalo) !== Math.floor(((x + 2) / distancia) / GUARDA_CORPO.intervalo);
    const alturas = poste ? Array.from({ length: altura }, (_, passo) => passo) : [altura, altura - 1, Math.round(altura / 2)];
    alturas.forEach(passo => tela.pintar(x, topo - passo, escolherNaRampa(CONCRETO, (passo >= altura - 1 ? 0.66 : 0.24) + brilhoDoSol(x, topo, 120) * 0.3, x, topo - passo)));
  }
}
