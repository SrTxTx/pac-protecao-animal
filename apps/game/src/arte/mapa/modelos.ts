import type { TipoDeObjeto } from '../../conteudo/esquema-da-zona';
import { misturarCores, TelaColorida } from '../tela-colorida';
import { CASA_AMARELA, CASA_AZUL, CASA_ROSA, CASA_VERDE, pintarCasa, pintarCoreto, pintarMuro, pintarSede } from './construcoes';
import { CHAPA_AZUL, CHAPA_VERDE, CHAPA_VERMELHA, DOURADO } from './cores';
import { pintarAlambrado, pintarCaixaDagua, pintarCaminhao, pintarCarro, pintarConteiner, pintarFabrica, pintarGalpao, pintarPaletes, pintarTambores, pintarVagao } from './industria';
import { pintarBalanco, pintarBarco, pintarCerca, pintarCercaLateral, pintarChafariz, pintarEscorregador, pintarGol, pintarHorta, pintarLixeira, pintarMesa, pintarQuiosque, pintarVaral } from './lazer';
import { pintarTendaDaAdocao } from './tenda-da-adocao';
import { LOJA_AMARELA, LOJA_AZUL, LOJA_ROSA, pintarLoja, pintarPontoDeOnibus } from './lojas';
import { pintarIgreja, pintarMarcoZero, pintarMuseu, pintarPilar } from './marcos-da-cidade';
import { pintarBanco, pintarPlaca, pintarPoste } from './mobiliario';
import { pintarAraucaria, pintarPedra, pintarTaboa, pintarTronco } from './natureza';
import { COPA_DE_IPE, COPA_VERDE, pintarArbusto, pintarArvore, pintarCanteiro, pintarPalmeira } from './vegetacao';

export interface ModeloDeObjeto {
  readonly largura: number;
  readonly altura: number;
  readonly base: { readonly recuo: number; readonly largura: number; readonly altura: number };
  readonly balanco?: number;
  pintar(tela: TelaColorida): void;
}

const BASE_DA_ARVORE = { recuo: 42, largura: 20, altura: 12 };
const BASE_DA_CASA = { recuo: 8, largura: 184, altura: 68 };
const CASA = { largura: 200, altura: 168, base: BASE_DA_CASA };
const LOJA = { largura: 160, altura: 150, base: { recuo: 4, largura: 152, altura: 70 } };
const CONTEINER = { largura: 104, altura: 56, base: { recuo: 0, largura: 104, altura: 32 } };
const CARRO = { largura: 90, altura: 45, base: { recuo: 4, largura: 82, altura: 18 } };
const SEM_BORDA_DOURADA: ReadonlySet<TipoDeObjeto> = new Set(['muro', 'cerca', 'cercaLateral', 'alambrado']);

