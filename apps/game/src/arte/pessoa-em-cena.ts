import type { Ponto } from '../dominio/deslocamento';
import { iluminar } from './iluminacao';
import type { DirecaoDaLuz } from './iluminacao';
import { DETALHE, montarPaleta, semBrilho, tonsDe } from './pessoa-aparencia';
import type { AparenciaDaPessoa } from './pessoa-aparencia';
import type { PoseDaPessoa } from './pessoa-poses';
import { pintarCabeca, pintarPescoco } from './rosto-da-pessoa';
import type { ExpressaoDaPessoa } from './rosto-da-pessoa';
import type { TelaColorida } from './tela-colorida';
import { capsula, TelaIndexada } from './tela-indexada';
import type { Capsula, TonsDaForma } from './tela-indexada';

const p = (x: number, y: number): Ponto => ({ x, y });
const ESCALA = 2.5;
const DESENHO = { largura: 56, altura: 72 };
export const TAMANHO_EM_CENA = { largura: DESENHO.largura * ESCALA, altura: DESENHO.altura * ESCALA };
const LUZ_A_ESQUERDA: DirecaoDaLuz = { x: -0.86, y: -0.5 };
const LUZ_SEM_CONTORNO: DirecaoDaLuz = { ...LUZ_A_ESQUERDA, contorno: 0 };
const LUZ_ESPELHADA: DirecaoDaLuz = { x: 0.86, y: -0.5 };
const GIRO_COM_A_SOLA_NO_CHAO = 6;
const DOBRA = 0.3;
const MAO_ERGUIDA = 6.3;
export const FOLGA_DO_BRACO = 14;
const DEDOS_NO_PELO = [
  { raiz: p(1.1, -1.6), ponta: p(3.7, -1.9) }, { raiz: p(1.4, -0.5), ponta: p(4.7, -0.65) }, { raiz: p(1.4, 0.6), ponta: p(4.9, 0.6) }, { raiz: p(1.1, 1.6), ponta: p(4.3, 1.8) }
] as const;
const GROSSURA_DO_DEDO = 0.58;
const CAIMENTO_DOS_DEDOS = { relaxado: 0.32, minimo: 0.4 };

const somar = ({ x, y }: Ponto, dx: number, dy: number): Ponto => p(x + dx, y + dy);
const emPenumbra = ({ sombra }: TonsDaForma): TonsDaForma => ({ sombra, base: sombra, luz: sombra });
const sempre = (): boolean => true;

interface PernaDaPessoa {
  readonly quadril: Ponto;
  readonly joelho: Ponto;
  readonly pe: Ponto;
  readonly giro: number;
}

interface JeitoDeDesenhar {
  readonly espelhada?: boolean;
  readonly bracoNaFrente?: boolean;
}

export const emEscalaDeDesenho = ({ x, y }: Ponto): Ponto => p(x / ESCALA, y / ESCALA);
export const emEscalaDeCena = ({ x, y }: Ponto): Ponto => p(x * ESCALA, y * ESCALA);
export const criarTelaDaPessoa = (): TelaIndexada => new TelaIndexada(DESENHO.largura, DESENHO.altura, ESCALA);
export const criarTelaDoBraco = (): TelaIndexada => new TelaIndexada(DESENHO.largura + FOLGA_DO_BRACO * 2, DESENHO.altura, ESCALA);

export function desenharBracoEmCena(tela: TelaIndexada, destino: TelaColorida, { ombro, cotovelo, mao }: PoseDaPessoa, aparencia: AparenciaDaPessoa): void {
  tela.limpar();
  destino.limpar();
  const [ombroNaTela, cotoveloNaTela, maoNaTela] = [somar(ombro, FOLGA_DO_BRACO, 0), somar(cotovelo, FOLGA_DO_BRACO, 0), somar(mao, FOLGA_DO_BRACO, 0)];
  pintarMaoNoPelo(tela, cotoveloNaTela, maoNaTela);
  pintarManga(tela, ombroNaTela, cotoveloNaTela, maoNaTela, tonsDe('camisa'));
  iluminar(tela, montarPaleta(aparencia), LUZ_SEM_CONTORNO, destino);
}

export function desenharMaoQueSegura(tela: TelaIndexada, destino: TelaColorida, { mao }: PoseDaPessoa, aparencia: AparenciaDaPessoa): void {
  tela.limpar();
  destino.limpar();
  tela.pintar([capsula(somar(mao, 0.2, 0.6), 1.9, somar(mao, -2.4, 1), 1.2), capsula(mao, 1.4, somar(mao, -1.2, -2.6), 0.8)], tonsDe('pele'));
  iluminar(tela, montarPaleta(aparencia), LUZ_A_ESQUERDA, destino);
}

