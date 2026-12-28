import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa, lerCor, TelaColorida } from '../tela-colorida';
import type { Cor } from '../tela-colorida';
import { brilhoDoSol, distanciaDoSol, HORIZONTE, MUNDO, SOL } from './composicao';

const CEU = criarRampa('#2b3f70', '#35538a', '#4a6d9f', '#6d86ac', '#9a96b0', '#c9a0a2', '#e9ab8c', '#f8bf7d', '#fdd486', '#ffe9a9', '#fff7d6');
const NUVEM = criarRampa('#6f6390', '#94789a', '#bf8c9a', '#e5a590', '#fac48b', '#ffe2a6', '#fff6d4');
const DISCO = lerCor('#fffbe6');
export const ALTURA_DAS_NUVENS = 250;

export function pintarCeu(): TelaColorida {
  const tela = new TelaColorida(MUNDO.largura, MUNDO.altura);
  tela.preencher((x, y) => {
    if (distanciaDoSol(x, y) < SOL.raio) return DISCO;
    const altura = Math.max(0, y - 40) / (HORIZONTE - 40);
    return escolherNaRampa(CEU, altura ** 1.25 * 0.74 + brilhoDoSol(x, y, 62) * 0.62, x, y);
  });
  return tela;
}

export function pintarNuvens(semente: number, limiar: number): TelaColorida {
  const tela = new TelaColorida(MUNDO.largura, ALTURA_DAS_NUVENS);
  const densidade = (x: number, y: number): number => {
    const borda = Math.min(1, y / 50, (ALTURA_DAS_NUVENS - y) / 40);
    return ruidoEmCamadas(x / 90, y / 27 + semente, 5, 8) - limiar - (1 - borda) * 0.3;
  };
  tela.preencher((x, y): Cor | undefined => {
    const espessura = densidade(x, y);
    if (espessura <= 0) return undefined;
    const contraLuz = espessura - densidade(x + 3, y + 5);
    return escolherNaRampa(NUVEM, 0.22 + (y / ALTURA_DAS_NUVENS) * 0.42 + contraLuz * 5 - espessura * 0.9, x, y);
  });
  return tela;
}
