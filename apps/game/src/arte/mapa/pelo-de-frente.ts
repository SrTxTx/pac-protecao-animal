import type { MarcaDoPelo, VisualDoAnimal } from '../../conteudo/esquemas';
import type { Ponto } from '../../dominio/deslocamento';
import type { VistaDesenhada } from '../../dominio/vistas-do-animal';
import type { AnimalVisivel, Fisico } from '../animal-fisico';
import { somar } from '../animal-poses';
import { PELO, TOM } from '../pelagens';
import { capsula, circulo } from '../tela-indexada';
import type { Capsula, Mascara, TelaIndexada } from '../tela-indexada';
import type { CorpoDeFrente } from './animal-de-frente';

interface Mancha {
  readonly tom: number;
  readonly formas: readonly Capsula[];
}

interface PeloVisto {
  readonly vista: VistaDesenhada;
  readonly visual: VisualDoAnimal;
}

type Marcador<Alvo> = Readonly<Partial<Record<MarcaDoPelo, (alvo: Alvo) => Mancha>>>;

const OLHO = { Cão: { largura: 3.6, altura: 4.6, tom: TOM.PUPILA }, Gato: { largura: 4.6, altura: 4.4, tom: TOM.OLHO } };
const ALTURAS_DAS_LISTRAS = [-8, -2, 4];

const marcarListras = (centro: Ponto, largura: number): Mancha => ({
  tom: TOM.MANCHA, formas: ALTURAS_DAS_LISTRAS.flatMap(y => [-1, 1].map(lado => capsula(somar(centro, lado * largura, y - 2), 1.1, somar(centro, lado * largura * 0.35, y), 0.8)))
});

const NO_PEITO: Marcador<CorpoDeFrente> = {
  tigrado: ({ peito }) => marcarListras(peito, 11),
  peito: ({ peito }) => ({ tom: TOM.CREME, formas: [capsula(somar(peito, 0, -7), 4.4, somar(peito, 0, 6), 6)] })
};
const NAS_COSTAS: Marcador<CorpoDeFrente> = {
  manto: ({ peito, quadril }) => ({ tom: TOM.MANCHA, formas: [capsula(peito, 12, somar(quadril, 0, -2), 9)] }),
  manchas: ({ quadril }) => ({ tom: TOM.MANCHA, formas: [circulo(somar(quadril, -6, -4), 6.5), circulo(somar(quadril, 7, 3), 4)] }),
  tigrado: ({ quadril }) => marcarListras(quadril, 11)
};
const NO_ROSTO: Marcador<Ponto> = {
  tigrado: cabeca => ({ tom: TOM.MANCHA, formas: [-3.6, 0, 3.6].map(x => capsula(somar(cabeca, x, -10), 0.9, somar(cabeca, x, -5.5), 0.6)) }),
  manchas: cabeca => ({ tom: TOM.MANCHA, formas: [circulo(somar(cabeca, 6, -5), 5.5)] }),
  olhoManchado: cabeca => ({ tom: TOM.MANCHA, formas: [capsula(somar(cabeca, -6, -6), 5, somar(cabeca, -6, 0), 4.6)] }),
  listraNaTesta: cabeca => ({ tom: TOM.CREME, formas: [capsula(somar(cabeca, 0, -11), 1.8, somar(cabeca, 0, 2), 2.4)] })
};
const NA_NUCA: Marcador<Ponto> = { manto: cabeca => ({ tom: TOM.MANCHA, formas: [circulo(somar(cabeca, 0, 4), 8)] }), tigrado: cabeca => marcarListras(somar(cabeca, 0, 2), 7) };
const TOM_DO_FOCINHO: Readonly<Partial<Record<MarcaDoPelo, number>>> = { focinho: TOM.CREME, listraNaTesta: TOM.CREME, mascara: TOM.MANCHA, pontas: TOM.MANCHA };

function aplicar<Alvo>(marcador: Marcador<Alvo>, { tela, mascara, visual }: { readonly tela: TelaIndexada; readonly mascara: Mascara; readonly visual: VisualDoAnimal }, alvo: Alvo): void {
  visual.marcas.forEach(marca => {
    const mancha = marcador[marca]?.(alvo);
    if (mancha) tela.manchar(mascara, mancha.formas, mancha.tom);
  });
}

export function marcarCorpo(tela: TelaIndexada, mascara: Mascara, corpo: CorpoDeFrente, { vista, visual }: PeloVisto): void {
  aplicar(vista === 'frente' ? NO_PEITO : NAS_COSTAS, { tela, mascara, visual }, corpo);
  if (visual.roupa) vestirDeFrente(tela, mascara, corpo, visual.roupa);
}

export function marcarCabeca(tela: TelaIndexada, mascara: Mascara, cabeca: Ponto, { vista, visual }: PeloVisto): void {
  aplicar(vista === 'frente' ? NO_ROSTO : NA_NUCA, { tela, mascara, visual }, cabeca);
}

function vestirDeFrente(tela: TelaIndexada, mascara: Mascara, { peito }: CorpoDeFrente, roupa: string): void {
  if (!roupa.startsWith('lenço')) return tela.manchar(mascara, [circulo(peito, 15)], TOM.ROUPA);
  tela.manchar(mascara, [capsula(somar(peito, -11, -9), 3, somar(peito, 11, -9), 3), capsula(somar(peito, 0, -7), 6, somar(peito, 0, 1), 1.6)], TOM.ROUPA);
  tela.manchar(mascara, [capsula(somar(peito, -9, -6), 0.8, somar(peito, 9, -6), 0.8)], TOM.ROUPA_SOMBRA);
}

export function pintarRostoDeFrente(tela: TelaIndexada, cabeca: Ponto, { especie, visual }: AnimalVisivel, { raioDoFocinho }: Fisico): void {
  const gato = especie === 'Gato';
  const focinho = somar(cabeca, 0, gato ? 5 : 6.4);
  const mascara = tela.pintar([capsula(somar(focinho, -1.4, 0), raioDoFocinho * 0.7, somar(focinho, 1.4, 0), raioDoFocinho * 0.7)], PELO);
  visual.marcas.forEach(marca => {
    const tom = TOM_DO_FOCINHO[marca];
    if (tom) tela.manchar(mascara, [circulo(focinho, raioDoFocinho * 1.2)], tom);
  });
  pintarOlhos(tela, cabeca, gato, visual.umOlho === true);
  tela.bloco(focinho.x - 2.4, focinho.y - (gato ? 2 : 3), gato ? 3.2 : 4.8, gato ? 2 : 3, TOM.FOCINHO);
  tela.bloco(focinho.x - 1, focinho.y + 1.4, 2, 1, TOM.TRACO);
}

function pintarOlhos(tela: TelaIndexada, { x, y }: Ponto, gato: boolean, umOlho: boolean): void {
  const { largura, altura, tom } = OLHO[gato ? 'Gato' : 'Cão'];
  [-1, 1].forEach(lado => {
    const inicio = x + lado * 5.4 - largura / 2;
    if (umOlho && lado > 0) return tela.bloco(inicio, y - 1, largura, 1, TOM.TRACO);
    tela.bloco(inicio, y - 4, largura, altura, tom);
    if (gato) tela.bloco(inicio + largura * (lado < 0 ? 0.5 : 0), y - 4, largura * 0.5, altura, TOM.PUPILA);
  });
}
