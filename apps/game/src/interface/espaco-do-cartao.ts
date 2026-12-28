import { CHAO, MUNDO } from '../arte/entardecer/composicao';
import type { Medidas } from './escala';

export interface EspacoDaCena {
  readonly livre: Medidas;
  readonly topo: number;
  readonly pes: number;
  readonly escala: number;
  readonly densidade: number;
}

export const CARTAO_NA_TELA: Medidas = { largura: 140, altura: 98 };
const FOLGA_ABAIXO_DOS_PES = 20;
const MARGEM = 6;
const ALTURA_DO_ANIMAL = 66;
const ALTURA_DA_PESSOA = 168;
const DO_CENTRO_ATE_A_PESSOA = 70;

export function rolarAteOsPes(alturaDaVista: number, baseLivre: number): number {
  const maxima = Math.max(0, MUNDO.altura - alturaDaVista);
  return Math.max(0, Math.min(maxima, CHAO.pessoas + FOLGA_ABAIXO_DOS_PES - baseLivre));
}

export const localizarPes = (alturaDaVista: number, baseLivre: number): number => CHAO.pessoas - rolarAteOsPes(alturaDaVista, baseLivre);

export function medirCartao(espaco: EspacoDaCena): number {
  const { livre, escala, densidade } = espaco;
  const larguraToda = livre.largura - MARGEM * 2;
  const aoLadoDaPessoa = encaixar(Math.min(larguraToda, livre.largura / 2 + DO_CENTRO_ATE_A_PESSOA * escala), medirAlturaAcimaDe(ALTURA_DO_ANIMAL, espaco));
  const acimaDaPessoa = encaixar(larguraToda, medirAlturaAcimaDe(ALTURA_DA_PESSOA, espaco));
  return Math.max(1, Math.floor(Math.max(aoLadoDaPessoa, acimaDaPessoa) * densidade)) / densidade;
}

const medirAlturaAcimaDe = (altura: number, { pes, topo, escala }: EspacoDaCena): number => (pes - altura) * escala - topo;
const encaixar = (largura: number, altura: number): number => Math.min(largura / CARTAO_NA_TELA.largura, altura / CARTAO_NA_TELA.altura);
