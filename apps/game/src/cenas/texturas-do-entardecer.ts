import type { Textures } from 'phaser';
import { pintarBeiraDosTrilhos, pintarCeu, pintarGalpao, pintarGrupoDoIpe, pintarMargemSobAPonte, pintarPaisagem, pintarPaisagemDaIndustria, pintarPaisagemDoBairro, pintarPaisagemDoRio, pintarPatio, pintarPrimeiroPlano, pintarPrimeiroPlanoDoBairro, pintarTrilha, QUANTIDADE_DE_GRUPOS_DO_IPE } from '../arte/entardecer/camadas';
import { pintarNuvens } from '../arte/entardecer/ceu';
import { pintarHalo, pintarRaios } from '../arte/entardecer/luz';
import { criarPincel } from '../arte/pincel';
import type { Pincel } from '../arte/pincel';
import type { TelaColorida } from '../arte/tela-colorida';
import type { IdDaZona } from '../conteudo/esquema-da-zona';
import type { NomeDoCenario } from '../conteudo/esquemas';
import { criarTextura, registrarTela, TEXTURA, texturaDaPaisagem, texturaDoIpe, texturaDoPrimeiroPlano, texturaDosRaios } from './texturas';

type Recorte = readonly [x: number, y: number, largura: number, altura: number, cor: string];

const PETALA: readonly Recorte[] = [[0, 1, 4, 2, '#fbc93f'], [1, 0, 2, 1, '#ffe573'], [0, 2, 2, 1, '#e8a42f'], [6, 0, 2, 3, '#ffe573'], [7, 1, 1, 2, '#e8a42f']];
const PASSARO: readonly Recorte[] = [[0, 0, 2, 1, '#3a2c4a'], [2, 1, 2, 1, '#3a2c4a'], [4, 2, 1, 1, '#3a2c4a'], [5, 1, 2, 1, '#3a2c4a'], [7, 0, 2, 1, '#3a2c4a'], [10, 2, 3, 1, '#3a2c4a'], [13, 1, 1, 1, '#3a2c4a'], [14, 2, 3, 1, '#3a2c4a']];

interface Cenario {
  readonly paisagem: string;
  readonly primeiroPlano: string;
  readonly temIpe: boolean;
}

interface PinturaDoCenario {
  readonly temIpe: boolean;
  pintarFundo(): TelaColorida;
  pintarFrente(): TelaColorida;
}

const PINTURAS: Readonly<Record<NomeDoCenario, PinturaDoCenario>> = {
  centro: { temIpe: true, pintarFundo: pintarPaisagem, pintarFrente: pintarPrimeiroPlano },
  bairro: { temIpe: true, pintarFundo: pintarPaisagemDoBairro, pintarFrente: pintarPrimeiroPlanoDoBairro },
  trilha: { temIpe: true, pintarFundo: pintarPaisagemDoRio, pintarFrente: pintarTrilha },
  ponte: { temIpe: false, pintarFundo: pintarPaisagemDoRio, pintarFrente: pintarMargemSobAPonte },
  galpao: { temIpe: false, pintarFundo: pintarPaisagemDaIndustria, pintarFrente: pintarGalpao },
  trilhos: { temIpe: false, pintarFundo: pintarPaisagemDaIndustria, pintarFrente: pintarBeiraDosTrilhos },
  patio: { temIpe: false, pintarFundo: pintarPaisagemDaIndustria, pintarFrente: pintarPatio }
};
const CENARIO_DA_ZONA: Readonly<Record<IdDaZona, NomeDoCenario>> = { centro: 'centro', bairro: 'bairro', beira: 'trilha', industrial: 'patio' };

export const cenarioDaZona = (zonaId: IdDaZona): NomeDoCenario => CENARIO_DA_ZONA[zonaId];

export function prepararCenario(texturas: Textures.TextureManager, nome: NomeDoCenario): Cenario {
  const { temIpe, pintarFundo, pintarFrente } = PINTURAS[nome];
  const cenario = { paisagem: texturaDaPaisagem(nome), primeiroPlano: texturaDoPrimeiroPlano(nome), temIpe };
  if (texturas.exists(cenario.paisagem)) return cenario;
  registrarTela(texturas, cenario.paisagem, pintarFundo());
  registrarTela(texturas, cenario.primeiroPlano, pintarFrente());
  return cenario;
}

export function registrarEntardecer(texturas: Textures.TextureManager): void {
  registrarTela(texturas, TEXTURA.ceu, pintarCeu());
  registrarTela(texturas, TEXTURA.nuvensAltas, pintarNuvens(3, 0.52));
  registrarTela(texturas, TEXTURA.nuvensBaixas, pintarNuvens(11, 0.57));
  registrarTela(texturas, TEXTURA.halo, pintarHalo());
  for (let grupo = 0; grupo < QUANTIDADE_DE_GRUPOS_DO_IPE; grupo++) registrarTela(texturas, texturaDoIpe(grupo), pintarGrupoDoIpe(grupo));
  [2, 5].forEach((semente, indice) => registrarTela(texturas, texturaDosRaios(indice), pintarRaios(semente)));
  registrarDetalhe(texturas, TEXTURA.petala, PETALA, { largura: 5, altura: 3 });
  registrarDetalhe(texturas, TEXTURA.passaro, PASSARO, { largura: 9, altura: 3 });
  registrarDetalhe(texturas, TEXTURA.poeira, [[0, 0, 2, 2, '#ffe9a9']], { largura: 2, altura: 2 });
}

function registrarDetalhe(texturas: Textures.TextureManager, chave: string, recortes: readonly Recorte[], quadro: { largura: number; altura: number }): void {
  const largura = Math.max(...recortes.map(([x, , extensao]) => x + extensao));
  const textura = criarTextura(texturas, chave, largura, quadro.altura);
  const pincel: Pincel = criarPincel(textura.getContext());
  recortes.forEach(([x, y, extensao, altura, cor]) => pincel.retangulo(x, y, extensao, altura, cor));
  for (let inicio = 0, indice = 0; inicio < largura; inicio += quadro.largura, indice++)
    textura.add(indice, 0, inicio, 0, Math.min(quadro.largura, largura - inicio), quadro.altura);
  textura.refresh();
}
