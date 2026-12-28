import type { Ponto } from '../../dominio/deslocamento';
import { iluminar } from '../iluminacao';
import type { DirecaoDaLuz } from '../iluminacao';
import { DETALHE, montarPaleta, semBrilho, tonsDe } from '../pessoa-aparencia';
import type { AparenciaDaPessoa, FeicaoDaPessoa } from '../pessoa-aparencia';
import { desenharPerfil } from '../pessoa-em-cena';
import { TelaColorida } from '../tela-colorida';
import { capsula, circulo, TelaIndexada } from '../tela-indexada';
import type { TonsDaForma } from '../tela-indexada';
import { FolhaDeQuadros } from './folha-de-quadros';
import { desviarOlhar, lerInstante, MEIO_DE_FRENTE as MEIO, moverBracoDeFrente, moverPernaDeFrente, posarDePerfil, QUADROS_POR_DIRECAO } from './gestos-da-pessoa-no-mapa';
import { medirVoo } from './corrida-da-pessoa';
import type { BracoDeFrente, InstanteDaPessoa, PernaDeFrente } from './gestos-da-pessoa-no-mapa';

export { QUADROS_POR_DIRECAO };
export type Direcao = 'baixo' | 'cima' | 'esquerda' | 'direita';

const DESENHO = { largura: 56, altura: 72 };
const ESCALA = 0.8;
const LUZ: DirecaoDaLuz = { x: -0.86, y: -0.5, contorno: 1 };
const LUZ_ESPELHADA: DirecaoDaLuz = { ...LUZ, x: 0.86 };
const LADOS = [-1, 1] as const;
const DOBRA = 0.4;
const BRACO_NA_FRENTE = 0.3;

export const DIRECOES: readonly Direcao[] = ['baixo', 'cima', 'esquerda', 'direita'];
export const TAMANHO_NO_MAPA = { largura: Math.ceil(DESENHO.largura * ESCALA), altura: Math.ceil(DESENHO.altura * ESCALA) };

interface OlharDaPessoa {
  readonly deCostas: boolean;
  readonly piscando: boolean;
  readonly olhar: number;
}

const p = (x: number, y: number): Ponto => ({ x, y });
const sempre = (): boolean => true;

export function pintarQuadrosDaPessoa(aparencia: AparenciaDaPessoa): TelaColorida {
  const { largura, altura } = TAMANHO_NO_MAPA;
  const folha = new FolhaDeQuadros(largura, altura, QUADROS_POR_DIRECAO * DIRECOES.length);
  const pintado = new TelaColorida(largura, altura);
  const tela = new TelaIndexada(DESENHO.largura, DESENHO.altura, ESCALA);
  const paleta = montarPaleta(aparencia);
  DIRECOES.forEach((direcao, linha) => {
    for (let quadro = 0; quadro < QUADROS_POR_DIRECAO; quadro++) {
      tela.limpar();
      pintado.limpar();
      desenharDirecao(tela, direcao, lerInstante(quadro), aparencia);
      iluminar(tela, paleta, direcao === 'direita' ? LUZ_ESPELHADA : LUZ, pintado);
      folha.colar(pintado, linha * QUADROS_POR_DIRECAO + quadro);
    }
  });
  return folha.tela;
}

export function desenharPessoaDeFrente(tela: TelaIndexada, destino: TelaColorida, instante: InstanteDaPessoa, aparencia: AparenciaDaPessoa): void {
  tela.limpar();
  destino.limpar();
  desenharDeFrente(tela, false, instante, aparencia);
  iluminar(tela, montarPaleta(aparencia), { x: LUZ.x, y: LUZ.y }, destino);
}

function desenharDirecao(tela: TelaIndexada, direcao: Direcao, instante: InstanteDaPessoa, aparencia: AparenciaDaPessoa): void {
  if (direcao === 'baixo' || direcao === 'cima') return desenharDeFrente(tela, direcao === 'cima', instante, aparencia);
  desenharPerfil(tela, posarDePerfil(instante), { piscando: instante.piscando, bocaAberta: false, sorrindo: true }, aparencia);
}

