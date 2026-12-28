import { percorrerCiclo } from '../../dominio/ciclo-do-passo';
import type { Ponto } from '../../dominio/deslocamento';
import type { PassoDaVista, VistaDesenhada } from '../../dominio/vistas-do-animal';
import { montarFisico } from '../animal-fisico';
import type { AnimalVisivel, Fisico, Raios } from '../animal-fisico';
import { marcarPernas, marcarRabo } from '../animal-marcas';
import { somar } from '../animal-poses';
import { PELO, PELO_ESCURO, PELO_LISO, PELO_LONGE, PELO_MANCHADO, TOM } from '../pelagens';
import { capsula } from '../tela-indexada';
import type { TelaIndexada, TonsDaForma } from '../tela-indexada';
import { marcarCabeca, marcarCorpo, pintarRostoDeFrente } from './pelo-de-frente';

export interface InstanteDaVista {
  readonly vista: VistaDesenhada;
  readonly passo: PassoDaVista;
  readonly fase: number;
}

export interface CorpoDeFrente {
  readonly cabeca: Ponto;
  readonly peito: Ponto;
  readonly quadril: Ponto;
}

interface PernaDeFrente {
  readonly raiz: Ponto;
  readonly abertura: number;
  readonly sola: number;
  readonly fase: number;
  readonly raios: Raios;
}

const MEIO = 60;
const LADOS = [-1, 1] as const;
const APOIO: Readonly<Record<PassoDaVista, number>> = { parado: 1, andando: 0.55, correndo: 0.4 };
const ERGUER_A_PATA: Readonly<Record<PassoDaVista, number>> = { parado: 0, andando: 8, correndo: 13 };
const PASSADA: Readonly<Record<PassoDaVista, number>> = { parado: 0, andando: 3, correndo: 5 };
const GINGADO: Readonly<Record<PassoDaVista, number>> = { parado: 0, andando: 1.8, correndo: 0.6 };
const SOLA = { perto: 88, longe: 79 };
const ALTURAS: Readonly<Record<VistaDesenhada, { readonly cabeca: number; readonly peito: number; readonly quadril: number }>> = { frente: { cabeca: 45, peito: 63, quadril: 49 }, costas: { cabeca: 34, peito: 49, quadril: 63 } };
const RABO = { centro: 13, ponta: 12, espiandoDeLado: 9, contorno: 1.8 };
const RECORTE: TonsDaForma = { sombra: TOM.ESCURO, base: TOM.ESCURO, luz: TOM.ESCURO };
const PELO_CLARO: TonsDaForma = { sombra: TOM.BASE, base: TOM.CLARO, luz: TOM.CLARO };

const p = (x: number, y: number): Ponto => ({ x, y });

export const BOCA_DA_VISTA: Readonly<Record<VistaDesenhada, Ponto>> = { frente: p(MEIO, 54), costas: p(MEIO, 34) };
export const COLEIRA_DA_VISTA: Ponto = p(MEIO, 52);

export function desenharAnimalDeFrente(tela: TelaIndexada, animal: AnimalVisivel, instante: InstanteDaVista): void {
  const fisico = montarFisico(animal);
  const corpo = moverCorpo(instante, fisico);
  tela.limpar();
  if (instante.vista === 'frente') return desenharVindo(tela, animal, { corpo, fisico, instante });
  desenharIndo(tela, animal, { corpo, fisico, instante });
}

interface PartesDoDesenho {
  readonly corpo: CorpoDeFrente;
  readonly fisico: Fisico;
  readonly instante: InstanteDaVista;
}

function desenharVindo(tela: TelaIndexada, animal: AnimalVisivel, partes: PartesDoDesenho): void {
  const { corpo, fisico } = partes;
  pintarRabo(tela, animal, partes);
  pintarPernas(tela, animal, partes, 'traseira', PELO_LONGE);
  tela.pintar([capsula(corpo.quadril, fisico.quadril, corpo.peito, fisico.peito)], PELO);
  pintarPernas(tela, animal, partes, 'dianteira', PELO_LISO);
  pintarPeito(tela, animal, partes);
  pintarCabeca(tela, animal, partes);
}

