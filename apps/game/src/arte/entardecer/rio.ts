import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa } from '../tela-colorida';
import type { Cor, TelaColorida } from '../tela-colorida';
import { CALCADA, MUNDO, SOL } from './composicao';

const AGUA = criarRampa('#2f3452', '#4b4d70', '#79688a', '#b48388', '#e6ad84', '#ffdc9a', '#fff7d6');
const MARGEM = 346;

export function pintarRio(tela: TelaColorida): void {
  tela.preencher(escolherCorDaAgua, { x: 0, y: MARGEM, largura: MUNDO.largura, altura: CALCADA - MARGEM });
}

function escolherCorDaAgua(x: number, y: number): Cor {
  const profundidade = y - MARGEM;
  const onda = ruidoEmCamadas(x / (16 + profundidade), y / 1.7, 3) - 0.5;
  const reflexo = Math.exp(-Math.abs(x - SOL.x) / (26 + profundidade * 1.8));
  const sombraDaMargem = Math.max(0, 0.22 - profundidade * 0.04);
  return escolherNaRampa(AGUA, 0.3 + onda * 0.55 + reflexo * 0.5 - sombraDaMargem, x, y);
}
