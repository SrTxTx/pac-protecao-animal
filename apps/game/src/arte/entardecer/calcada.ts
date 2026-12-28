import { ruido } from '../pincel';
import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa } from '../tela-colorida';
import type { Cor, TelaColorida } from '../tela-colorida';
import { CALCADA, HORIZONTE, MUNDO, MURO, SOL } from './composicao';
import { IPE } from './folhagem';

const PEDRA = criarRampa('#2b2738', '#3d3548', '#574a55', '#786360', '#a1816b', '#cda77b', '#f4d196', '#fff3c8');
const ALCANCE_DAS_FILEIRAS = 3400;
const LARGURA_DAS_PEDRAS = 8;
const PETALAS_NO_CHAO = 520;

export function pintarCalcada(tela: TelaColorida): void {
  tela.preencher(escolherCorDaPedra, { x: 0, y: CALCADA, largura: MUNDO.largura, altura: MUNDO.altura - CALCADA });
  espalharPetalas(tela);
}

function escolherCorDaPedra(x: number, y: number): Cor {
  const profundidade = y - HORIZONTE;
  const fileiraExata = ALCANCE_DAS_FILEIRAS / profundidade;
  const fileira = Math.floor(fileiraExata);
  const colunaExata = ((x - SOL.x) * LARGURA_DAS_PEDRAS) / profundidade + (fileira % 2) * 0.5 + ruido(fileira, 1) * 0.3;
  const coluna = Math.floor(colunaExata);
  const naPedra = { x: colunaExata - coluna, y: fileiraExata - fileira };
  const reflexo = medirReflexo(x, y);
  const claridade = 0.2 + reflexo * 0.5 - medirSombraDoMuro(x, y) + (ruidoEmCamadas(x / 40, y / 14, 3) - 0.5) * 0.16;
  if (naPedra.x < 0.07 || naPedra.y < 0.12) return escolherNaRampa(PEDRA, claridade - 0.2, x, y, 0.8);
  const brilhoNaBorda = naPedra.y > 0.72 ? 0.1 + reflexo * 0.3 : 0;
  return escolherNaRampa(PEDRA, claridade + brilhoNaBorda + (ruido(coluna, fileira) - 0.5) * 0.24, x, y);
}

function medirReflexo(x: number, y: number): number {
  const abertura = 46 + (y - CALCADA) * 0.75;
  const afastamento = 1 - ((y - CALCADA) / (MUNDO.altura - CALCADA)) * 0.45;
  return Math.exp(-(((x - SOL.x) / abertura) ** 2)) * afastamento + 0.24;
}

function medirSombraDoMuro(x: number, y: number): number {
  const avanco = y - CALCADA;
  const limite = MURO.fim - avanco * 0.95;
  if (x > limite) return 0;
  const fim = 30 + ruidoEmCamadas(x / 14, 3, 2) * 12;
  return avanco < fim ? 0.17 : Math.max(0, 0.17 - (avanco - fim) * 0.03);
}

function espalharPetalas(tela: TelaColorida): void {
  for (let petala = 0; petala < PETALAS_NO_CHAO; petala++) {
    const y = CALCADA + 1 + ruido(petala, 21) ** 1.4 * (MUNDO.altura - CALCADA - 2);
    const x = 150 + (ruido(petala, 22) + ruido(petala, 23) - 1) * 210;
    const cor = escolherNaRampa(IPE, 0.4 + ruido(petala, 24) * 0.45, petala, 0);
    tela.pintar(x, y, cor);
    tela.pintar(x + 1, y, cor);
    if (y > 420) tela.pintar(x, y + 1, cor);
  }
}
