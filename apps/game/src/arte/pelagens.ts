import type { CorDoPelo, VisualDoAnimal } from '../conteudo/esquemas';
import { escreverCor, lerCor, misturarCores } from './tela-colorida';
import type { TonsDaForma } from './tela-indexada';

export const TOM = {
  TRACO: 1, ESCURO: 2, BASE: 3, CLARO: 4, CREME: 5, CREME_SOMBRA: 6, PUPILA: 7, BRANCO: 8, LINGUA: 9, LONGE: 10, LONGE_SOMBRA: 11, FOCINHO: 12,
  OLHO: 13, MANCHA: 14, MANCHA_SOMBRA: 15, ROUPA: 16, ROUPA_SOMBRA: 17, FIO: 18, ORELHA: 19
} as const;

export const PELO: TonsDaForma = { sombra: TOM.ESCURO, base: TOM.BASE, luz: TOM.CLARO };
export const PELO_LISO: TonsDaForma = { sombra: TOM.ESCURO, base: TOM.BASE, luz: TOM.BASE };
export const PELO_ESCURO: TonsDaForma = { sombra: TOM.ESCURO, base: TOM.ESCURO, luz: TOM.BASE };
export const PELO_LONGE: TonsDaForma = { sombra: TOM.LONGE_SOMBRA, base: TOM.LONGE, luz: TOM.LONGE };
export const PELO_MANCHADO: TonsDaForma = { sombra: TOM.MANCHA_SOMBRA, base: TOM.MANCHA, luz: TOM.MANCHA };
export const TECIDO: TonsDaForma = { sombra: TOM.ROUPA_SOMBRA, base: TOM.ROUPA, luz: TOM.ROUPA };

interface TonsDoPelo {
  readonly traco: string;
  readonly longeSombra: string;
  readonly longe: string;
  readonly escuro: string;
  readonly base: string;
  readonly claro: string;
}

const tons = (traco: string, longeSombra: string, longe: string, escuro: string, base: string, claro: string): TonsDoPelo => ({ traco, longeSombra, longe, escuro, base, claro });

const PELOS: Readonly<Record<CorDoPelo, TonsDoPelo>> = {
  caramelo: tons('#3b2116', '#74421f', '#93562a', '#a5622d', '#cf8a45', '#e8b06a'),
  dourado: tons('#46290f', '#8a5a26', '#a87334', '#c08a42', '#e3b062', '#f6d189'),
  ruivo: tons('#35170f', '#67301a', '#803d20', '#934822', '#bd6330', '#dc874b'),
  marrom: tons('#21130f', '#3b241b', '#4a2e22', '#573628', '#77503a', '#977055'),
  preto: tons('#14131a', '#1f1f28', '#2a2a35', '#2a2a35', '#41424f', '#62647a'),
  cinza: tons('#1f1d22', '#45434a', '#57555c', '#65636a', '#8b8889', '#b0aca8'),
  tigre: tons('#251c16', '#54442f', '#68553b', '#78644a', '#a08a68', '#c4ad86'),
  creme: tons('#4a3a2c', '#a48f6f', '#bda684', '#cab592', '#ecdcb9', '#fbf2d9'),
  branco: tons('#4a3f3a', '#94836f', '#b3a28d', '#b9a996', '#e9dfcf', '#fffaf0'),
  laranja: tons('#40200e', '#99562a', '#b56a33', '#c2783a', '#e8a254', '#f8c580')
};

const OLHOS: Readonly<Record<VisualDoAnimal['olhos'], string>> = { castanhos: '#6b3d1f', amarelos: '#e8b93a', verdes: '#9dbb52', azuis: '#79b4e0' };
const ROUPAS: Readonly<Record<NonNullable<VisualDoAnimal['roupa']>, readonly [string, string]>> = {
  'lenço vermelho': ['#e8453f', '#96282f'], 'lenço amarelo': ['#ffd23f', '#c98a1e'], 'lenço rosa': ['#ff8fb4', '#c05080'],
  'lenço azul': ['#58b4f0', '#2f6fb0'], 'lenço roxo': ['#b98af0', '#6f48b0'], 'lenço verde': ['#6fdc7a', '#2f8f4c'],
  'roupinha vermelha': ['#a92f3c', '#741e2c'], 'roupinha cinza': ['#9b9cab', '#6d6e80']
};
const DENTRO_DA_ORELHA = { escuro: '#8a5a55', rosado: '#e0a3a0' };
const SEM_ROUPA = ['#ffffff', '#cccccc'] as const;
const PUPILA = '#1a0f10';
const LINGUA = '#e8788a';
const NARIZ = { escuro: '#2a1713', rosado: '#c9797c' };

const paletasMontadas = new Map<string, readonly string[]>();

export function montarPelagem(visual: VisualDoAnimal): readonly string[] {
  const chave = [visual.pelo, visual.marca, visual.mancha, visual.olhos, visual.roupa, visual.nariz].join();
  const paleta = paletasMontadas.get(chave) ?? criarPaleta(visual);
  paletasMontadas.set(chave, paleta);
  return paleta;
}

const misturarFio = (base: string, escuro: string): string => escreverCor(misturarCores(lerCor(base), lerCor(escuro), 0.7));

function criarPaleta({ pelo, marca, mancha, olhos, roupa, nariz }: VisualDoAnimal): readonly string[] {
  const { traco, longeSombra, longe, escuro, base, claro } = PELOS[pelo];
  const daMarca = PELOS[marca];
  const daMancha = PELOS[mancha];
  const [tecido, dobra] = roupa ? ROUPAS[roupa] : SEM_ROUPA;
  return ['', traco, escuro, base, claro, daMarca.claro, daMarca.base, PUPILA, '#ffffff', LINGUA, longe, longeSombra, NARIZ[nariz], OLHOS[olhos], daMancha.base, daMancha.escuro, tecido, dobra, misturarFio(base, escuro), DENTRO_DA_ORELHA[nariz]];
}
