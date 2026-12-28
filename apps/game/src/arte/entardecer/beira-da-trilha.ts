import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa } from '../tela-colorida';
import type { Cor, TelaColorida } from '../tela-colorida';
import { MURO } from './composicao';
import { MATA, pintarCopa } from './folhagem';
import type { Copa } from './folhagem';

const TORA = criarRampa('#2c202a', '#4a3236', '#70493c', '#a06f48', '#d6a266', '#ffdf9c');
const ARBUSTOS: readonly Copa[] = [{ x: 6, y: 340, raio: 34 }, { x: 54, y: 350, raio: 26 }, { x: 96, y: 344, raio: 30 }, { x: 180, y: 350, raio: 26 }, { x: 222, y: 356, raio: 21 }, { x: 258, y: 361, raio: 17 }];
const CORRIMAOS = [336, 356];
const ESPESSURA = 6;
const POSTE = { intervalo: 47, largura: 9, topo: 326 };

export function pintarBeiraDaTrilha(tela: TelaColorida): void {
  ARBUSTOS.forEach((arbusto, indice) => pintarCopa(tela, arbusto, MATA, indice + 90));
  tela.preencher(escolherCorDaCerca, { x: 0, y: POSTE.topo, largura: MURO.fim, altura: MURO.base - POSTE.topo });
}

function escolherCorDaCerca(x: number, y: number): Cor | undefined {
  const naSecao = (MURO.fim - 1 - x) % POSTE.intervalo;
  const claridade = 0.36 + Math.exp(-(MURO.fim - x) / 70) * 0.3 + (ruidoEmCamadas(x / 13, y / 2, 3) - 0.5) * 0.3;
  if (naSecao < POSTE.largura) return escolherNaRampa(TORA, claridade + (naSecao < 3 ? 0.34 : 0) - ((y - POSTE.topo) / 50) * 0.18 + (y < POSTE.topo + 2 ? 0.3 : 0), x, y);
  const corrimao = CORRIMAOS.find(topo => y >= topo && y < topo + ESPESSURA);
  return corrimao === undefined ? undefined : escolherNaRampa(TORA, claridade + (y < corrimao + 2 ? 0.3 : -0.06), x, y);
}
