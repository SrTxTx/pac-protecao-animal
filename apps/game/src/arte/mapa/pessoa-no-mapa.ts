import type { Ponto } from '../../dominio/deslocamento';
import { iluminar } from '../iluminacao';
import type { DirecaoDaLuz } from '../iluminacao';
import { DETALHE, montarPaleta, tonsDe } from '../pessoa-aparencia';
import type { AparenciaDaPessoa } from '../pessoa-aparencia';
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
  const olhar = desviarOlhar(gesto) * (deCostas ? -1 : 1);
  pintarCabeca(tela, p(MEIO + passo * 0.4 + olhar * 0.7, 11.6 - altura), { deCostas, piscando, olhar }, aparencia);
}

function pintarPerna(tela: TelaIndexada, lado: number, { joelho, pe }: PernaDeFrente): void {
  tela.pintar([capsula(p(MEIO + lado * 3.4, 41), 3.7, joelho, 3.1), capsula(joelho, 3.1, p(pe.x, pe.y - 4), 2.6)], tonsDe('calca'), sempre);
  tela.pintar([capsula(p(pe.x, pe.y - 3), 2.7, p(pe.x + lado * 0.5, pe.y), 3)], tonsDe('bota'), sempre);
}

function pintarBraco(tela: TelaIndexada, ombro: Ponto, { cotovelo, mao }: BracoDeFrente): void {
  tela.pintar([capsula(cotovelo, 1.9, mao, 1.6), circulo(mao, 2)], tonsDe('pele'), sempre);
  tela.pintar([capsula(ombro, 2.9, cotovelo, 2.4)], tonsDe('camisa'), sempre);
}

function pintarTronco(tela: TelaIndexada, meio: number, altura: number): void {
  const [topo, base] = [25 - altura, 39 - altura * 0.5];
  const formas = [capsula(p(meio - 3.6, topo), 4.2, p(meio - 2.8, base), 4.4), capsula(p(meio + 3.6, topo), 4.2, p(meio + 2.8, base), 4.4), capsula(p(meio, topo), 5, p(meio, base), 5)];
  const colete = tela.pintar(formas, tonsDe('colete'));
  [0.4, 0.74].forEach(avanco => {
    const y = topo + (base - topo) * avanco;
    tela.manchar(colete, [capsula(p(meio - 9, y), 0.8, p(meio + 9, y), 0.8)], DETALHE.REFLETIVO);
  });
  tela.manchar(colete, [capsula(p(meio, topo - 2), 0.64, p(meio, base + 5), 0.64)], tonsDe('colete').sombra);
}

function pintarMochila(tela: TelaIndexada, meio: number, altura: number): void {
  tela.pintar([capsula(p(meio - 1.6, 25 - altura), 4.4, p(meio - 1.6, 36 - altura), 4.8), capsula(p(meio + 1.6, 25 - altura), 4.4, p(meio + 1.6, 36 - altura), 4.8)], tonsDe('mochila'), sempre);
  tela.pintar([capsula(p(meio - 2, 36 - altura), 2.2, p(meio + 2, 36 - altura), 2.2)], tonsDe('mochila'), sempre);
}

function pintarCabeca(tela: TelaIndexada, { x, y }: Ponto, { deCostas, piscando, olhar }: OlharDaPessoa, { cabelo }: AparenciaDaPessoa): void {
  const pelos = tonsDe('cabelo');
  if (cabelo === 'coque') tela.pintar([circulo(p(x, y - 8.4), 3)], pelos);
  tela.pintar([circulo(p(x, y), 8)], pelos);
  if (cabelo === 'crespo') tela.pintar([circulo(p(x - 5.4, y - 3), 3.8), circulo(p(x + 5.4, y - 3), 3.8), circulo(p(x, y - 5.6), 4.4)], pelos);
  if (!deCostas) pintarRosto(tela, x + olhar, y, piscando);
  if (cabelo === 'bone') pintarBone(tela, x + olhar * 0.6, y, deCostas);
  else if (!deCostas) tela.pintar([capsula(p(x - 4.6, y - 4.8), 2.2, p(x + 4, y - 5.4), 2.6)], pelos, sempre);
}

function pintarBone(tela: TelaIndexada, x: number, y: number, deCostas: boolean): void {
  const bone: TonsDaForma = tonsDe('bone');
  tela.pintar([capsula(p(x - 3, y - 6), 4.4, p(x + 3, y - 6), 4.4)], bone, sempre);
  if (deCostas) return;
  tela.pintar([capsula(p(x - 5.6, y - 3.4), 0.8, p(x + 5.6, y - 3.4), 0.8)], bone, sempre);
  tela.bloco(x - 1.6, y - 8.6, 3.2, 2.6, DETALHE.REFLETIVO);
}

function pintarRosto(tela: TelaIndexada, x: number, y: number, piscando: boolean): void {
  tela.pintar([capsula(p(x - 2.2, y + 1.8), 5.6, p(x + 2.2, y + 1.8), 5.6)], tonsDe('pele'), sempre);
  LADOS.forEach(lado => {
    tela.bloco(x + lado * 3 - 0.7, y + (piscando ? 2.4 : 0.8), 1.6, piscando ? 0.7 : 2.6, DETALHE.TRACO);
    tela.bloco(x + lado * 4.6 - 0.7, y + 4, 1.4, 1, DETALHE.ROSADO);
  });
  tela.bloco(x - 1.2, y + 5, 2.4, 0.8, DETALHE.EMENDA);
}
