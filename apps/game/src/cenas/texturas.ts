import type { Textures } from 'phaser';
import { pintarCaixaDeTransporte } from '../arte/mapa/caixa-de-transporte';
import { pintarClarao, pintarPombos, POMBO } from '../arte/mapa/enfeites';
import { COLUNAS_DA_FOLHA, localizarNaFolha } from '../arte/mapa/folha-de-quadros';
import { DIRECOES, pintarQuadrosDaPessoa, QUADROS_POR_DIRECAO } from '../arte/mapa/pessoa-no-mapa';
import type { Direcao } from '../arte/mapa/pessoa-no-mapa';
import { APARENCIAS_DAS_PESSOAS } from '../arte/pessoa-aparencia';
import type { AparenciaDaPessoa } from '../arte/pessoa-aparencia';
import { desenharCoracao } from '../arte/cartao-do-desafio';
import { criarPincel } from '../arte/pincel';
import { pintarCarroDoCaso } from '../arte/carro-do-caso';
import { NINHADA, pintarNinhada } from '../arte/ninhada';
import { pintarPlacaDeProcura } from '../arte/placa-de-procura';
import { pintarCamaDePapelao, pintarCasinha, pintarTigelaCheia, pintarTigelaSeca } from '../arte/terreno-do-caso';
import type { TelaColorida } from '../arte/tela-colorida';
import type { IdDaZona, TipoDeObjeto } from '../conteudo/esquema-da-zona';
import type { NomeDoCenario } from '../conteudo/esquemas';
import { registrarEntardecer } from './texturas-do-entardecer';

export const TEXTURA = {
  jogador: 'jogador-no-mapa', coordenadora: 'coordenadora-no-mapa', tratadora: 'tratadora-no-mapa', equipe: 'equipe-no-mapa', colega: 'colega-no-mapa', caixaDeTransporte: 'caixa-de-transporte',
  marcador: 'marcador', setaDoObjetivo: 'seta-do-objetivo', bolinha: 'bolinha', coracao: 'coracao', pombo: 'pombo', clarao: 'clarao',
  ceu: 'ceu', nuvensAltas: 'nuvens-altas', nuvensBaixas: 'nuvens-baixas', halo: 'halo', petala: 'petala', poeira: 'poeira', passaro: 'passaro',
  casinha: 'casinha', tigelaSeca: 'tigela-seca', tigelaCheia: 'tigela-cheia', camaDePapelao: 'cama-de-papelao', carroDoCaso: 'carro-do-caso', placaDeProcura: 'placa-de-procura', ninhada: 'ninhada'
} as const;

export const TEXTURAS_DAS_FAMILIAS = ['familia0-no-mapa', 'familia1-no-mapa', 'familia2-no-mapa'] as const;
const MARCADOR = { largura: 18, altura: 28 };
const SETA = { lado: 36, direcoes: 16, ponta: 13, encontro: 0, cauda: -11, larguraDaPonta: 11, larguraDaHaste: 4, contorno: 2 };
const CORES_DA_SETA = { contorno: '#2f2029', miolo: '#f7c65b', luz: '#fff0b8', sombra: '#d9902f' };
const VIZINHANCA_DA_SETA = [-2, -1, 0, 1, 2].flatMap(dy => [-2, -1, 0, 1, 2].map(dx => [dx, dy] as const)).filter(([dx, dy]) => Math.hypot(dx, dy) <= SETA.contorno + 0.3);

export const texturaDoChao = (zonaId: IdDaZona): string => `chao-${zonaId}`;
export const texturaDaPaisagem = (cenario: NomeDoCenario): string => `paisagem-${cenario}`;
export const texturaDoPrimeiroPlano = (cenario: NomeDoCenario): string => `primeiro-plano-${cenario}`;
export const texturaDoIpe = (grupo: number): string => `ipe-${grupo}`;
export const texturaDoAnimal = (animalId: string): string => `animal-no-mapa-${animalId}`;
export const texturaDosRaios = (indice: number): string => `raios-${indice}`;
export const texturaDoObjeto = (tipo: TipoDeObjeto): string => `objeto-${tipo}`;
export const quadroDaPessoa = (direcao: Direcao, quadro: number): number => DIRECOES.indexOf(direcao) * QUADROS_POR_DIRECAO + quadro;
export const quadroDaSeta = (angulo: number): number => (Math.round((angulo / (Math.PI * 2)) * SETA.direcoes) + SETA.direcoes) % SETA.direcoes;