function desenharIndo(tela: TelaIndexada, animal: AnimalVisivel, partes: PartesDoDesenho): void {
  const { corpo, fisico } = partes;
  pintarPernas(tela, animal, partes, 'dianteira', PELO_LONGE);
  pintarCabeca(tela, animal, partes);
  pintarPernas(tela, animal, partes, 'traseira', PELO_LISO);
  const garupa = tela.pintar([capsula(corpo.peito, fisico.dorso, corpo.quadril, fisico.quadril + 1.5)], PELO, () => true);
  marcarCorpo(tela, garupa, corpo, { vista: 'costas', visual: animal.visual });
  pintarRabo(tela, animal, partes);
}

function moverCorpo({ vista, passo, fase }: InstanteDaVista, { pescocoCurto }: Fisico): CorpoDeFrente {
  const gingado = Math.sin(fase) * GINGADO[passo];
  const salto = passo === 'correndo' ? Math.max(0, Math.sin(fase)) * 5 : Math.abs(Math.sin(fase)) * (passo === 'andando' ? 1.6 : 0);
  const folego = passo === 'parado' ? Math.sin(fase) * 0.9 : 0;
  const alturas = ALTURAS[vista];
  const alturaDaCabeca = alturas.cabeca + pescocoCurto * 10;
  const mergulho = passo === 'correndo' ? Math.cos(fase) * 2.4 : Math.cos(fase * 2) * GINGADO[passo] * 0.5;
  return {
    cabeca: p(MEIO + gingado * 0.5, alturaDaCabeca - salto - folego + mergulho),
    peito: p(MEIO + gingado * (vista === 'frente' ? 1 : -0.6), alturas.peito - salto - folego * 0.6),
    quadril: p(MEIO + gingado * (vista === 'frente' ? -0.6 : 1), alturas.quadril - salto)
  };
}

function pintarPernas(tela: TelaIndexada, { visual }: AnimalVisivel, { corpo, fisico, instante }: PartesDoDesenho, par: 'dianteira' | 'traseira', tons: TonsDaForma): void {
  const { vista, passo, fase } = instante;
  const dianteira = par === 'dianteira';
  const perto = dianteira === (vista === 'frente');
  const raiz = dianteira ? corpo.peito : corpo.quadril;
  const raios = fisico[par];
  const abertura = (dianteira ? fisico.peito * 0.58 : fisico.quadril * 0.8) + (perto ? 0 : 2.4);
  LADOS.filter(lado => !(visual.tresPatas && dianteira && lado > 0)).forEach(lado => {
    const pintada = pintarPerna(tela, { raiz, abertura: abertura * lado, sola: perto ? SOLA.perto : SOLA.longe, fase: fase + defasar(passo, dianteira, lado), raios }, instante, tons);
    marcarPernas(tela, pintada, visual);
  });
}

function defasar(passo: PassoDaVista, dianteira: boolean, lado: number): number {
  if (passo === 'correndo') return (dianteira ? 0 : Math.PI) + (lado > 0 ? 0.5 : 0);
  return dianteira === lado > 0 ? 0 : Math.PI;
}

function pintarPerna(tela: TelaIndexada, { raiz, abertura, sola, fase, raios }: PernaDeFrente, { vista, passo }: InstanteDaVista, tons: TonsDaForma): Uint8Array {
  const { avanco, elevacao } = passo === 'parado' ? { avanco: 0, elevacao: 0 } : percorrerCiclo(fase, APOIO[passo]);
  const x = MEIO + abertura;
  const y = sola + avanco * PASSADA[passo] * (vista === 'frente' ? 1 : -1) - elevacao * ERGUER_A_PATA[passo];
  const ombro = p(raiz.x + abertura * 0.9, raiz.y + 4);
  const joelho = p(x + Math.sign(abertura) * elevacao, (ombro.y + y) / 2 - elevacao * 1.5);
  const [raioOmbro, raioJoelho, raioPata] = raios;
  return tela.pintar([capsula(ombro, raioOmbro * 0.72, joelho, raioJoelho), capsula(joelho, raioJoelho, p(x, y), raioPata), capsula(p(x - 0.8, y + 1.4), 2.5, p(x + 0.8, y + 1.4), 2.5)], tons, (_, linha) => linha > raiz.y + 8);
}