export const MODELOS: Readonly<Record<TipoDeObjeto, ModeloDeObjeto>> = {
  igreja: { largura: 288, altura: 330, base: { recuo: 10, largura: 268, altura: 104 }, pintar: pintarIgreja },
  museu: { largura: 352, altura: 170, base: { recuo: 6, largura: 340, altura: 76 }, pintar: pintarMuseu },
  marcoZero: { largura: 64, altura: 44, base: { recuo: 2, largura: 60, altura: 24 }, pintar: pintarMarcoZero },
  pilar: { largura: 40, altura: 83, base: { recuo: 0, largura: 40, altura: 14 }, pintar: pintarPilar },
  palmeira: { largura: 92, altura: 156, base: { recuo: 38, largura: 16, altura: 10 }, balanco: 2, pintar: pintarPalmeira },
  sede: { largura: 256, altura: 176, base: { recuo: 8, largura: 240, altura: 68 }, pintar: pintarSede },
  casaAzul: { ...CASA, pintar: tela => pintarCasa(tela, CASA_AZUL) },
  casaRosa: { ...CASA, pintar: tela => pintarCasa(tela, CASA_ROSA) },
  casaVerde: { ...CASA, pintar: tela => pintarCasa(tela, CASA_VERDE) },
  casaAmarela: { ...CASA, pintar: tela => pintarCasa(tela, CASA_AMARELA) },
  lojaAmarela: { ...LOJA, pintar: tela => pintarLoja(tela, LOJA_AMARELA) },
  lojaAzul: { ...LOJA, pintar: tela => pintarLoja(tela, LOJA_AZUL) },
  lojaRosa: { ...LOJA, pintar: tela => pintarLoja(tela, LOJA_ROSA) },
  pontoDeOnibus: { largura: 96, altura: 72, base: { recuo: 6, largura: 84, altura: 16 }, pintar: pintarPontoDeOnibus },
  galpao: { largura: 288, altura: 170, base: { recuo: 4, largura: 280, altura: 80 }, pintar: pintarGalpao },
  fabrica: { largura: 240, altura: 250, base: { recuo: 4, largura: 232, altura: 90 }, pintar: pintarFabrica },
  conteinerVermelho: { ...CONTEINER, pintar: tela => pintarConteiner(tela, CHAPA_VERMELHA) },
  conteinerAzul: { ...CONTEINER, pintar: tela => pintarConteiner(tela, CHAPA_AZUL) },
  conteinerVerde: { ...CONTEINER, pintar: tela => pintarConteiner(tela, CHAPA_VERDE) },
  caixaDagua: { largura: 72, altura: 154, base: { recuo: 10, largura: 52, altura: 18 }, pintar: pintarCaixaDagua },
  tambores: { largura: 44, altura: 42, base: { recuo: 2, largura: 40, altura: 18 }, pintar: pintarTambores },
  paletes: { largura: 48, altura: 34, base: { recuo: 0, largura: 48, altura: 18 }, pintar: pintarPaletes },
  vagao: { largura: 176, altura: 72, base: { recuo: 0, largura: 176, altura: 30 }, pintar: pintarVagao },
  alambrado: { largura: 32, altura: 46, base: { recuo: 0, largura: 32, altura: 10 }, pintar: pintarAlambrado },
  caminhao: { largura: 132, altura: 70, base: { recuo: 2, largura: 128, altura: 24 }, pintar: pintarCaminhao },
  carroVermelho: { ...CARRO, pintar: tela => pintarCarro(tela, CHAPA_VERMELHA) },
  carroAzul: { ...CARRO, pintar: tela => pintarCarro(tela, CHAPA_AZUL) },
  escorregador: { largura: 86, altura: 70, base: { recuo: 6, largura: 76, altura: 18 }, pintar: pintarEscorregador },
  balanco: { largura: 96, altura: 66, base: { recuo: 4, largura: 88, altura: 16 }, pintar: pintarBalanco },
  gol: { largura: 80, altura: 46, base: { recuo: 0, largura: 80, altura: 10 }, pintar: pintarGol },
  tendaDaAdocao: { largura: 128, altura: 104, base: { recuo: 6, largura: 116, altura: 26 }, pintar: pintarTendaDaAdocao },
  quiosque: { largura: 128, altura: 112, base: { recuo: 14, largura: 100, altura: 34 }, pintar: pintarQuiosque },
  mesa: { largura: 64, altura: 34, base: { recuo: 2, largura: 60, altura: 16 }, pintar: pintarMesa },
  barco: { largura: 84, altura: 36, base: { recuo: 4, largura: 76, altura: 18 }, pintar: pintarBarco },
  varal: { largura: 96, altura: 52, base: { recuo: 0, largura: 96, altura: 8 }, pintar: pintarVaral },
  horta: { largura: 72, altura: 40, base: { recuo: 0, largura: 72, altura: 32 }, pintar: pintarHorta },
  cerca: { largura: 32, altura: 28, base: { recuo: 0, largura: 32, altura: 10 }, pintar: pintarCerca },
  cercaLateral: { largura: 9, altura: 172, base: { recuo: 0, largura: 9, altura: 148 }, pintar: pintarCercaLateral },
  lixeira: { largura: 18, altura: 26, base: { recuo: 1, largura: 16, altura: 10 }, pintar: pintarLixeira },
  chafariz: { largura: 112, altura: 70, base: { recuo: 4, largura: 104, altura: 34 }, pintar: pintarChafariz },
  araucaria: { largura: 120, altura: 178, base: { recuo: 52, largura: 16, altura: 10 }, balanco: 1, pintar: pintarAraucaria },
  pedra: { largura: 46, altura: 31, base: { recuo: 2, largura: 42, altura: 16 }, pintar: pintarPedra },
  taboa: { largura: 40, altura: 46, base: { recuo: 6, largura: 26, altura: 8 }, balanco: 2, pintar: pintarTaboa },
  tronco: { largura: 76, altura: 28, base: { recuo: 2, largura: 72, altura: 14 }, pintar: pintarTronco },
  muro: { largura: 32, altura: 48, base: { recuo: 0, largura: 32, altura: 16 }, pintar: pintarMuro },
  coreto: { largura: 128, altura: 131, base: { recuo: 8, largura: 112, altura: 48 }, pintar: pintarCoreto },
  arvore: { largura: 104, altura: 116, base: BASE_DA_ARVORE, balanco: 2, pintar: tela => pintarArvore(tela, COPA_VERDE, 5) },
  ipe: { largura: 104, altura: 116, base: BASE_DA_ARVORE, balanco: 2, pintar: tela => pintarArvore(tela, COPA_DE_IPE, 17) },
  banco: { largura: 56, altura: 30, base: { recuo: 2, largura: 52, altura: 12 }, pintar: pintarBanco },
  canteiro: { largura: 60, altura: 36, base: { recuo: 0, largura: 60, altura: 22 }, pintar: pintarCanteiro },
  poste: { largura: 20, altura: 88, base: { recuo: 6, largura: 8, altura: 8 }, pintar: pintarPoste },
  placa: { largura: 36, altura: 44, base: { recuo: 12, largura: 12, altura: 8 }, pintar: pintarPlaca },
  arbusto: { largura: 42, altura: 32, base: { recuo: 4, largura: 34, altura: 14 }, balanco: 1, pintar: pintarArbusto }
};

