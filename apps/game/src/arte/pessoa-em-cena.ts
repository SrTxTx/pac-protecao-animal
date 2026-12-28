import type { Ponto } from '../dominio/deslocamento';
import { iluminar } from './iluminacao';
import type { DirecaoDaLuz } from './iluminacao';
import { DETALHE, montarPaleta, tonsDe } from './pessoa-aparencia';
import type { AparenciaDaPessoa, EstiloDeCabelo } from './pessoa-aparencia';
import type { PoseDaPessoa } from './pessoa-poses';
import type { TelaColorida } from './tela-colorida';
import { capsula, circulo, TelaIndexada } from './tela-indexada';
import type { TonsDaForma } from './tela-indexada';

const ESCALA = 2.5;
const DESENHO = { largura: 56, altura: 72 };
export const TAMANHO_EM_CENA = { largura: DESENHO.largura * ESCALA, altura: DESENHO.altura * ESCALA };
const LUZ_A_ESQUERDA: DirecaoDaLuz = { x: -0.86, y: -0.5 };
const LUZ_SEM_CONTORNO: DirecaoDaLuz = { ...LUZ_A_ESQUERDA, contorno: 0 };
const LUZ_ESPELHADA: DirecaoDaLuz = { x: 0.86, y: -0.5 };
const GIRO_COM_A_SOLA_NO_CHAO = 6;
const MAO_ERGUIDA = 6.3;
export const FOLGA_DO_BRACO = 14;
const DEDOS_NO_PELO = [{ desvio: -1.6, alcance: 5.2 }, { desvio: -0.55, alcance: 6.2 }, { desvio: 0.55, alcance: 6 }, { desvio: 1.6, alcance: 5 }] as const;
const CAIMENTO_DOS_DEDOS = { relaxado: 0.32, minimo: 0.4 };

const p = (x: number, y: number): Ponto => ({ x, y });
const somar = ({ x, y }: Ponto, dx: number, dy: number): Ponto => p(x + dx, y + dy);
const emPenumbra = ({ sombra }: TonsDaForma): TonsDaForma => ({ sombra, base: sombra, luz: sombra });
const sempre = (): boolean => true;

interface PernaDaPessoa {
  readonly quadril: Ponto;
  readonly joelho: Ponto;
  readonly pe: Ponto;
  readonly giro: number;
}

export interface ExpressaoDaPessoa {
  readonly soprando?: boolean;
  readonly piscando: boolean;
  readonly bocaAberta: boolean;
  readonly sorrindo: boolean;
}

export const emEscalaDeDesenho = ({ x, y }: Ponto): Ponto => p(x / ESCALA, y / ESCALA);
export const emEscalaDeCena = ({ x, y }: Ponto): Ponto => p(x * ESCALA, y * ESCALA);
export const criarTelaDaPessoa = (): TelaIndexada => new TelaIndexada(DESENHO.largura, DESENHO.altura, ESCALA);
export const criarTelaDoBraco = (): TelaIndexada => new TelaIndexada(DESENHO.largura + FOLGA_DO_BRACO * 2, DESENHO.altura, ESCALA);

export function desenharBracoEmCena(tela: TelaIndexada, destino: TelaColorida, { ombro, cotovelo, mao }: PoseDaPessoa, aparencia: AparenciaDaPessoa): void {
  tela.limpar();
  destino.limpar();
  const [ombroNaTela, cotoveloNaTela, maoNaTela] = [somar(ombro, FOLGA_DO_BRACO, 0), somar(cotovelo, FOLGA_DO_BRACO, 0), somar(mao, FOLGA_DO_BRACO, 0)];
  pintarBraco(tela, ombroNaTela, cotoveloNaTela, maoNaTela, false);
  pintarMaoNoPelo(tela, cotoveloNaTela, maoNaTela);
  iluminar(tela, montarPaleta(aparencia), LUZ_SEM_CONTORNO, destino);
}

export function desenharMaoQueSegura(tela: TelaIndexada, destino: TelaColorida, { mao }: PoseDaPessoa, aparencia: AparenciaDaPessoa): void {
  tela.limpar();
  destino.limpar();
  tela.pintar([capsula(somar(mao, 0.2, 0.6), 1.9, somar(mao, -2.4, 1), 1.2), capsula(mao, 1.4, somar(mao, -1.2, -2.6), 0.8)], tonsDe('pele'));
  iluminar(tela, montarPaleta(aparencia), LUZ_A_ESQUERDA, destino);
}