function desenharDeFrente(tela: TelaIndexada, deCostas: boolean, instante: InstanteDaPessoa, aparencia: AparenciaDaPessoa): void {
  const { fase, amplitude, folego, piscando, gesto, correndo = false } = instante;
  const passo = Math.sin(fase) * amplitude;
  const embaloDosBracos = Math.cos(fase) * amplitude;
  const altura = (correndo ? medirVoo(fase) : Math.abs(passo) * 1.4) + folego * 0.7;
  const meio = MEIO - passo * 0.9;
  const pintarBracoDo = (lado: number): void => pintarBraco(tela, p(meio + lado * 7.4, 25 - altura), moverBracoDeFrente(meio, lado, altura, embaloDosBracos * lado * (deCostas ? -1 : 1), { gesto, correndo }));
  const passaNaFrente = (lado: number): boolean => !deCostas && embaloDosBracos * lado > BRACO_NA_FRENTE;
  LADOS.forEach(lado => pintarPerna(tela, lado, moverPernaDeFrente(lado, instante, deCostas)));
  LADOS.filter(lado => !passaNaFrente(lado)).forEach(pintarBracoDo);
  pintarTronco(tela, meio, altura);
  LADOS.filter(passaNaFrente).forEach(pintarBracoDo);
  if (deCostas) pintarMochila(tela, meio, altura);
  else pintarGola(tela, meio, altura);
  const olhar = desviarOlhar(gesto) * (deCostas ? -1 : 1);
  pintarCabeca(tela, p(MEIO + passo * 0.4 + olhar * 0.7, 11.6 - altura), { deCostas, piscando, olhar }, aparencia);
}

function pintarPerna(tela: TelaIndexada, lado: number, { joelho, pe }: PernaDeFrente): void {
  const calca = tonsDe('calca');
  const barra = p(pe.x, pe.y - 5);
  const perna = tela.pintar([capsula(p(MEIO + lado * 3.4, 41), 3.8, joelho, 3), capsula(joelho, 3, barra, 2.5)], calca, sempre);
  tela.manchar(perna, [capsula(p(joelho.x + lado * 2.6, joelho.y - 0.8), DOBRA, p(joelho.x - lado * 0.6, joelho.y + 0.4), DOBRA), capsula(p(barra.x - lado * 2.4, barra.y - 2.6), DOBRA, p(barra.x + lado * 0.6, barra.y - 1.8), DOBRA)], calca.sombra);
  const bota = tela.pintar([capsula(p(pe.x, pe.y - 3), 2.5, p(pe.x + lado * 0.6, pe.y), 2.9)], tonsDe('bota'), sempre);
  tela.manchar(bota, [capsula(p(pe.x - 1.2, pe.y - 1.8), DOBRA, p(pe.x + 1.2, pe.y - 1.8), DOBRA)], DETALHE.REFLETIVO);
  tela.pintar([capsula(p(pe.x, pe.y - 7.6), 2.5, barra, 2.7)], semBrilho(calca), (_, y) => y > barra.y);
}

function pintarBraco(tela: TelaIndexada, ombro: Ponto, { cotovelo, mao }: BracoDeFrente): void {
  tela.pintar([capsula(cotovelo, 1.9, mao, 1.6), circulo(mao, 2)], tonsDe('pele'), sempre);
  const manga = tela.pintar([capsula(ombro, 2.8, cotovelo, 2.3)], tonsDe('camisa'), sempre);
  tela.manchar(manga, [capsula(p(cotovelo.x - 2, cotovelo.y - 1.4), DOBRA, p(cotovelo.x + 0.6, cotovelo.y - 0.6), DOBRA)], tonsDe('camisa').sombra);
}

