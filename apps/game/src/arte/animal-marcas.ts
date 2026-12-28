import type { MarcaDoPelo, VisualDoAnimal } from '../conteudo/esquemas';
import type { Ponto } from '../dominio/deslocamento';
import type { CorpoDoAnimal, Fisico } from './animal-fisico';
import { girar, somar } from './animal-poses';
import type { Pose } from './animal-poses';
import { TOM } from './pelagens';
import { capsula, circulo } from './tela-indexada';
import type { Capsula, Mascara, TelaIndexada } from './tela-indexada';

type Rabo = readonly [Ponto, Ponto, Ponto];
type Marcador = (corpo: Pose, fisico: Fisico) => { readonly formas: readonly Capsula[]; readonly tom: number };

const PATA = { inicio: 83, sola: 89 };
const CURATIVO = { inicio: 70, fim: 85, voltas: [74, 79] };
const LISTRAS_DA_PERNA = [72, 78];
const PASSOS_DO_TIGRADO = [-0.2, 0.12, 0.44, 0.76, 1.08];
const ESPESSURA_DA_LISTRA = 1.2;

const entre = (a: Ponto, b: Ponto, avanco: number): Ponto => ({ x: a.x + (b.x - a.x) * avanco, y: a.y + (b.y - a.y) * avanco });

function naCabeca({ cabeca, inclinacao }: Pose, x: number, y: number): Ponto {
  const giro = girar({ x, y }, inclinacao);
  return somar(cabeca, giro.x, giro.y);
}

function aoLongoDoPescoco({ peito, cabeca }: Pose, avanco: number, frente: number): Ponto {
  const distancia = Math.hypot(cabeca.x - peito.x, cabeca.y - peito.y) || 1;
  const direcao = { x: (cabeca.x - peito.x) / distancia, y: (cabeca.y - peito.y) / distancia };
  return somar(peito, direcao.x * avanco - direcao.y * frente, direcao.y * avanco + direcao.x * frente);
}

const MARCADORES: Readonly<Partial<Record<MarcaDoPelo, Marcador>>> = {
  barriga: corpo => ({ tom: TOM.CREME, formas: [capsula(somar(corpo.quadril, 4, 11), 4, somar(corpo.peito, 0, 12), 6)] }),
  manto: corpo => ({ tom: TOM.MANCHA, formas: [capsula(somar(corpo.quadril, -6, -5), 9, somar(corpo.dorso, 0, -5), 9), capsula(somar(corpo.dorso, 0, -5), 9, somar(corpo.peito, -5, -6), 9), capsula(somar(corpo.peito, -5, -8), 7, naCabeca(corpo, -7, -1), 6)] }),
  manchas: corpo => ({ tom: TOM.MANCHA, formas: [circulo(somar(corpo.quadril, -3, -5), 9), capsula(somar(corpo.dorso, 4, -8), 6, somar(corpo.dorso, 9, -7), 6), circulo(naCabeca(corpo, -3, -7), 7)] }),
  tigrado: marcarListras,
  peito: corpo => ({ tom: TOM.CREME, formas: [capsula(aoLongoDoPescoco(corpo, 10, 3.6), 4, aoLongoDoPescoco(corpo, 1.5, 10), 6)] }),
  focinho: (corpo, { focinho }) => ({ tom: TOM.CREME, formas: [capsula(naCabeca(corpo, focinho.x * 0.57, 6), 4, naCabeca(corpo, focinho.x + 1, focinho.y + 1), 4)] }),
  olhoManchado: corpo => ({ tom: TOM.MANCHA, formas: [capsula(naCabeca(corpo, 3, -3), 5, naCabeca(corpo, -5, -5), 6)] }),
  mascara: (corpo, { focinho }) => ({ tom: TOM.MANCHA, formas: [capsula(naCabeca(corpo, focinho.x * 0.7, 3), 5, naCabeca(corpo, focinho.x + 2, focinho.y), 5)] }),
  pontas: (corpo, { focinho }) => ({ tom: TOM.MANCHA, formas: [capsula(naCabeca(corpo, 5, 0), 6.4, naCabeca(corpo, focinho.x + 1, focinho.y), 5)] }),
  listraNaTesta: (corpo, { cabeca, focinho }) => ({ tom: TOM.CREME, formas: [capsula(naCabeca(corpo, 5, -cabeca), 2.2, naCabeca(corpo, focinho.x * 0.75, -1), 2.6), circulo(naCabeca(corpo, focinho.x, focinho.y), 5)] })
};
const ORDEM = ['barriga', 'manto', 'manchas', 'tigrado', 'peito', 'olhoManchado', 'focinho', 'mascara', 'pontas', 'listraNaTesta'] as const satisfies readonly MarcaDoPelo[];

