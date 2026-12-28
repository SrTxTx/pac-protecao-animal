import type { Ponto } from '../dominio/deslocamento';
import { DETALHE, tonsDe } from './pessoa-aparencia';
import type { AparenciaDaPessoa, EstiloDeCabelo, FeicaoDaPessoa } from './pessoa-aparencia';
import { capsula, circulo } from './tela-indexada';
import type { Capsula, Mascara, TelaIndexada, TonsDaForma } from './tela-indexada';

export interface ExpressaoDaPessoa {
  readonly soprando?: boolean;
  readonly piscando: boolean;
  readonly bocaAberta: boolean;
  readonly sorrindo: boolean;
}

const FIO = 0.3;
const p = (x: number, y: number): Ponto => ({ x, y });
const sempre = (): boolean => true;
const semSombra = ({ base }: TonsDaForma): TonsDaForma => ({ sombra: base, base, luz: base });

export function pintarPescoco(tela: TelaIndexada, { x, y }: Ponto, ombro: Ponto): void {
  const pele = tonsDe('pele');
  const pescoco = tela.pintar([capsula(p(x + 1.4, y + 4), 2.7, p(ombro.x - 0.6, ombro.y - 2), 3)], semSombra(pele));
  tela.manchar(pescoco, [capsula(p(x - 1.6, y + 6.6), 1.1, p(x + 4, y + 5.4), 1.1)], pele.sombra);
}

export function pintarCabeca(tela: TelaIndexada, centro: Ponto, { cabelo, feicao }: AparenciaDaPessoa, expressao: ExpressaoDaPessoa): void {
  const { x, y } = centro;
  const pele = tonsDe('pele');
  if (cabelo === 'coque') pintarCoque(tela, centro);
  const rosto = tela.pintar([
    circulo(p(x + 0.2, y - 0.8), 6.1), capsula(p(x - 1.8, y - 1), 4.4, p(x - 2.2, y + 2.8), 3.5), capsula(p(x - 0.6, y + 3.6), 2.6, p(x - 4, y + 4.8), 1.7), capsula(p(x - 5, y + 2.6), 0.9, p(x - 5, y + 3.6), 0.9),
    capsula(p(x - 5.4, y - 0.2), 0.8, p(x - 6.5, y + 1.4), 0.9)
  ], semSombra(pele), sempre);
  tela.manchar(rosto, [capsula(p(x + 2.4, y + 4.4), 0.5, p(x - 3.4, y + 6.4), 0.4)], pele.sombra);
  if (feicao === 'barba') pintarBarba(tela, rosto, centro);
  pintarCabelo(tela, centro, cabelo);
  pintarOrelha(tela, centro);
  pintarOlho(tela, centro, expressao.piscando);
  pintarBochecha(tela, rosto, centro, feicao);
  pintarBoca(tela, centro, expressao);
  if (feicao === 'oculos') pintarOculos(tela, centro);
}

function pintarCoque(tela: TelaIndexada, { x, y }: Ponto): void {
  const coque = tela.pintar([circulo(p(x + 7.2, y - 3), 2.9)], tonsDe('cabelo'));
  tela.manchar(coque, [capsula(p(x + 6, y - 4.6), FIO, p(x + 8.6, y - 1.6), FIO), capsula(p(x + 7.6, y - 5.2), FIO, p(x + 9.2, y - 3.2), FIO)], tonsDe('cabelo').sombra);
}

function pintarCabelo(tela: TelaIndexada, centro: Ponto, estilo: EstiloDeCabelo): void {
  const cabelo = tonsDe('cabelo');
  const mascara = tela.pintar(formarCabelo(centro, estilo), cabelo, sempre);
  tela.manchar(mascara, riscarCabelo(centro, estilo), cabelo.sombra);
  if (estilo === 'bone') pintarBone(tela, centro);
}

function formarCabelo({ x, y }: Ponto, estilo: EstiloDeCabelo): Capsula[] {
  const nuca = capsula(p(x + 4, y - 2.5), 3.8, p(x + 4.4, y + 2), 2.2);
  if (estilo === 'crespo') return [
    nuca, circulo(p(x + 1, y - 5.6), 3.8), circulo(p(x - 2.8, y - 5.4), 2.5), circulo(p(x + 4.8, y - 4.6), 3.6), circulo(p(x + 6.2, y - 0.8), 2.9),
    circulo(p(x - 0.8, y - 8), 1.7), circulo(p(x + 3.6, y - 7.8), 1.9), circulo(p(x + 7.8, y - 3.8), 1.7)
  ];
  if (estilo === 'bone') return [nuca, capsula(p(x + 1.2, y - 2.6), 1.6, p(x + 1, y + 1.4), 0.7), capsula(p(x + 5, y + 2), 1.6, p(x + 6.6, y + 4.8), 0.4)];
  return [
    capsula(p(x + 3.6, y - 2.6), 3.8, p(x + 4, y + 0.8), 2.2), capsula(p(x - 2.4, y - 5.2), 2.2, p(x + 3, y - 4), 3.8),
    capsula(p(x - 3, y - 5), 1.8, p(x - 5.4, y - 2.8), 0.5), capsula(p(x + 1, y - 2.4), 1.4, p(x + 0.8, y + 2), 0.4), capsula(p(x + 4.6, y + 1.4), 1.2, p(x + 5.6, y + 4), 0.3)
  ];
}