export function desenharPessoaEmCena(tela: TelaIndexada, destino: TelaColorida, pose: PoseDaPessoa, expressao: ExpressaoDaPessoa, aparencia: AparenciaDaPessoa, espelhada = false): void {
  tela.limpar();
  destino.limpar();
  desenharPerfil(tela, pose, expressao, aparencia);
  iluminar(tela, montarPaleta(aparencia), espelhada ? LUZ_ESPELHADA : LUZ_A_ESQUERDA, destino);
}

export function desenharPerfil(tela: TelaIndexada, pose: PoseDaPessoa, expressao: ExpressaoDaPessoa, aparencia: AparenciaDaPessoa): void {
  pintarBraco(tela, somar(pose.ombro, -1, 1), pose.cotoveloLonge, pose.maoLonge, true);
  pintarMochila(tela, pose);
  pintarPerna(tela, { quadril: pose.quadril, joelho: pose.joelhos[0], pe: pose.pes[0], giro: pose.girosDosPes[0] }, true);
  pintarPerna(tela, { quadril: pose.quadril, joelho: pose.joelhos[1], pe: pose.pes[1], giro: pose.girosDosPes[1] }, false);
  pintarTronco(tela, pose);
  pintarCabeca(tela, somar(pose.cabeca, 0.3, 1.2), pose.ombro, aparencia.cabelo, expressao);
  pintarBraco(tela, pose.ombro, pose.cotovelo, pose.mao, false);
}

function pintarPerna(tela: TelaIndexada, { quadril, joelho, pe, giro }: PernaDaPessoa, longe: boolean): void {
  const calca = longe ? emPenumbra(tonsDe('calca')) : tonsDe('calca');
  const bota = longe ? emPenumbra(tonsDe('bota')) : tonsDe('bota');
  const canela = subirPelaCanela(joelho, pe);
  tela.pintar([capsula(quadril, 4.4, joelho, 3.1), capsula(joelho, 3.1, canela(5), 2.5)], calca, sempre);
  tela.pintar([capsula(canela(4.5), 2.5, canela(0.5), 2.2), capsula(somar(pe, 0.6, 0), 2, girarBico(pe, giro), 1.7)], bota, sempre);
  if (Math.abs(giro) < GIRO_COM_A_SOLA_NO_CHAO) tela.bloco(pe.x - 5, pe.y + 2, 7.4, 0.7, DETALHE.TRACO);
  if (longe) return;
  tela.bloco(joelho.x - 1.6, joelho.y + 0.6, 2.4, 0.4, calca.sombra);
  tela.bloco(pe.x - 1.6, pe.y - 3, 2.6, 0.4, DETALHE.REFLETIVO);
}

function subirPelaCanela(joelho: Ponto, pe: Ponto): (altura: number) => Ponto {
  const comprimento = Math.hypot(joelho.x - pe.x, joelho.y - pe.y) || 1;
  return altura => somar(pe, 0.5 + ((joelho.x - pe.x) / comprimento) * altura, ((joelho.y - pe.y) / comprimento) * altura);
}

function girarBico(pe: Ponto, giro: number): Ponto {
  const angulo = (giro * Math.PI) / 180;
  return somar(pe, -4 * Math.cos(angulo), 0.6 - 4 * Math.sin(angulo));
}

function pintarMochila(tela: TelaIndexada, pose: PoseDaPessoa): void {
  const nasCostas = seguirAsCostas(pose);
  tela.pintar([capsula(nasCostas(3, 6.8), 4, nasCostas(11, 6.2), 4.5)], tonsDe('mochila'));
  tela.pintar([capsula(nasCostas(9.5, 8.6), 2.2, nasCostas(12, 8.6), 2.3)], tonsDe('mochila'), sempre);
}