export function registrarTexturas(texturas: Textures.TextureManager): void {
  registrarMarcador(texturas);
  registrarSetaDoObjetivo(texturas);
  registrarCoracao(texturas);
  registrarPessoa(texturas, TEXTURA.jogador, APARENCIAS_DAS_PESSOAS.voluntario);
  registrarPessoa(texturas, TEXTURA.coordenadora, APARENCIAS_DAS_PESSOAS.coordenadora);
  registrarPessoa(texturas, TEXTURA.tratadora, APARENCIAS_DAS_PESSOAS.tratadora);
  registrarPessoa(texturas, TEXTURA.equipe, APARENCIAS_DAS_PESSOAS.equipe);
  registrarPessoa(texturas, TEXTURA.colega, APARENCIAS_DAS_PESSOAS.colega);
  registrarPessoa(texturas, TEXTURAS_DAS_FAMILIAS[0], APARENCIAS_DAS_PESSOAS.familia0);
  registrarPessoa(texturas, TEXTURAS_DAS_FAMILIAS[1], APARENCIAS_DAS_PESSOAS.familia1);
  registrarPessoa(texturas, TEXTURAS_DAS_FAMILIAS[2], APARENCIAS_DAS_PESSOAS.familia2);
  registrarBolinha(texturas);
  registrarTela(texturas, TEXTURA.caixaDeTransporte, pintarCaixaDeTransporte());
  registrarTela(texturas, TEXTURA.casinha, pintarCasinha());
  registrarTela(texturas, TEXTURA.tigelaSeca, pintarTigelaSeca());
  registrarTela(texturas, TEXTURA.tigelaCheia, pintarTigelaCheia());
  registrarTela(texturas, TEXTURA.camaDePapelao, pintarCamaDePapelao());
  registrarTela(texturas, TEXTURA.carroDoCaso, pintarCarroDoCaso());
  registrarTela(texturas, TEXTURA.placaDeProcura, pintarPlacaDeProcura());
  registrarTela(texturas, TEXTURA.ninhada, pintarNinhada(), NINHADA.largura);
  registrarTela(texturas, TEXTURA.pombo, pintarPombos(), POMBO.largura);
  registrarTela(texturas, TEXTURA.clarao, pintarClarao());
  registrarEntardecer(texturas);
}

export function criarTextura(texturas: Textures.TextureManager, chave: string, largura: number, altura: number): Textures.CanvasTexture {
  const textura = texturas.createCanvas(chave, largura, altura);
  if (!textura) throw new Error(`Não foi possível criar a textura "${chave}"`);
  return textura;
}

export function registrarFolha(texturas: Textures.TextureManager, chave: string, tela: TelaColorida, quadros: number): void {
  const [largura, altura] = [tela.largura / COLUNAS_DA_FOLHA, tela.altura / Math.ceil(quadros / COLUNAS_DA_FOLHA)];
  const textura = criarTextura(texturas, chave, tela.largura, tela.altura);
  tela.desenharEm(textura.getContext());
  for (let quadro = 0; quadro < quadros; quadro++) {
    const { coluna, linha } = localizarNaFolha(quadro);
    textura.add(quadro, 0, coluna * largura, linha * altura, largura, altura);
  }
  textura.refresh();
}

export function registrarTela(texturas: Textures.TextureManager, chave: string, tela: TelaColorida, larguraDoQuadro?: number): void {
  const textura = criarTextura(texturas, chave, tela.largura, tela.altura);
  tela.desenharEm(textura.getContext());
  if (larguraDoQuadro) dividirEmQuadros(textura, larguraDoQuadro);
  else textura.refresh();
}