function riscarCabelo({ x, y }: Ponto, estilo: EstiloDeCabelo): Capsula[] {
  const fio = (deX: number, deY: number, ateX: number, ateY: number): Capsula => capsula(p(x + deX, y + deY), FIO, p(x + ateX, y + ateY), FIO);
  if (estilo === 'crespo') return [fio(-1.4, -6.8, -0.4, -5.8), fio(1.8, -7.2, 2.8, -6.2), fio(3.6, -4.6, 4.8, -3.8), fio(0.4, -4.2, 1.4, -3.6), fio(6, -2.6, 6.8, -1.4), fio(4.4, -0.6, 5.2, 0.6), fio(-3.4, -4.8, -2.6, -4)];
  if (estilo === 'bone') return [fio(3.4, -0.4, 4.2, 2.8), fio(5.4, -0.8, 5.8, 2)];
  return [fio(-3, -5.4, 1.6, -6), fio(1.6, -6, 6, -3.6), fio(-2, -3.8, 2.4, -4.2), fio(2.4, -4.2, 6, -1.8), fio(2.6, -1.8, 5.2, -0.2)];
}

function pintarBone(tela: TelaIndexada, { x, y }: Ponto): void {
  const bone = tonsDe('bone');
  const copa = tela.pintar([capsula(p(x - 1.8, y - 5.2), 3.6, p(x + 2.8, y - 4.8), 4.1)], bone, sempre);
  tela.manchar(copa, [capsula(p(x + 1.4, y - 9), FIO, p(x + 2, y - 2), FIO), capsula(p(x - 5.6, y - 3.2), 0.5, p(x + 7, y - 2), 0.5)], bone.sombra);
  tela.pintar([capsula(p(x - 4.6, y - 3.2), 1, p(x - 9, y - 2.2), 0.6)], bone, sempre);
  tela.bloco(x + 0.4, y - 9.4, 1.6, 0.8, bone.sombra);
  tela.bloco(x - 3.6, y - 7, 2.2, 2, DETALHE.REFLETIVO);
}

function pintarOrelha(tela: TelaIndexada, { x, y }: Ponto): void {
  const orelha = tela.pintar([capsula(p(x + 2.4, y - 0.2), 1.3, p(x + 2.1, y + 1.3), 0.9)], tonsDe('pele'), sempre);
  tela.manchar(orelha, [capsula(p(x + 2.4, y - 0.3), 0.4, p(x + 2.3, y + 0.9), 0.4)], tonsDe('pele').sombra);
}

function pintarOlho(tela: TelaIndexada, { x, y }: Ponto, piscando: boolean): void {
  tela.bloco(x - 5.2, y - 2.8, 2.8, 0.7, tonsDe('cabelo').sombra);
  if (piscando) return tela.bloco(x - 5, y + 0.6, 2, 0.4, DETALHE.TRACO);
  tela.bloco(x - 5, y - 1.2, 2.2, 0.4, DETALHE.TRACO);
  tela.bloco(x - 3.8, y - 0.8, 0.8, 1.6, DETALHE.BRANCO);
  tela.bloco(x - 5, y - 0.8, 1.2, 2, DETALHE.TRACO);
  tela.bloco(x - 5, y - 0.8, 0.4, 0.4, DETALHE.BRANCO);
}

function pintarBochecha(tela: TelaIndexada, rosto: Mascara, { x, y }: Ponto, feicao?: FeicaoDaPessoa): void {
  if (feicao === 'barba') return;
  tela.manchar(rosto, [capsula(p(x - 2.2, y + 2.6), 0.5, p(x - 1.2, y + 2.4), 0.5)], DETALHE.ROSADO);
  if (feicao === 'sardas') [[-4, 1.8], [-3, 1.4], [-2, 1.4]].forEach(([dx = 0, dy = 0]) => tela.bloco(x + dx, y + dy, 0.4, 0.4, tonsDe('pele').sombra));
}

function pintarBarba(tela: TelaIndexada, rosto: Mascara, { x, y }: Ponto): void {
  const pelos = tonsDe('cabelo');
  tela.manchar(rosto, [capsula(p(x + 1.4, y + 1.6), 1.2, p(x - 0.4, y + 5.4), 2), capsula(p(x - 0.4, y + 5.6), 1.8, p(x - 4.4, y + 6), 1.7), capsula(p(x - 5.4, y + 3), 0.6, p(x - 3, y + 3.2), 0.6)], pelos.base);
  tela.manchar(rosto, [capsula(p(x + 0.4, y + 4), FIO, p(x - 0.4, y + 5.6), FIO), capsula(p(x - 2, y + 5.4), FIO, p(x - 2.6, y + 6.6), FIO)], pelos.sombra);
}

function pintarOculos(tela: TelaIndexada, { x, y }: Ponto): void {
  tela.bloco(x - 5.8, y - 1.6, 3.6, 0.4, DETALHE.TRACO);
  tela.bloco(x - 5.8, y + 1.6, 3.6, 0.4, DETALHE.TRACO);
  tela.bloco(x - 5.8, y - 1.6, 0.4, 3.6, DETALHE.TRACO);
  tela.bloco(x - 2.6, y - 1.6, 0.4, 3.6, DETALHE.TRACO);
  tela.bloco(x - 2.4, y - 0.8, 3.8, 0.4, DETALHE.TRACO);
}

function pintarBoca(tela: TelaIndexada, { x, y }: Ponto, { bocaAberta, sorrindo, soprando = false }: ExpressaoDaPessoa): void {
  if (soprando) return tela.bloco(x - 5.4, y + 3.8, 1.2, 1.2, DETALHE.EMENDA);
  if (bocaAberta) return tela.bloco(x - 5, y + 4, 2, 1.6, DETALHE.EMENDA);
  tela.bloco(x - 5, y + 4.2, 2, 0.4, DETALHE.EMENDA);
  if (sorrindo) tela.bloco(x - 3.2, y + 3.8, 0.8, 0.4, DETALHE.EMENDA);
}