function pintarPeito(tela: TelaIndexada, { visual }: AnimalVisivel, { corpo, fisico }: PartesDoDesenho): void {
  const { peito, cabeca } = corpo;
  const mascara = tela.pintar([capsula(peito, fisico.peito * 0.96, somar(peito, 0, -4), fisico.peito * 0.9), capsula(somar(peito, 0, -5), fisico.pescoco, cabeca, fisico.nuca)], PELO);
  marcarCorpo(tela, mascara, corpo, { vista: 'frente', visual });
}

function pintarCabeca(tela: TelaIndexada, animal: AnimalVisivel, { corpo, fisico, instante }: PartesDoDesenho): void {
  const { cabeca, peito } = corpo;
  const deCostas = instante.vista === 'costas';
  if (animal.visual.orelhas !== 'caídas') pintarOrelhas(tela, animal, corpo, fisico);
  const pescoco = deCostas ? [capsula(peito, fisico.pescoco, cabeca, fisico.nuca)] : [];
  const mascara = tela.pintar([...pescoco, capsula(somar(cabeca, -1.4, 0), fisico.cabeca, somar(cabeca, 1.4, 0), fisico.cabeca)], PELO, () => !deCostas);
  marcarCabeca(tela, mascara, cabeca, { vista: instante.vista, visual: animal.visual });
  if (!deCostas) pintarRostoDeFrente(tela, cabeca, animal, fisico);
  if (animal.visual.orelhas === 'caídas') pintarOrelhas(tela, animal, corpo, fisico);
}

function pintarOrelhas(tela: TelaIndexada, { especie, visual }: AnimalVisivel, { cabeca }: CorpoDeFrente, fisico: Fisico): void {
  const caidas = visual.orelhas === 'caídas';
  const escuras = visual.marcas.some(marca => marca === 'pontas' || marca === 'manto');
  const altura = especie === 'Gato' ? -16 : -18;
  LADOS.forEach(lado => {
    const raiz = somar(cabeca, lado * (caidas ? 10.6 : 6.8), caidas ? -5 : -5);
    const ponta = somar(cabeca, lado * (caidas ? 14.6 : 10), caidas ? 6 : altura);
    const manchada = escuras || (visual.marcas.includes('olhoManchado') && lado < 0);
    tela.pintar([capsula(raiz, fisico.orelha, ponta, caidas ? 3.2 : 1.2)], manchada ? PELO_MANCHADO : PELO_ESCURO, () => true);
  });
}

function pintarRabo(tela: TelaIndexada, { especie, visual }: AnimalVisivel, { corpo, fisico, instante }: PartesDoDesenho): void {
  const { vista, passo, fase } = instante;
  const deCostas = vista === 'costas';
  const amplitude = especie === 'Gato' ? 0.22 : passo === 'parado' ? 0.75 : 0.42;
  const abano = Math.sin(passo === 'parado' ? fase : fase + 0.6) * amplitude;
  const raiz = somar(corpo.quadril, deCostas ? 0 : RABO.espiandoDeLado * 0.6, deCostas ? -4 : -6);
  const apontar = (de: Ponto, giro: number, distancia: number): Ponto => somar(de, Math.sin(giro) * distancia, -Math.cos(giro) * distancia);
  const inclinado = deCostas ? 0 : 0.7;
  const centro = apontar(raiz, inclinado + abano, RABO.centro);
  const ponta = apontar(centro, inclinado * 0.6 + abano * 1.8, RABO.ponta);
  const [raioDaRaiz, raioDoCentro, raioDaPonta] = fisico.rabo;
  if (deCostas) tela.pintar([capsula(raiz, raioDaRaiz + RABO.contorno, centro, raioDoCentro + RABO.contorno), capsula(centro, raioDoCentro + RABO.contorno, ponta, raioDaPonta + RABO.contorno)], RECORTE);
  const rabo = tela.pintar([capsula(raiz, raioDaRaiz, centro, raioDoCentro), capsula(centro, raioDoCentro, ponta, raioDaPonta)], deCostas ? PELO_CLARO : PELO);
  marcarRabo(tela, rabo, [raiz, centro, ponta], visual);
}
