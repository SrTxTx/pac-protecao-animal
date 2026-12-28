import type { VisualDoAnimal } from '../conteudo/esquemas';
import type { Ponto } from '../dominio/deslocamento';
import type { CorpoDoAnimal, Fisico } from './animal-fisico';
import { girar, somar } from './animal-poses';
import type { Pose, Trio } from './animal-poses';
import { TOM } from './pelagens';
import { capsula } from './tela-indexada';
import type { Capsula, Mascara, TelaIndexada } from './tela-indexada';

type AnimalComPelo = CorpoDoAnimal & { readonly fisico: Fisico };

interface Mecha {
  readonly raiz: Ponto;
  readonly ponta: Ponto;
}

const GROSSURA = { raiz: 2.2, ponta: 0.4, fio: 0.55 };
const COMPRIMENTO = { curta: 0.55, longa: 0.95 };
const FRANJA = { raio: 3, queda: 4, afastamento: 7 };
const DEDOS = [2.2, 4.4];

const mecha = (x: number, y: number, dx: number, dy: number): Mecha => ({ raiz: { x, y }, ponta: { x: dx, y: dy } });

const NO_PEITO = [mecha(11, -4, 4, 3), mecha(11.5, 1, 4, 4), mecha(9, 6, 3, 5)];
const NA_COXA = [mecha(-8.6, 1, -2.6, 4), mecha(-7.4, 6, -2.6, 5)];
const NA_BARRIGA = [mecha(-6, 8, -2, 5), mecha(0, 8, -2, 5.5), mecha(6, 9, -2, 5)];
const NO_ROSTO: Readonly<Record<CorpoDoAnimal['especie'], readonly Mecha[]>> = {
  Cão: [mecha(-6, 6, -3, 4), mecha(-2, 8, -2, 4)],
  Gato: [mecha(-7, 4, -4, 2.5), mecha(-6, 7, -4, 4), mecha(-2, 8, -1, 3)]
};
const NA_TESTA = [mecha(-2, -8, -2.6, -3.4), mecha(1, -8.6, -0.6, -3.6)];

export function criarTufos(corpo: Pose, { especie, fisico, visual }: AnimalComPelo): Capsula[] {
  const longa = visual.pelagem === 'longa';
  const tamanho = COMPRIMENTO[longa ? 'longa' : 'curta'];
  const presas = (centro: Ponto, mechas: readonly Mecha[], volume: number, graus = 0): Capsula[] => mechas.map(({ raiz, ponta }) => {
    const inicio = girar({ x: raiz.x * volume, y: raiz.y * volume }, graus);
    const fio = girar({ x: ponta.x * tamanho, y: ponta.y * tamanho }, graus);
    return capsula(somar(centro, inicio.x, inicio.y), GROSSURA.raiz, somar(centro, inicio.x + fio.x, inicio.y + fio.y), GROSSURA.ponta);
  });
  const naCabeca = [...NO_ROSTO[especie], ...(longa || visual.filhote ? NA_TESTA : [])];
  return [
    ...presas(corpo.peito, NO_PEITO, fisico.peito / 13),
    ...presas(corpo.quadril, NA_COXA, fisico.quadril / 11),
    ...presas(corpo.cabeca, naCabeca, fisico.cabeca / 10, corpo.inclinacao),
    ...(longa ? presas(corpo.dorso, NA_BARRIGA, 1) : [])
  ];
}

export function criarFranjaDoRabo(meio: Ponto, ponta: Ponto): Capsula[] {
  const comprimento = Math.hypot(ponta.x - meio.x, ponta.y - meio.y) || 1;
  const eixo = { x: (ponta.x - meio.x) / comprimento, y: (ponta.y - meio.y) / comprimento };
  return [0.1, 0.45, 0.8].map(avanco => {
    const raiz = { x: meio.x + (ponta.x - meio.x) * avanco, y: meio.y + (ponta.y - meio.y) * avanco };
    return capsula(raiz, FRANJA.raio, somar(raiz, eixo.x * FRANJA.queda + eixo.y * FRANJA.afastamento, eixo.y * FRANJA.queda - eixo.x * FRANJA.afastamento), GROSSURA.ponta);
  });
}

export function riscarPelo(tela: TelaIndexada, tronco: Mascara, { quadril, dorso, peito }: Pose, { fisico }: AnimalComPelo): void {
  const fios = (centro: Ponto, riscos: readonly Mecha[]): Capsula[] => riscos.map(({ raiz, ponta }) => capsula(somar(centro, raiz.x, raiz.y), GROSSURA.fio, somar(centro, raiz.x + ponta.x, raiz.y + ponta.y), GROSSURA.fio));
  const ombro = fisico.peito * 0.45;
  tela.manchar(tronco, [
    ...fios(peito, [mecha(-ombro, -4, -2, 5), mecha(-ombro - 2.4, 1.4, 0, 4), mecha(ombro - 2, 2, 1, 4)]),
    ...fios(quadril, [mecha(7, -3, 1.6, 4), mecha(9, 1.6, 0, 4)]),
    ...fios(dorso, [mecha(3, 3, -3, 1.4), mecha(7, 5, -3, 1)])
  ], TOM.FIO);
}

export function riscarDedos(tela: TelaIndexada, perna: Mascara, [, , pata]: Trio, recuo = 0): void {
  tela.manchar(perna, DEDOS.map(x => capsula(somar(pata, x + recuo, 1.6), 0.4, somar(pata, x + recuo, 3.4), 0.4)), TOM.TRACO);
}

export const temPeloEscuroNaOrelha = ({ marcas }: VisualDoAnimal): boolean => marcas.some(marca => marca === 'pontas' || marca === 'manto' || marca === 'olhoManchado');