export function pintarModelo(tipo: TipoDeObjeto): TelaColorida {
  const { largura, altura, pintar } = MODELOS[tipo];
  const tela = new TelaColorida(largura, altura);
  pintar(tela);
  if (!SEM_BORDA_DOURADA.has(tipo)) dourarBorda(tela);
  return tela;
}

function dourarBorda(tela: TelaColorida): void {
  const bordas: (readonly [number, number])[] = [];
  for (let y = 0; y < tela.altura; y++)
    for (let x = 0; x < tela.largura; x++) if (tela.lerCor(x, y) && !(tela.lerCor(x - 1, y) && tela.lerCor(x, y - 1))) bordas.push([x, y]);
  bordas.forEach(([x, y]) => tela.pintar(x, y, misturarCores(tela.lerCor(x, y) ?? DOURADO, DOURADO, 0.6)));
}

export function balancar(tela: TelaColorida, amplitude: number, fase: number): TelaColorida {
  const balancada = new TelaColorida(tela.largura, tela.altura);
  for (let y = 0; y < tela.altura; y++) {
    const altura = 1 - y / tela.altura;
    const desvio = Math.round(Math.sin(fase + y / 19) * amplitude * altura ** 0.7 * (altura > 0.3 ? 1 : 0));
    for (let x = 0; x < tela.largura; x++) {
      const cor = tela.lerCor(x - desvio, y);
      if (cor) balancada.pintar(x, y, cor);
    }
  }
  return balancada;
}