export function desenharPessoaEmCena(tela: TelaIndexada, destino: TelaColorida, pose: PoseDaPessoa, expressao: ExpressaoDaPessoa, aparencia: AparenciaDaPessoa, { espelhada = false, bracoNaFrente = false }: JeitoDeDesenhar = {}): void {
  tela.limpar();
  destino.limpar();
  desenharPerfil(tela, pose, expressao, aparencia, bracoNaFrente);
  iluminar(tela, montarPaleta(aparencia), espelhada ? LUZ_ESPELHADA : LUZ_A_ESQUERDA, destino);
}

export function desenharPerfil(tela: TelaIndexada, pose: PoseDaPessoa, expressao: ExpressaoDaPessoa, aparencia: AparenciaDaPessoa, bracoNaFrente = false): void {
  pintarBraco(tela, somar(pose.ombro, -1, 1), pose.cotoveloLonge, pose.maoLonge, true);
  pintarMochila(tela, pose);
  pintarPerna(tela, { quadril: pose.quadril, joelho: pose.joelhos[0], pe: pose.pes[0], giro: pose.girosDosPes[0] }, true);
  pintarPerna(tela, { quadril: pose.quadril, joelho: pose.joelhos[1], pe: pose.pes[1], giro: pose.girosDosPes[1] }, false);
  const cabeca = somar(pose.cabeca, 0.3, 1.2);
  pintarPescoco(tela, cabeca, pose.ombro);
  pintarTronco(tela, pose);
  pintarCabeca(tela, cabeca, aparencia, expressao);
  if (!bracoNaFrente) pintarBraco(tela, pose.ombro, pose.cotovelo, pose.mao, false);
}

function pintarPerna(tela: TelaIndexada, { quadril, joelho, pe, giro }: PernaDaPessoa, longe: boolean): void {
  const calca = longe ? emPenumbra(tonsDe('calca')) : tonsDe('calca');
  const bota = longe ? emPenumbra(tonsDe('bota')) : tonsDe('bota');
  const canela = subirPelaCanela(joelho, pe);
  const perna = tela.pintar([capsula(quadril, 4.6, joelho, 3), capsula(joelho, 3, canela(5), 2.4)], calca, sempre);
  const calcado = tela.pintar([capsula(canela(4.5), 2.4, canela(0.5), 2.1), capsula(somar(pe, 0.6, 0), 2, girarBico(pe, giro), 1.7)], bota, sempre);
  tela.pintar([capsula(canela(8), 2.4, canela(5.4), 2.6)], semBrilho(calca), (_, y) => y > canela(5.4).y);
  if (Math.abs(giro) < GIRO_COM_A_SOLA_NO_CHAO) tela.bloco(pe.x - 5, pe.y + 2, 7.4, 0.7, DETALHE.TRACO);
  if (longe) return;
  tela.manchar(perna, dobrarTecido(quadril, joelho, canela), calca.sombra);
  tela.manchar(calcado, [capsula(somar(pe, -2.2, -2.6), DOBRA, somar(pe, -0.4, -2), DOBRA), capsula(somar(pe, -3, -1.2), DOBRA, somar(pe, -1.2, -0.6), DOBRA)], DETALHE.REFLETIVO);
}

function dobrarTecido(quadril: Ponto, joelho: Ponto, canela: (altura: number) => Ponto): Capsula[] {
  const [alta, baixa] = [canela(9), canela(7.2)];
  return [
    capsula(somar(joelho, 3, -1), DOBRA, somar(joelho, -0.6, 0.2), DOBRA), capsula(somar(joelho, 3, 1.2), DOBRA, somar(joelho, 0.4, 1.6), DOBRA),
    capsula(somar(alta, -2.4, 0), DOBRA, somar(alta, 0.6, 0.8), DOBRA), capsula(somar(baixa, 2.6, -0.4), DOBRA, somar(baixa, -0.4, 0.4), DOBRA),
    capsula(somar(quadril, -3.4, 4), DOBRA, somar(quadril, -0.4, 3), DOBRA)
  ];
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
  tela.pintar([capsula(ombro, 5.6, somar(quadril, 0, -1), 5.2)], tonsDe('camisa'));
  const barra = Math.hypot(quadril.x - ombro.x, quadril.y - ombro.y);
  tela.pintar([capsula(nasCostas(barra + 2.4, -3.6), 1.7, nasCostas(barra + 2.4, 3.8), 1.7)], tonsDe('camisa'), sempre);
  const colete = tela.pintar([capsula(somar(ombro, 0.4, 0.6), 5.7, nasCostas(barra - 3, 0.2), 5.3), capsula(nasCostas(barra, -3.8), 1.8, nasCostas(barra, 4), 1.8)], tonsDe('colete'));
  [6.3, 10.2].forEach(altura => tela.manchar(colete, [capsula(nasCostas(altura, -8), 0.75, nasCostas(altura, 8), 0.75)], DETALHE.REFLETIVO));
  tela.manchar(colete, [capsula(nasCostas(-5.5, 1.5), 1, nasCostas(1, -2.6), 1), capsula(nasCostas(1, -2.6), 1, nasCostas(7.5, 5), 0.9)], tonsDe('mochila').base);
  tela.manchar(colete, [capsula(somar(ombro, -4.2, -5), 0.35, somar(quadril, -4, 5), 0.35)], sombra);
  tela.manchar(colete, [capsula(nasCostas(barra + 1, -7), DOBRA, nasCostas(barra + 1, 7), DOBRA), capsula(nasCostas(barra - 3, -1.6), DOBRA, nasCostas(barra - 3, 2.6), DOBRA), capsula(nasCostas(barra - 3, -1.6), DOBRA, nasCostas(barra - 0.4, -1.4), DOBRA)], sombra);
  tela.pintar([capsula(nasCostas(-3.9, -3.2), 1, nasCostas(-3.6, 2.8), 1.2)], tonsDe('camisa'), sempre);
}

