import { escreverCor, lerCor, misturarCores } from './tela-colorida';
import type { TonsDaForma } from './tela-indexada';

export type EstiloDeCabelo = 'bone' | 'coque' | 'crespo';

export type FeicaoDaPessoa = 'barba' | 'oculos' | 'sardas';

export interface AparenciaDaPessoa {
  readonly cabelo: EstiloDeCabelo;
  readonly feicao?: FeicaoDaPessoa;
  readonly semUniforme?: boolean;
  readonly cores: Readonly<Record<Material, string>>;
}

export const MATERIAIS = ['pele', 'cabelo', 'camisa', 'colete', 'calca', 'bota', 'mochila', 'bone'] as const;
export type Material = (typeof MATERIAIS)[number];

export const DETALHE = { TRACO: 1, EMENDA: 2, BRANCO: 3, REFLETIVO: 4, ROSADO: 5 } as const;
const PRIMEIRO_MATERIAL = 6;
const CORES_DOS_DETALHES = ['', '#2a1a22', '#4a2c33', '#fff8ea', '#fff2b8', '#d98270'];
const RUBOR = lerCor('#d2493f');
const SOMBRA = lerCor('#2a1840');
const LUZ = lerCor('#ffe3a8');

export const APARENCIAS_DAS_PESSOAS = {
  voluntario: { cabelo: 'bone', cores: { pele: '#d99a72', cabelo: '#4a2a1e', camisa: '#f1e3c6', colete: '#e8702e', calca: '#3f5f8c', bota: '#6b4027', mochila: '#35725f', bone: '#2f8f7a' } },
  equipe: { cabelo: 'crespo', cores: { pele: '#8f5a3c', cabelo: '#2a1c22', camisa: '#3f8a72', colete: '#2f6b5c', calca: '#4a4560', bota: '#3b2a2a', mochila: '#b5533c', bone: '#2f6b5c' } },
  colega: { cabelo: 'coque', feicao: 'sardas', cores: { pele: '#efbd98', cabelo: '#9c4f2a', camisa: '#3f8a72', colete: '#2f6b5c', calca: '#3d5a80', bota: '#3b2a2a', mochila: '#d9a441', bone: '#2f6b5c' } },
  tratadora: { cabelo: 'crespo', feicao: 'oculos', cores: { pele: '#c98a62', cabelo: '#5a2f22', camisa: '#f6d98c', colete: '#a8443f', calca: '#3d5a80', bota: '#3b2a2a', mochila: '#d9a441', bone: '#2f6b5c' } },
  familia0: { cabelo: 'coque', semUniforme: true, cores: { pele: '#efbd98', cabelo: '#6b3a24', camisa: '#f6b6a8', colete: '#c9577a', calca: '#4a5f8c', bota: '#5a3a2a', mochila: '#e0b04a', bone: '#2f6b5c' } },
  familia1: { cabelo: 'crespo', semUniforme: true, cores: { pele: '#7a4a30', cabelo: '#1f161c', camisa: '#f1e3c6', colete: '#d99a2f', calca: '#3d4a5a', bota: '#3b2a2a', mochila: '#58806a', bone: '#2f6b5c' } },
  familia2: { cabelo: 'bone', feicao: 'barba', semUniforme: true, cores: { pele: '#d99a72', cabelo: '#8a8078', camisa: '#dfe6ea', colete: '#5a7fb0', calca: '#6b5a4a', bota: '#3b2a2a', mochila: '#8a4a3a', bone: '#a8443f' } },
  trabalhador: { cabelo: 'bone', feicao: 'barba', cores: { pele: '#8f5a3c', cabelo: '#2a1c22', camisa: '#6f93b5', colete: '#35507c', calca: '#3a4560', bota: '#3b2a2a', mochila: '#6b5a4a', bone: '#f0b83a' } },
  coordenadora: { cabelo: 'coque', feicao: 'oculos', cores: { pele: '#a86f4a', cabelo: '#3a2320', camisa: '#f1e3c6', colete: '#3f8a72', calca: '#4a4560', bota: '#3b2a2a', mochila: '#b5533c', bone: '#2f6b5c' } }
} as const satisfies Record<string, AparenciaDaPessoa>;

export function tonsDe(material: Material): TonsDaForma {
  const inicio = PRIMEIRO_MATERIAL + MATERIAIS.indexOf(material) * 3;
  return { sombra: inicio, base: inicio + 1, luz: inicio + 2 };
}

export const semBrilho = ({ sombra, base }: TonsDaForma): TonsDaForma => ({ sombra, base, luz: base });

export function montarPaleta({ cores, semUniforme }: AparenciaDaPessoa): readonly string[] {
  const corada = escreverCor(misturarCores(lerCor(cores.pele), RUBOR, 0.34));
  const detalhes = Object.assign([...CORES_DOS_DETALHES], { [DETALHE.ROSADO]: corada }, semUniforme ? { [DETALHE.REFLETIVO]: cores.colete } : {});
  return [...detalhes, ...MATERIAIS.flatMap(material => {
    const base = lerCor(cores[material]);
    return [misturarCores(base, SOMBRA, 0.36), base, misturarCores(base, LUZ, 0.3)].map(escreverCor);
  })];
}