function seguirAsCostas({ ombro, quadril }: PoseDaPessoa): (paraBaixo: number, paraTras: number) => Ponto {
  const comprimento = Math.hypot(quadril.x - ombro.x, quadril.y - ombro.y) || 1;
  const eixo = p((quadril.x - ombro.x) / comprimento, (quadril.y - ombro.y) / comprimento);
  return (paraBaixo, paraTras) => somar(ombro, eixo.x * paraBaixo + eixo.y * paraTras, eixo.y * paraBaixo - eixo.x * paraTras);
}

function pintarTronco(tela: TelaIndexada, pose: PoseDaPessoa): void {
  const { ombro, quadril } = pose;
  const nasCostas = seguirAsCostas(pose);
  const { sombra } = tonsDe('colete');
  tela.pintar([capsula(ombro, 5.8, somar(quadril, 0, -1), 5.4)], tonsDe('camisa'));
  const colete = tela.pintar([capsula(somar(ombro, 0.4, 0.6), 5.9, somar(quadril, 0.2, -0.6), 5.7)], tonsDe('colete'));
  [6.3, 10.2].forEach(altura => tela.manchar(colete, [capsula(nasCostas(altura, -8), 0.75, nasCostas(altura, 8), 0.75)], DETALHE.REFLETIVO));
  tela.manchar(colete, [capsula(nasCostas(-5.5, 1.5), 1, nasCostas(1, -2.6), 1), capsula(nasCostas(1, -2.6), 1, nasCostas(7.5, 5), 0.9)], tonsDe('mochila').base);
  tela.manchar(colete, [capsula(somar(ombro, -4.2, -5), 0.35, somar(quadril, -4, 5), 0.35)], sombra);
  tela.manchar(colete, [capsula(somar(quadril, -7, 1.8), 0.7, somar(quadril, 7, 1.8), 0.7)], sombra);
}

function pintarBraco(tela: TelaIndexada, ombro: Ponto, cotovelo: Ponto, mao: Ponto, longe: boolean): void {
  const camisa = longe ? emPenumbra(tonsDe('camisa')) : tonsDe('camisa');
  const pele = longe ? emPenumbra(tonsDe('pele')) : tonsDe('pele');
  const punho = p(cotovelo.x + (mao.x - cotovelo.x) * 0.35, cotovelo.y + (mao.y - cotovelo.y) * 0.35);
  tela.pintar([capsula(cotovelo, 1.9, mao, 1.5), circulo(mao, 1.9)], pele, sempre);
  if (cotovelo.y - mao.y > MAO_ERGUIDA) pintarPalmaAberta(tela, cotovelo, mao, pele);
  tela.pintar([capsula(somar(ombro, 0.6, 1.4), 2.9, cotovelo, 2.3), capsula(cotovelo, 2.3, punho, 2.2)], camisa, sempre);
}

function pintarPalmaAberta(tela: TelaIndexada, cotovelo: Ponto, mao: Ponto, pele: TonsDaForma): void {
  const angulo = Math.atan2(mao.y - cotovelo.y, mao.x - cotovelo.x);
  const abrir = (desvio: number, alcance: number): Ponto => somar(mao, Math.cos(angulo + desvio) * alcance, Math.sin(angulo + desvio) * alcance);
  tela.pintar([capsula(mao, 1.9, abrir(0, 1.6), 1.9), capsula(abrir(-0.5, 1.5), 0.8, abrir(-0.42, 4.6), 0.65), capsula(abrir(0, 1.5), 0.8, abrir(0, 5.2), 0.65), capsula(abrir(0.5, 1.5), 0.8, abrir(0.42, 4.6), 0.65), capsula(mao, 0.9, abrir(1.25, 3.3), 0.7)], pele, sempre);
}

function pintarMaoNoPelo(tela: TelaIndexada, cotovelo: Ponto, mao: Ponto): void {
  const queda = Math.atan2(mao.y - cotovelo.y, cotovelo.x - mao.x);
  const angulo = Math.PI - Math.max(CAIMENTO_DOS_DEDOS.minimo, queda + CAIMENTO_DOS_DEDOS.relaxado);
  const naMao = (alcance: number, desvio: number): Ponto => somar(mao, Math.cos(angulo) * alcance - Math.sin(angulo) * desvio, Math.sin(angulo) * alcance + Math.cos(angulo) * desvio);
  const pele = tonsDe('pele');
  const dedos = DEDOS_NO_PELO.map(({ desvio, alcance }) => capsula(naMao(1, desvio), 0.8, naMao(alcance, desvio * 1.25), 0.65));
  const palma = tela.pintar([capsula(naMao(-1.2, 0), 1.6, naMao(1, 0), 2.1), ...dedos], pele);
  [-1.1, 0, 1.1].forEach(desvio => tela.manchar(palma, [capsula(naMao(2.8, desvio), 0.12, naMao(5.6, desvio * 1.2), 0.12)], DETALHE.EMENDA));
  tela.pintar([capsula(naMao(-0.6, 1.4), 0.85, naMao(2, 3), 0.65)], pele, sempre);
}