function dividirEmQuadros(textura: Textures.CanvasTexture, largura: number): void {
  for (let quadro = 0; quadro * largura < textura.width; quadro++) textura.add(quadro, 0, quadro * largura, 0, largura, textura.height);
  textura.refresh();
}

function registrarPessoa(texturas: Textures.TextureManager, chave: string, aparencia: AparenciaDaPessoa): void {
  registrarFolha(texturas, chave, pintarQuadrosDaPessoa(aparencia), QUADROS_POR_DIRECAO * DIRECOES.length);
}

function registrarCoracao(texturas: Textures.TextureManager): void {
  const textura = criarTextura(texturas, TEXTURA.coracao, 18, 16);
  desenharCoracao(criarPincel(textura.getContext()), { x: 9, y: 8 }, '#ff7f96', 2);
  textura.refresh();
}

function registrarBolinha(texturas: Textures.TextureManager): void {
  const textura = criarTextura(texturas, TEXTURA.bolinha, 9, 9);
  const { disco } = criarPincel(textura.getContext());
  disco(4, 4, 4, '#2f2029');
  disco(4, 4, 3, '#e8453f');
  disco(3, 3, 1, '#ffd0b8');
  textura.refresh();
}

function registrarMarcador(texturas: Textures.TextureManager): void {
  const textura = criarTextura(texturas, TEXTURA.marcador, MARCADOR.largura, MARCADOR.altura);
  const { retangulo } = criarPincel(textura.getContext());
  retangulo(1, 0, 16, 28, '#2f2029');
  retangulo(0, 1, 18, 26, '#2f2029');
  retangulo(2, 2, 14, 24, '#f7c65b');
  retangulo(2, 2, 14, 3, '#fff0b8');
  retangulo(14, 5, 2, 21, '#d9902f');
  retangulo(7, 7, 4, 10, '#2f2029');
  retangulo(7, 20, 4, 4, '#2f2029');
  textura.refresh();
}

function registrarSetaDoObjetivo(texturas: Textures.TextureManager): void {
  const { lado, direcoes } = SETA;
  const textura = criarTextura(texturas, TEXTURA.setaDoObjetivo, lado * direcoes, lado);
  const { retangulo } = criarPincel(textura.getContext());
  for (let direcao = 0; direcao < direcoes; direcao++)
    for (let y = 0; y < lado; y++)
      for (let x = 0; x < lado; x++) {
        const cor = escolherCorDaSeta(x, y, (direcao / direcoes) * Math.PI * 2);
        if (cor) retangulo(direcao * lado + x, y, 1, 1, cor);
      }
  dividirEmQuadros(textura, lado);
}

function escolherCorDaSeta(x: number, y: number, angulo: number): string | undefined {
  const { contorno } = SETA;
  const pinta = (dx: number, dy: number): boolean => ficaNaSeta(x + dx, y + dy, angulo);
  if (pinta(0, 0)) {
    if (!pinta(0, -contorno)) return CORES_DA_SETA.luz;
    return pinta(0, contorno) ? CORES_DA_SETA.miolo : CORES_DA_SETA.sombra;
  }
  return VIZINHANCA_DA_SETA.some(([dx, dy]) => pinta(dx, dy)) ? CORES_DA_SETA.contorno : undefined;
}

function ficaNaSeta(x: number, y: number, angulo: number): boolean {
  const { lado, ponta, encontro, cauda, larguraDaPonta, larguraDaHaste } = SETA;
  const [dx, dy] = [x + 0.5 - lado / 2, y + 0.5 - lado / 2];
  const avanco = dx * Math.cos(angulo) + dy * Math.sin(angulo);
  const desvio = Math.abs(dy * Math.cos(angulo) - dx * Math.sin(angulo));
  const naPonta = avanco >= encontro && desvio <= (larguraDaPonta * (ponta - avanco)) / (ponta - encontro);
  const naHaste = avanco >= cauda && avanco < encontro && desvio <= larguraDaHaste;
  return naPonta || naHaste;
}