function marcarListras(corpo: Pose): ReturnType<Marcador> {
  const { quadril, peito } = corpo;
  const costelas = PASSOS_DO_TIGRADO.map(avanco => {
    const meio = entre(quadril, peito, avanco);
    return capsula(somar(meio, 1, -15), ESPESSURA_DA_LISTRA, somar(meio, -2, 2), ESPESSURA_DA_LISTRA * 0.6);
  });
  const testa = [-5, -1, 3].map(x => capsula(naCabeca(corpo, x, -11), 0.9, naCabeca(corpo, x + 1, -5), 0.6));
  const bochecha = [1, 5].map(y => capsula(naCabeca(corpo, -9, y), 0.8, naCabeca(corpo, -2, y + 1), 0.6));
  return { tom: TOM.MANCHA, formas: [...costelas, ...testa, ...bochecha] };
}

export function marcarTronco(tela: TelaIndexada, tronco: Mascara, corpo: Pose, { visual, fisico }: CorpoDoAnimal & { readonly fisico: Fisico }): void {
  ORDEM.filter(marca => visual.marcas.includes(marca)).forEach(marca => {
    const marcacao = MARCADORES[marca]?.(corpo, fisico);
    if (marcacao) tela.manchar(tronco, marcacao.formas, marcacao.tom);
  });
}

export function marcarPernas(tela: TelaIndexada, perna: Mascara, { marcas }: VisualDoAnimal): void {
  if (marcas.includes('tigrado')) LISTRAS_DA_PERNA.forEach(linha => tela.recolorirFaixa(perna, linha, linha + 2, TOM.MANCHA));
  const escuras = marcas.includes('pontas');
  if (!escuras && !marcas.includes('patas')) return;
  tela.recolorirFaixa(perna, escuras ? PATA.inicio - 9 : PATA.inicio, PATA.sola, escuras ? TOM.MANCHA : TOM.CREME);
  tela.recolorirFaixa(perna, PATA.sola, TOM_ATE_O_FIM, escuras ? TOM.MANCHA_SOMBRA : TOM.CREME_SOMBRA);
}

export function enfaixarPata(tela: TelaIndexada, perna: Mascara): void {
  tela.recolorirFaixa(perna, CURATIVO.inicio, CURATIVO.fim, TOM.BRANCO);
  CURATIVO.voltas.forEach(linha => tela.recolorirFaixa(perna, linha, linha + 1.5, TOM.CREME_SOMBRA));
}

const TOM_ATE_O_FIM = 100;

export function marcarRabo(tela: TelaIndexada, rabo: Mascara, [raiz, meio, ponta]: Rabo, { marcas }: VisualDoAnimal): void {
  if (marcas.includes('tigrado')) [entre(raiz, meio, 0.5), meio, entre(meio, ponta, 0.5), ponta].forEach(anel => tela.manchar(rabo, [capsula(somar(anel, -5, 0), 1, somar(anel, 5, 0), 1)], TOM.MANCHA));
  if (marcas.includes('pontas') || marcas.includes('manto')) tela.manchar(rabo, [capsula(entre(raiz, meio, 0.4), 6, ponta, 6)], TOM.MANCHA);
  if (marcas.includes('pontaDoRabo')) tela.manchar(rabo, [circulo(ponta, 5)], TOM.CREME);
}

export function vestir(tela: TelaIndexada, tronco: Mascara, corpo: Pose, roupa: VisualDoAnimal['roupa']): void {
  if (!roupa) return;
  if (roupa.startsWith('lenço')) return amarrarLenco(tela, tronco, corpo);
  const { dorso, peito } = corpo;
  tela.manchar(tronco, [capsula(somar(dorso, -6, 0), 14, somar(peito, 1, 1), 14)], TOM.ROUPA);
  tela.manchar(tronco, [capsula(somar(dorso, -6, 13), 4, somar(peito, 2, 13), 4), capsula(somar(dorso, -19, -14), 1, somar(dorso, -19, 14), 1)], TOM.ROUPA_SOMBRA);
}

function amarrarLenco(tela: TelaIndexada, tronco: Mascara, corpo: Pose): void {
  tela.manchar(tronco, [capsula(aoLongoDoPescoco(corpo, 12, -12), 2.6, aoLongoDoPescoco(corpo, 11, 12), 3), circulo(aoLongoDoPescoco(corpo, 5, 8), 5)], TOM.ROUPA);
  tela.manchar(tronco, [capsula(aoLongoDoPescoco(corpo, 9, -12), 0.8, aoLongoDoPescoco(corpo, 8, 5), 0.8)], TOM.ROUPA_SOMBRA);
}