function pintarCabeca(tela: TelaIndexada, { x, y }: Ponto, ombro: Ponto, cabelo: EstiloDeCabelo, expressao: ExpressaoDaPessoa): void {
  const pele = tonsDe('pele');
  if (cabelo === 'coque') tela.pintar([circulo(p(x + 7.4, y - 2), 3)], tonsDe('cabelo'));
  tela.pintar([capsula(p(x + 1.6, y + 5), 2.6, somar(ombro, -0.4, -3), 2.8)], emPenumbra(pele));
  tela.pintar([circulo(p(x, y - 0.5), 6.4), capsula(p(x - 1.6, y + 3), 4.2, p(x - 2.6, y + 4.2), 3), circulo(p(x - 6.4, y + 1.4), 1)], pele, sempre);
  pintarCabelo(tela, p(x, y), cabelo);
  pintarRosto(tela, p(x, y), expressao);
}

function pintarCabelo(tela: TelaIndexada, { x, y }: Ponto, estilo: EstiloDeCabelo): void {
  const cabelo = tonsDe('cabelo');
  const nuca = capsula(p(x + 4, y - 2.5), 4.2, p(x + 4.6, y + 1.6), 2.6);
  if (estilo === 'crespo') {
    tela.pintar([nuca, circulo(p(x + 1, y - 5.4), 4), circulo(p(x - 2.6, y - 5.6), 2.8), circulo(p(x + 5, y - 4.4), 3.8), circulo(p(x + 6, y - 0.6), 3.2)], cabelo, sempre);
  } else {
    tela.pintar([nuca, capsula(p(x - 2.8, y - 5.4), 2.4, p(x + 3, y - 4), 4)], cabelo, sempre);
  }
  if (estilo !== 'bone') return;
  tela.pintar([capsula(p(x - 1.8, y - 5), 3.8, p(x + 2.8, y - 4.6), 4.3)], tonsDe('bone'), sempre);
  tela.pintar([capsula(p(x - 5, y - 3), 1, p(x - 9.4, y - 2.3), 0.7)], tonsDe('bone'), sempre);
  tela.bloco(x - 3.4, y - 7, 2.4, 2, DETALHE.REFLETIVO);
}

function pintarRosto(tela: TelaIndexada, { x, y }: Ponto, { piscando, bocaAberta, sorrindo, soprando = false }: ExpressaoDaPessoa): void {
  const { sombra } = tonsDe('pele');
  if (piscando) tela.bloco(x - 4.8, y + 0.8, 2.2, 0.5, DETALHE.TRACO);
  else {
    tela.bloco(x - 4.8, y - 0.4, 2.2, 2, DETALHE.BRANCO);
    tela.bloco(x - 4.8, y - 0.4, 1.2, 2, DETALHE.TRACO);
  }
  tela.bloco(x - 5, y - 1.7, 2.8, 0.5, DETALHE.EMENDA);
  tela.bloco(x - 2.4, y + 2.6, 1.8, 0.8, DETALHE.ROSADO);
  tela.bloco(x + 1.6, y + 0.2, 1.8, 2.4, sombra);
  if (soprando) return tela.bloco(x - 5.6, y + 3.8, 1.2, 1.2, DETALHE.EMENDA);
  if (bocaAberta) tela.bloco(x - 5.2, y + 4, 2, 1.6, DETALHE.EMENDA);
  else tela.bloco(x - 5, y + 4.4, 2.2, 0.5, DETALHE.EMENDA);
  if (sorrindo && !bocaAberta) tela.bloco(x - 3.2, y + 3.8, 0.8, 0.6, DETALHE.EMENDA);
}
