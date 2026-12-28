import { ruido } from '../pincel';
import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa } from '../tela-colorida';
import type { Cor, TelaColorida } from '../tela-colorida';
import { MURO } from './composicao';

const MADEIRA = criarRampa('#2f2430', '#4b3639', '#6f4f45', '#987058', '#c79a72', '#eec796', '#fff0c4');
const TABUA = { largura: 13, topo: 312, ponta: 6 };
const TRAVESSAS = [324, 357];
const ALTURA_DA_TRAVESSA = 7;
const POSTE = { inicio: 278, topo: 302 };

export function pintarCercaDeTabuas(tela: TelaColorida): void {
  const regiao = { x: 0, y: POSTE.topo, largura: MURO.fim, altura: MURO.base - POSTE.topo };
  tela.preencher((x, y) => (x >= POSTE.inicio ? escolherCorDoPoste(x, y) : escolherCorDaCerca(x, y)), regiao);
}

function medirClaridade(x: number, y: number): number {
  const altura = (y - TABUA.topo) / (MURO.base - TABUA.topo);
  return 0.42 - altura * 0.16 + Math.exp(-(MURO.fim - x) / 60) * 0.3 + (ruidoEmCamadas(x / 3, y / 16, 3) - 0.5) * 0.26;
}

function escolherCorDaCerca(x: number, y: number): Cor | undefined {
  const tabua = Math.floor(x / TABUA.largura);
  const naTabua = x % TABUA.largura;
  const travessa = TRAVESSAS.some(topo => y >= topo && y < topo + ALTURA_DA_TRAVESSA);
  const topo = TABUA.topo + ruido(tabua, 61) * 5 + Math.abs(naTabua - TABUA.largura / 2) * (TABUA.ponta / TABUA.largura) * 2;
  if (naTabua >= TABUA.largura - 2) return travessa ? escolherNaRampa(MADEIRA, medirClaridade(x, y) - 0.24, x, y) : undefined;
  if (y < topo) return undefined;
  const borda = naTabua === TABUA.largura - 3 ? 0.24 : naTabua === 0 ? -0.18 : 0;
  const prego = travessa && naTabua === 5 && (y - 3) % 33 === 324 % 33 ? -0.4 : 0;
  return escolherNaRampa(MADEIRA, medirClaridade(x, y) + borda + prego + (y - topo < 2 ? 0.22 : 0) + (ruido(tabua, 62) - 0.5) * 0.16, x, y);
}

function escolherCorDoPoste(x: number, y: number): Cor {
  const luz = x > MURO.fim - 4 ? 0.34 : x === POSTE.inicio ? -0.24 : 0;
  return escolherNaRampa(MADEIRA, medirClaridade(x, y) + luz + (y < POSTE.topo + 3 ? 0.25 : 0), x, y);
}