function pintarTronco(tela: TelaIndexada, meio: number, altura: number): void {
  const [topo, base] = [25 - altura, 39 - altura * 0.5];
  const formas = [capsula(p(meio - 3.6, topo), 4.2, p(meio - 3, base - 2), 4.2), capsula(p(meio + 3.6, topo), 4.2, p(meio + 3, base - 2), 4.2), capsula(p(meio - 5, base + 1.4), 1.8, p(meio + 5, base + 1.4), 1.8)];
  tela.pintar([capsula(p(meio - 4.6, base + 3.4), 1.6, p(meio + 4.6, base + 3.4), 1.6)], tonsDe('camisa'), sempre);
  const colete = tela.pintar(formas, tonsDe('colete'));
  [0.4, 0.74].forEach(avanco => {
    const y = topo + (base - topo) * avanco;
    tela.manchar(colete, [capsula(p(meio - 9, y), 0.8, p(meio + 9, y), 0.8)], DETALHE.REFLETIVO);
  });
  tela.manchar(colete, [capsula(p(meio, topo - 2), 0.64, p(meio, base + 5), 0.64), capsula(p(meio - 5.6, base - 1.4), DOBRA, p(meio - 2.4, base - 1.4), DOBRA), capsula(p(meio + 2.4, base - 1.4), DOBRA, p(meio + 5.6, base - 1.4), DOBRA)], tonsDe('colete').sombra);
}

function pintarGola(tela: TelaIndexada, meio: number, altura: number): void {
  tela.pintar([capsula(p(meio - 2.8, 21.4 - altura), 1.3, p(meio - 0.6, 23 - altura), 0.9), capsula(p(meio + 2.8, 21.4 - altura), 1.3, p(meio + 0.6, 23 - altura), 0.9)], tonsDe('camisa'), sempre);
}

function pintarMochila(tela: TelaIndexada, meio: number, altura: number): void {
  tela.pintar([capsula(p(meio - 1.6, 25 - altura), 4.4, p(meio - 1.6, 36 - altura), 4.8), capsula(p(meio + 1.6, 25 - altura), 4.4, p(meio + 1.6, 36 - altura), 4.8)], tonsDe('mochila'), sempre);
  tela.pintar([capsula(p(meio - 2, 36 - altura), 2.2, p(meio + 2, 36 - altura), 2.2)], tonsDe('mochila'), sempre);
}

function pintarCabeca(tela: TelaIndexada, { x, y }: Ponto, { deCostas, piscando, olhar }: OlharDaPessoa, { cabelo, feicao }: AparenciaDaPessoa): void {
  const pelos = tonsDe('cabelo');
  if (cabelo === 'coque') tela.pintar([circulo(p(x, y - 8.4), 3)], pelos);
  tela.pintar([circulo(p(x, y), 8)], pelos);
  if (cabelo === 'crespo') tela.pintar([circulo(p(x - 5.4, y - 3), 3.8), circulo(p(x + 5.4, y - 3), 3.8), circulo(p(x, y - 5.6), 4.4)], pelos);
  if (deCostas) riscarNuca(tela, x, y);
  else pintarRosto(tela, p(x + olhar, y), piscando, feicao);
  if (!deCostas) pintarFranja(tela, x, y);
  if (cabelo === 'bone') pintarBone(tela, x + olhar * 0.6, y, deCostas);
}

function pintarFranja(tela: TelaIndexada, x: number, y: number): void {
  const pelos = tonsDe('cabelo');
  const franja = tela.pintar([capsula(p(x - 4.4, y - 5), 2, p(x + 3.6, y - 5.6), 2.5), capsula(p(x - 6.2, y - 3.4), 1.3, p(x - 6.6, y + 0.8), 0.5), capsula(p(x + 6, y - 3.4), 1.5, p(x + 6.6, y + 0.8), 0.5)], pelos, sempre);
  tela.manchar(franja, [capsula(p(x + 1.6, y - 8), DOBRA, p(x - 1.6, y - 4), DOBRA), capsula(p(x + 4.4, y - 7), DOBRA, p(x + 3, y - 4), DOBRA), capsula(p(x - 2.4, y - 7), DOBRA, p(x - 4.6, y - 4.4), DOBRA)], pelos.sombra);
}