function pintarBraco(tela: TelaIndexada, ombro: Ponto, cotovelo: Ponto, mao: Ponto, longe: boolean): void {
  const camisa = longe ? emPenumbra(tonsDe('camisa')) : tonsDe('camisa');
  const pele = longe ? emPenumbra(tonsDe('pele')) : tonsDe('pele');
  pintarMao(tela, cotovelo, mao, pele);
  if (cotovelo.y - mao.y > MAO_ERGUIDA) pintarPalmaAberta(tela, cotovelo, mao, pele);
  pintarManga(tela, ombro, cotovelo, mao, camisa);
}

function pintarManga(tela: TelaIndexada, ombro: Ponto, cotovelo: Ponto, mao: Ponto, camisa: TonsDaForma): void {
  const punho = p(cotovelo.x + (mao.x - cotovelo.x) * 0.35, cotovelo.y + (mao.y - cotovelo.y) * 0.35);
  const manga = tela.pintar([capsula(somar(ombro, 0.6, 1.4), 2.9, cotovelo, 2.3), capsula(cotovelo, 2.3, punho, 2.1)], camisa, sempre);
  tela.manchar(manga, [capsula(somar(cotovelo, 2.2, -1.6), DOBRA, somar(cotovelo, -0.4, -0.6), DOBRA), capsula(somar(cotovelo, 2.2, 0.4), DOBRA, somar(cotovelo, 0, 0.8), DOBRA), capsula(somar(ombro, 2.8, 4), DOBRA, somar(ombro, 1, 4.8), DOBRA)], camisa.sombra);
}

function pintarMao(tela: TelaIndexada, cotovelo: Ponto, mao: Ponto, pele: TonsDaForma): void {
  const angulo = Math.atan2(mao.y - cotovelo.y, mao.x - cotovelo.x);
  const naMao = (alcance: number, desvio: number): Ponto => somar(mao, Math.cos(angulo) * alcance - Math.sin(angulo) * desvio, Math.sin(angulo) * alcance + Math.cos(angulo) * desvio);
  const pintada = tela.pintar([capsula(cotovelo, 1.9, mao, 1.4), capsula(naMao(0.2, 0), 1.8, naMao(2, -0.2), 1.3), capsula(naMao(0, 1), 0.9, naMao(1.6, 2), 0.7)], pele, sempre);
  tela.manchar(pintada, [capsula(naMao(1.6, -0.6), 0.2, naMao(3, -0.6), 0.2), capsula(naMao(1.6, 0.3), 0.2, naMao(3, 0.3), 0.2)], pele.sombra);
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
  const pele = semBrilho(tonsDe('pele'));
  const peleLisa = { ...pele, sombra: pele.base };
  tela.pintar([capsula(cotovelo, 1.8, naMao(-1.6, 0), 1.35)], pele);
  DEDOS_NO_PELO.forEach(({ raiz, ponta }) => tela.pintar([capsula(naMao(raiz.x, raiz.y), GROSSURA_DO_DEDO, naMao(ponta.x, ponta.y), GROSSURA_DO_DEDO)], peleLisa, sempre));
  tela.pintar([capsula(naMao(-0.6, 1.2), 0.75, naMao(1.7, 2.9), 0.6)], peleLisa, sempre);
  const dorso = tela.pintar([capsula(naMao(-1.6, 0), 1.35, naMao(0, 0), 1.9), capsula(naMao(0.6, -1.1), 0.95, naMao(0.6, 1.1), 0.95)], peleLisa);
  tela.manchar(dorso, [capsula(naMao(-1.4, -1.8), 0.65, naMao(0.9, -2.2), 0.65)], pele.sombra);
}
