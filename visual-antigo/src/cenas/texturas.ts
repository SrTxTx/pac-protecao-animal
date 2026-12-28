import type { Textures } from 'phaser';
import { pintarCenarioDoCaso } from '../arte/cenario-do-caso';
import { pintarChao, TILE } from '../arte/chao-do-mapa';
import { OBJETOS } from '../arte/objetos-do-mapa';
import { desenharPessoaEmCena, PASSOS_DA_CAMINHADA, TAMANHO_EM_CENA } from '../arte/pessoa-em-cena';
import { CORES, desenharPessoaNoMapa, DIRECOES, QUADROS_POR_DIRECAO, TAMANHO_NO_MAPA } from '../arte/pessoas';
import type { CoresDaPessoa, Direcao } from '../arte/pessoas';
import { PELAGENS, PELO, PELO_ESCURO, TOM } from '../arte/pelagens';
import { criarPincel } from '../arte/pincel';
import type { Pincel } from '../arte/pincel';
import { capsula, circulo, TelaIndexada } from '../arte/tela-indexada';
import { zonaCentro } from '../conteudo/biblioteca';
import type { Gesto, TipoDeObjeto } from '../conteudo/esquemas';
import { RESOLUCAO } from '../interface/escala';

export const TEXTURA = {
  chao: 'chao-do-centro', jogador: 'jogador', coordenadora: 'coordenadora', cachorroNoMapa: 'cachorro-no-mapa',
  marcador: 'marcador', cenarioDoCaso: 'cenario-do-caso', voluntario: 'voluntario',
  equipe: 'equipe', colega: 'colega'
} as const;

const ESCALA_NO_MAPA = 0.66;
const GESTOS: readonly Gesto[] = ['parado', 'andando', 'falando', 'gritando', 'abaixando', 'agachado', 'oferecendo', 'alcancando'];

export const quadroDoGesto = (gesto: Gesto, passo = 0): string => `${gesto}-${passo}`;
export const texturaDoObjeto = (tipo: TipoDeObjeto): string => `objeto-${tipo}`;
export const quadroDaPessoa = (direcao: Direcao, passo: number): string => `${direcao}-${passo}`;

export function registrarTexturas(texturas: Textures.TextureManager): void {
  registrar(texturas, TEXTURA.chao, zonaCentro.colunas * TILE, zonaCentro.linhas * TILE, pincel => pintarChao(pincel, zonaCentro));
  registrar(texturas, TEXTURA.cenarioDoCaso, RESOLUCAO.largura, RESOLUCAO.altura, pintarCenarioDoCaso);
  registrar(texturas, TEXTURA.marcador, 9, 14, pintarMarcador);
  Object.entries(OBJETOS).forEach(([tipo, { largura, altura, desenhar }]) =>
    registrar(texturas, texturaDoObjeto(tipo as TipoDeObjeto), largura, altura, desenhar)
  );
  registrarPessoa(texturas, TEXTURA.jogador, CORES.jogador);
  registrarPessoa(texturas, TEXTURA.coordenadora, CORES.coordenadora);
  registrarPessoaEmCena(texturas, TEXTURA.voluntario, CORES.jogador);
  registrarPessoaEmCena(texturas, TEXTURA.equipe, CORES.coordenadora);
  registrarPessoaEmCena(texturas, TEXTURA.colega, CORES.colega);
  registrarCachorroNoMapa(texturas);
}

function criarTextura(texturas: Textures.TextureManager, chave: string, largura: number, altura: number): Textures.CanvasTexture {
  const textura = texturas.createCanvas(chave, largura, altura);
  if (!textura) throw new Error(`Não foi possível criar a textura "${chave}"`);
  return textura;
}

function registrar(texturas: Textures.TextureManager, chave: string, largura: number, altura: number, desenhar: (pincel: Pincel) => void): void {
  const textura = criarTextura(texturas, chave, largura, altura);
  desenhar(criarPincel(textura.getContext()));
  textura.refresh();
}

function registrarPessoa(texturas: Textures.TextureManager, chave: string, cores: CoresDaPessoa): void {
  const { largura, altura } = TAMANHO_NO_MAPA;
  const textura = criarTextura(texturas, chave, largura * DIRECOES.length * QUADROS_POR_DIRECAO, altura);
  const pincel = criarPincel(textura.getContext());
  DIRECOES.forEach((direcao, linha) => {
    for (let passo = 0; passo < QUADROS_POR_DIRECAO; passo++) {
      const origemX = (linha * QUADROS_POR_DIRECAO + passo) * largura;
      desenharPessoaNoMapa(pincel, origemX, direcao, passo, cores);
      textura.add(quadroDaPessoa(direcao, passo), 0, origemX, 0, largura, altura);
    }
  });
  textura.refresh();
}

function registrarPessoaEmCena(texturas: Textures.TextureManager, chave: string, cores: CoresDaPessoa): void {
  const { largura, altura } = TAMANHO_EM_CENA;
  const quadros = GESTOS.flatMap(gesto => Array.from({ length: gesto === 'andando' ? PASSOS_DA_CAMINHADA : 1 }, (_, passo) => ({ gesto, passo })));
  const textura = criarTextura(texturas, chave, largura * quadros.length, altura);
  quadros.forEach(({ gesto, passo }, indice) => {
    desenharPessoaEmCena(textura.getContext(), indice * largura, gesto, passo, cores);
    textura.add(quadroDoGesto(gesto, passo), 0, indice * largura, 0, largura, altura);
  });
  textura.refresh();
}

function registrarCachorroNoMapa(texturas: Textures.TextureManager): void {
  const tela = new TelaIndexada(30, 21, ESCALA_NO_MAPA);
  [8, 10, 17, 19].forEach(x => tela.pintar([capsula({ x, y: 13 }, 1, { x, y: 17 }, 1)], PELO_ESCURO));
  tela.pintar([capsula({ x: 6, y: 11 }, 1.2, { x: 5, y: 16 }, 0.8)], PELO);
  tela.pintar([capsula({ x: 9, y: 11 }, 3.4, { x: 17, y: 11 }, 3.6)], PELO);
  tela.pintar([circulo({ x: 21, y: 8 }, 3.6), capsula({ x: 23, y: 9 }, 2, { x: 26, y: 10 }, 1.3)], PELO, () => true);
  tela.pintar([capsula({ x: 20, y: 5 }, 1.4, { x: 15, y: 6 }, 0.6)], PELO_ESCURO, () => true);
  tela.bloco(22, 7, 1, 2, TOM.PUPILA);
  tela.bloco(27, 9, 1, 1, TOM.FOCINHO);
  tela.bloco(24, 11, 3, 1, TOM.CREME);
  const textura = criarTextura(texturas, TEXTURA.cachorroNoMapa, tela.largura, tela.altura);
  tela.desenharEm(textura.getContext(), PELAGENS.caramelo);
  textura.refresh();
}

function pintarMarcador({ retangulo }: Pincel): void {
  retangulo(0, 0, 9, 14, '#2b1d1a');
  retangulo(1, 1, 7, 12, '#f7c65b');
  retangulo(4, 3, 2, 5, '#2b1d1a');
  retangulo(4, 10, 2, 2, '#2b1d1a');
}
