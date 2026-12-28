import { TelaColorida } from '../tela-colorida';
import { pintarBeiraDaTrilha } from './beira-da-trilha';
import { pintarCalcada } from './calcada';
import { pintarCeu } from './ceu';
import { pintarCercaDeTabuas } from './cerca-de-tabuas';
import { AO_AR_LIVRE, DENTRO_DO_GALPAO, pintarChaoDeConcreto } from './chao-de-concreto';
import { pintarChaoDeTerra } from './chao-de-terra';
import { pintarCidade, pintarVizinhanca } from './cidade';
import { CALCADA, MUNDO } from './composicao';
import { IPE, MATA, pintarCopa, pintarGalho, pintarRelva, pintarTronco } from './folhagem';
import type { Copa } from './folhagem';
import { pintarGalpaoPorDentro } from './galpao-por-dentro';
import { pintarIndustriaAoLonge } from './industria-ao-longe';
import { pintarMorros } from './morros';
import { pintarMuro } from './muro';
import { pintarPatioDeConteineres } from './patio-de-conteineres';
import { pintarPonte } from './ponte';
import { pintarRio } from './rio';
import { pintarTrilhos } from './trilhos';

type GrupoDeCopas = readonly Copa[];

const COPAS_DO_IPE: readonly GrupoDeCopas[] = [
  [{ x: 88, y: 212, raio: 40 }, { x: 150, y: 186, raio: 46 }, { x: 206, y: 218, raio: 36 }],
  [{ x: 116, y: 176, raio: 34 }, { x: 178, y: 214, raio: 34 }, { x: 62, y: 238, raio: 27 }],
  [{ x: 134, y: 222, raio: 30 }, { x: 222, y: 244, raio: 22 }, { x: 190, y: 178, raio: 25 }]
];
const ARVORES: GrupoDeCopas = [{ x: 442, y: 330, raio: 24 }, { x: 462, y: 342, raio: 18 }, { x: 612, y: 312, raio: 32 }, { x: 640, y: 332, raio: 24 }, { x: 706, y: 296, raio: 44 }];
const ARVORES_DO_BAIRRO: GrupoDeCopas = [{ x: 424, y: 326, raio: 22 }, { x: 532, y: 318, raio: 28 }, { x: 548, y: 338, raio: 18 }, { x: 690, y: 306, raio: 36 }];
const ARVORES_DA_TRILHA: GrupoDeCopas = [{ x: 560, y: 306, raio: 34 }, { x: 590, y: 328, raio: 26 }, { x: 690, y: 286, raio: 48 }, { x: 650, y: 326, raio: 28 }];
const novaTela = (): TelaColorida => new TelaColorida(MUNDO.largura, MUNDO.altura);

export function pintarPaisagem(): TelaColorida {
  const tela = novaTela();
  pintarMorros(tela);
  pintarCidade(tela);
  ARVORES.forEach(({ x, y, raio }) => pintarTronco(tela, x, y, CALCADA, raio / 5));
  ARVORES.forEach((copa, indice) => pintarCopa(tela, copa, MATA, indice + 40));
  return tela;
}

export function pintarPaisagemDoBairro(): TelaColorida {
  const tela = novaTela();
  pintarMorros(tela);
  pintarVizinhanca(tela);
  ARVORES_DO_BAIRRO.forEach(({ x, y, raio }) => pintarTronco(tela, x, y, CALCADA, raio / 5));
  ARVORES_DO_BAIRRO.forEach((copa, indice) => pintarCopa(tela, copa, MATA, indice + 70));
  return tela;
}

export function pintarGrupoDoIpe(indice: number): TelaColorida {
  const tela = novaTela();
  if (indice === 0) pintarMadeiraDoIpe(tela);
  COPAS_DO_IPE[indice]?.forEach((copa, posicao) => pintarCopa(tela, copa, IPE, indice * 10 + posicao));
  return tela;
}

function pintarMadeiraDoIpe(tela: TelaColorida): void {
  pintarTronco(tela, 142, 232, CALCADA, 13);
  pintarGalho(tela, { x: 142, y: 250, raio: 4 }, { x: 206, y: 214, raio: 2 });
  pintarGalho(tela, { x: 142, y: 256, raio: 4 }, { x: 80, y: 216, raio: 2 });
}

export function pintarPrimeiroPlano(): TelaColorida {
  const tela = novaTela();
  pintarRelva(tela, 286);
  pintarCalcada(tela);
  pintarMuro(tela);
  return tela;
}

export function pintarPrimeiroPlanoDoBairro(): TelaColorida {
  const tela = novaTela();
  pintarRelva(tela, 0);
  pintarCalcada(tela);
  pintarCercaDeTabuas(tela);
  return tela;
}

export function pintarPaisagemDoRio(): TelaColorida {
  const tela = novaTela();
  pintarMorros(tela);
  pintarRio(tela);
  return tela;
}

export function pintarTrilha(): TelaColorida {
  const tela = novaTela();
  ARVORES_DA_TRILHA.forEach(({ x, y, raio }) => pintarTronco(tela, x, y, CALCADA, raio / 5));
  ARVORES_DA_TRILHA.forEach((copa, indice) => pintarCopa(tela, copa, MATA, indice + 110));
  pintarRelva(tela, 0, CALCADA, 18);
  pintarChaoDeTerra(tela);
  pintarBeiraDaTrilha(tela);
  return tela;
}

export function pintarMargemSobAPonte(): TelaColorida {
  const tela = novaTela();
  pintarPonte(tela);
  pintarRelva(tela, 90, CALCADA, 15);
  pintarChaoDeTerra(tela);
  return tela;
}

export function pintarPaisagemDaIndustria(): TelaColorida {
  const tela = novaTela();
  pintarMorros(tela);
  pintarIndustriaAoLonge(tela);
  return tela;
}

export function pintarGalpao(): TelaColorida {
  const tela = novaTela();
  pintarChaoDeConcreto(tela, DENTRO_DO_GALPAO);
  pintarGalpaoPorDentro(tela);
  return tela;
}

export function pintarPatio(): TelaColorida {
  const tela = novaTela();
  pintarChaoDeConcreto(tela, AO_AR_LIVRE);
  pintarPatioDeConteineres(tela);
  return tela;
}

export function pintarBeiraDosTrilhos(): TelaColorida {
  const tela = novaTela();
  pintarRelva(tela, 270, CALCADA, 16);
  pintarChaoDeTerra(tela);
  pintarTrilhos(tela);
  return tela;
}

export { pintarCeu };
export const QUANTIDADE_DE_GRUPOS_DO_IPE = COPAS_DO_IPE.length;
