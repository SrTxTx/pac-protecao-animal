import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa } from '../tela-colorida';
import type { Rampa, Regiao, TelaColorida } from '../tela-colorida';
import { brilhoDoSol, CALCADA, MUNDO } from './composicao';

interface Conteiner extends Regiao {
  readonly rampa: Rampa;
  readonly deTopo?: boolean;
}

const VERDE = criarRampa('#1a2c3a', '#25444a', '#386258', '#5d8a68', '#a8b57c', '#ffe4a0');
const VERMELHO = criarRampa('#3a1a2c', '#642a36', '#96413f', '#c9664a', '#f0a066', '#ffe0a0');
const AZUL = criarRampa('#1e2446', '#2f3f68', '#4a6488', '#7c93a0', '#cbb898', '#ffe4a8');
const ARAME = criarRampa('#3f3a50', '#6a5f6e', '#a58d84', '#e0bc8e', '#fff0c0');
const CERCA = { inicio: 296, topo: 306, malha: 9, poste: 70 };
const CONTEINERES: readonly Conteiner[] = [
  { x: -30, y: 176, largura: 262, altura: 100, rampa: AZUL },
  { x: 44, y: 276, largura: 252, altura: 102, rampa: VERDE },
  { x: 0, y: 250, largura: 72, altura: 142, rampa: VERMELHO, deTopo: true },
  { x: 604, y: 268, largura: 160, altura: 110, rampa: VERMELHO }
];

export function pintarPatioDeConteineres(tela: TelaColorida): void {
  pintarAlambrado(tela);
  CONTEINERES.forEach(conteiner => pintarConteiner(tela, conteiner));
}

function pintarAlambrado(tela: TelaColorida): void {
  const { inicio, topo, malha, poste } = CERCA;
  tela.preencher((x, y) => {
    const noPoste = (x - inicio) % poste < 4;
    const noArame = y - topo < 3 || (x + y) % malha === 0 || (((x - y) % malha) + malha) % malha === 0;
    return noPoste || noArame ? escolherNaRampa(ARAME, (noPoste ? 0.36 : 0.26) + brilhoDoSol(x, y, 90) * 0.5, x, y) : undefined;
  }, { x: inicio, y: topo, largura: MUNDO.largura - inicio, altura: CALCADA - topo });
}

function pintarConteiner(tela: TelaColorida, { rampa, deTopo = false, ...caixa }: Conteiner): void {
  const { x: inicio, y: topo, largura, altura } = caixa;
  tela.preencher((x, y) => {
    const [dentroX, dentroY] = [x - inicio, y - topo];
    const quadro = dentroX < 5 || dentroX >= largura - 5 || dentroY < 6 || dentroY >= altura - 7;
    const ferrugem = Math.max(0, ruidoEmCamadas(x / 11, y / 22, 3) - 0.6) * 0.7;
    const luz = brilhoDoSol(x, y, 150) * 0.34 + (dentroX >= largura - 3 ? 0.34 : 0);
    const relevo = quadro ? 0.1 + (dentroY < 2 ? 0.26 : 0) : deTopo ? desenharPortas(dentroX, dentroY, largura) : ondular(dentroX);
    return escolherNaRampa(rampa, 0.27 + relevo + luz - ferrugem - (dentroY / altura) * 0.08, x, y);
  }, { ...caixa, x: Math.max(0, inicio), largura: Math.min(MUNDO.largura, inicio + largura) - Math.max(0, inicio) });
}

const ondular = (x: number): number => (x % 14 < 6 ? 0.06 : x % 14 < 8 ? 0.18 : -0.08);

function desenharPortas(x: number, y: number, largura: number): number {
  if (Math.abs(x - largura / 2) < 1.5) return -0.24;
  const varao = [0.2, 0.38, 0.62, 0.8].some(posicao => Math.abs(x - largura * posicao) < 1.5);
  const trava = varao || (y > 64 && y < 69 && x > largura * 0.2 && x < largura * 0.8);
  return trava ? 0.26 : 0;
}