function riscarNuca(tela: TelaIndexada, x: number, y: number): void {
  [-4, -1, 2.4, 5].forEach((desvio, indice) => tela.bloco(x + desvio, y - 3 + (indice % 2) * 2.4, 0.8, 3.4, tonsDe('cabelo').sombra));
}

function pintarBone(tela: TelaIndexada, x: number, y: number, deCostas: boolean): void {
  const bone: TonsDaForma = tonsDe('bone');
  tela.pintar([capsula(p(x - 3, y - 6), 4.4, p(x + 3, y - 6), 4.4)], bone, sempre);
  tela.bloco(x - 0.3, y - 10, 0.8, 4, bone.sombra);
  if (deCostas) return;
  tela.pintar([capsula(p(x - 5.2, y - 3.4), 0.8, p(x + 5.2, y - 3.4), 0.8), capsula(p(x - 3, y - 2.8), 0.9, p(x + 3, y - 2.8), 0.9)], bone, sempre);
  tela.bloco(x - 1.6, y - 8.6, 3.2, 2.6, DETALHE.REFLETIVO);
}

function pintarRosto(tela: TelaIndexada, { x, y }: Ponto, piscando: boolean, feicao?: FeicaoDaPessoa): void {
  const pele = tonsDe('pele');
  const rosto = tela.pintar([capsula(p(x - 2.2, y + 0.8), 5.4, p(x + 2.2, y + 0.8), 5.4), capsula(p(x - 1.6, y + 4), 3.8, p(x + 1.6, y + 4), 3.8)], pele, sempre);
  if (feicao === 'barba') tela.manchar(rosto, [capsula(p(x - 5.6, y + 3.4), 1.2, p(x - 2.4, y + 7), 1.8), capsula(p(x + 5.6, y + 3.4), 1.2, p(x + 2.4, y + 7), 1.8), capsula(p(x - 2.4, y + 7), 1.8, p(x + 2.4, y + 7), 1.8), capsula(p(x - 1.8, y + 4), 0.5, p(x + 1.8, y + 4), 0.5)], tonsDe('cabelo').base);
  LADOS.forEach(lado => pintarOlhoDeFrente(tela, p(x + lado * 3, y), lado, piscando));
  if (feicao !== 'barba') LADOS.forEach(lado => tela.bloco(x + lado * 4.6 - 0.7, y + 3.6, 1.4, 0.8, DETALHE.ROSADO));
  if (feicao === 'oculos') pintarOculosDeFrente(tela, x, y);
  tela.bloco(x - 0.4, y + 2.4, 1.2, 0.8, pele.sombra);
  tela.bloco(x - 1.2, y + 5, 2.4, 0.7, DETALHE.EMENDA);
}

function pintarOlhoDeFrente(tela: TelaIndexada, { x, y }: Ponto, lado: number, piscando: boolean): void {
  tela.bloco(x - 1.2, y - 1.6, 2.4, 0.7, tonsDe('cabelo').sombra);
  if (piscando) return tela.bloco(x - 0.8, y + 1.8, 1.8, 0.6, DETALHE.TRACO);
  tela.bloco(x - 0.8, y + 0.2, 1.8, 2.2, DETALHE.TRACO);
  tela.bloco(x + (lado < 0 ? -0.8 : 0), y + 0.2, 0.6, 0.6, DETALHE.BRANCO);
}

function pintarOculosDeFrente(tela: TelaIndexada, x: number, y: number): void {
  tela.bloco(x - 5.4, y - 0.6, 10.8, 0.5, DETALHE.TRACO);
  LADOS.forEach(lado => {
    tela.bloco(x + lado * 5.2 - 0.3, y - 0.6, 0.5, 3.6, DETALHE.TRACO);
    tela.bloco(x + lado * 1.2 - 0.3, y - 0.6, 0.5, 3.6, DETALHE.TRACO);
    tela.bloco(x + lado * 3.2 - 2, y + 2.8, 4, 0.5, DETALHE.TRACO);
  });
}
