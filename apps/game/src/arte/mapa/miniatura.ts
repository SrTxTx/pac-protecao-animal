import { mapearChao } from '../../conteudo/chao-da-zona';
import type { TipoDeChao, TipoDeObjeto, Zona } from '../../conteudo/esquema-da-zona';
import type { Ponto } from '../../dominio/deslocamento';
import { criarPincel } from '../pincel';
import type { Pincel } from '../pincel';
import { MODELOS } from './modelos';
import { TILE } from './cores';

const PONTO_POR_QUADRA = 3;
const CORES_DO_CHAO: Readonly<Record<TipoDeChao, string>> = {
  grama: '#7f9145', mata: '#3d5c3c', campo: '#a3b45a', agua: '#4d8394', areia: '#e6c98e', terra: '#b98a5a', calcada: '#cbae98', praca: '#ad8f8a',
  concreto: '#a29a90', madeira: '#9a6545', brita: '#776769', asfalto: '#4d4459'
};
const CORES_DOS_OBJETOS: Readonly<Partial<Record<TipoDeObjeto, string>>> = {
  igreja: '#f7cda6', museu: '#fff6e0', sede: '#3a7162', casaAzul: '#c35d3f', casaRosa: '#c35d3f', casaVerde: '#784a40', casaAmarela: '#c35d3f', lojaAmarela: '#f0c670', lojaAzul: '#87a1ab', lojaRosa: '#e4ad90',
  galpao: '#42658c', fabrica: '#8f4640', conteinerVermelho: '#a8443f', conteinerAzul: '#42658c', conteinerVerde: '#43735d', vagao: '#7a2f39',
  arvore: '#223b38', araucaria: '#223b38', ipe: '#e8a42f', coreto: '#3a7162', tendaDaAdocao: '#ff7f96', quiosque: '#c69d4b', chafariz: '#a5bfb8'
};
const MARCA_DO_JOGADOR = { contorno: '#1d1530', cor: '#ffffff' };
const MARCA_DO_CASO = { largura: 18, altura: 26, ponta: 4, contorno: '#2f2029', cor: '#f7c65b', brilho: '#fff0b8', sombra: '#d9902f' };

export interface MarcasDaMiniatura {
  readonly jogador?: Ponto | undefined;
  readonly caso?: Ponto | undefined;
}

export function desenharMiniatura(tela: HTMLCanvasElement, zona: Zona, { jogador, caso }: MarcasDaMiniatura = {}): void {
  Object.assign(tela, { width: zona.colunas * PONTO_POR_QUADRA, height: zona.linhas * PONTO_POR_QUADRA });
  const contexto = tela.getContext('2d');
  if (!contexto) throw new Error('Canvas 2D indisponível neste navegador');
  const pincel = criarPincel(contexto);
  pintarChaoDaMiniatura(pincel, zona);
  pintarObjetosDaMiniatura(pincel, zona);
  if (caso) marcarCaso(pincel, converterEmPontos(caso));
  if (jogador) marcarJogador(pincel, converterEmPontos(jogador));
}

function converterEmPontos({ x, y }: Ponto): Ponto {
  return { x: Math.round(x * PONTO_POR_QUADRA), y: Math.round(y * PONTO_POR_QUADRA) };
}

function pintarChaoDaMiniatura({ retangulo }: Pincel, zona: Zona): void {
  const lerQuadra = mapearChao(zona);
  for (let linha = 0; linha < zona.linhas; linha++)
    for (let coluna = 0; coluna < zona.colunas; coluna++) retangulo(coluna * PONTO_POR_QUADRA, linha * PONTO_POR_QUADRA, PONTO_POR_QUADRA, PONTO_POR_QUADRA, CORES_DO_CHAO[lerQuadra(coluna, linha)]);
}

function pintarObjetosDaMiniatura({ retangulo }: Pincel, { objetos }: Zona): void {
  objetos.forEach(({ tipo, x, y }) => {
    const cor = CORES_DOS_OBJETOS[tipo];
    const { largura, altura } = MODELOS[tipo];
    const [lado, topo] = [(largura / TILE) * PONTO_POR_QUADRA, (altura / TILE) * PONTO_POR_QUADRA * 0.8];
    if (cor) retangulo(x * PONTO_POR_QUADRA, y * PONTO_POR_QUADRA - topo, lado, topo, cor);
  });
}

function marcarJogador({ disco }: Pincel, { x, y }: Ponto): void {
  disco(x, y, 6, MARCA_DO_JOGADOR.contorno);
  disco(x, y, 4, MARCA_DO_JOGADOR.cor);
}

function marcarCaso(pincel: Pincel, { x, y }: Ponto): void {
  const { largura, altura, ponta } = MARCA_DO_CASO;
  const cabeAcima = y >= altura + ponta;
  pintarPontaDoCaso(pincel, { x, y }, cabeAcima ? -1 : 1);
  pintarPlacaDoCaso(pincel, { x: x - largura / 2, y: cabeAcima ? y - ponta - altura : y + ponta });
}

function pintarPontaDoCaso({ retangulo }: Pincel, { x, y }: Ponto, sentido: -1 | 1): void {
  const { ponta, contorno } = MARCA_DO_CASO;
  for (let passo = 0; passo <= ponta; passo++) retangulo(x - passo - 1, y + passo * sentido, passo * 2 + 2, 1, contorno);
}

function pintarPlacaDoCaso({ retangulo }: Pincel, { x, y }: Ponto): void {
  const { largura, altura, contorno, cor, brilho, sombra } = MARCA_DO_CASO;
  retangulo(x + 1, y, largura - 2, altura, contorno);
  retangulo(x, y + 1, largura, altura - 2, contorno);
  retangulo(x + 2, y + 2, largura - 4, altura - 4, cor);
  retangulo(x + 2, y + 2, largura - 4, 3, brilho);
  retangulo(x + largura - 4, y + 5, 2, altura - 7, sombra);
  retangulo(x + 7, y + 6, 4, 9, contorno);
  retangulo(x + 7, y + 18, 4, 4, contorno);
}
