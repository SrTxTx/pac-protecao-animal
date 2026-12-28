import { criarRampa, escolherNaRampa, lerCor, TelaColorida } from './tela-colorida';
import type { Cor } from './tela-colorida';

const LATARIA = criarRampa('#3a1420', '#641f2a', '#943036', '#c14a3f', '#e57a52', '#ffc07e', '#fff0c0');
const VIDRO = criarRampa('#241c38', '#3f3a5e', '#75688a', '#c79a94', '#ffd79a');
const BORRACHA = criarRampa('#0f0b16', '#1e1826', '#322a38', '#4c4048');
const METAL = criarRampa('#4a4450', '#857a80', '#c9b8a4', '#fff0cf');
const FRESTA = lerCor('#2a0f1a');
const FAROL = lerCor('#fff3c0');
const LANTERNA = lerCor('#ff6a4d');
const SOMBRA_INTERNA = lerCor('#140e1e');

export const CARRO = { largura: 232, altura: 96 };
const RODAS = [46, 184];
const RODA = { y: 77, raio: 19, calota: 9 };
const FUNDO = 76;
const CINTURA = 40;
const CABINE = { topo: 6, base: [44, 190], teto: [74, 156], coluna: 114 };

export function pintarCarroDoCaso(): TelaColorida {
  const tela = new TelaColorida(CARRO.largura, CARRO.altura);
  tela.preencher(escolherCorDaCabine, { x: 0, y: CABINE.topo, largura: CARRO.largura, altura: CINTURA - CABINE.topo });
  tela.preencher(escolherCorDaLataria, { x: 0, y: CINTURA, largura: CARRO.largura, altura: FUNDO - CINTURA });
  RODAS.forEach(x => pintarRoda(tela, x));
  tela.retangulo({ x: CARRO.largura - 6, y: 48, largura: 5, altura: 7 }, FAROL);
  tela.retangulo({ x: 2, y: 48, largura: 4, altura: 8 }, LANTERNA);
  return tela;
}

function limitesDaCabine(y: number): readonly [number, number] {
  const avanco = (y - CABINE.topo) / (CINTURA - CABINE.topo);
  const [esquerda = 0, direita = 0] = CABINE.base;
  const [tetoEsquerdo = 0, tetoDireito = 0] = CABINE.teto;
  return [tetoEsquerdo + (esquerda - tetoEsquerdo) * avanco, tetoDireito + (direita - tetoDireito) * avanco];
}

function escolherCorDaCabine(x: number, y: number): Cor | undefined {
  const [inicio, fim] = limitesDaCabine(y);
  if (x < inicio || x > fim) return undefined;
  const moldura = y < CABINE.topo + 4 || x < inicio + 5 || x > fim - 5 || Math.abs(x - CABINE.coluna) < 3;
  if (moldura) return escolherNaRampa(LATARIA, 0.42 + (y < CABINE.topo + 2 ? 0.4 : 0) + (x > fim - 3 ? 0.36 : 0), x, y);
  const reflexo = (x - y) % 44 < 9 ? 0.3 : 0;
  return escolherNaRampa(VIDRO, 0.2 + (x / CARRO.largura) * 0.4 + reflexo - (y - CABINE.topo) / 160, x, y);
}

function escolherCorDaLataria(x: number, y: number): Cor | undefined {
  const canto = Math.max(0, 7 - (y - CINTURA)) + Math.max(0, y - FUNDO + 6);
  if (x < canto || x >= CARRO.largura - canto) return undefined;
  const naRoda = RODAS.some(roda => Math.hypot(x - roda, y - RODA.y) < RODA.raio + 4);
  if (naRoda) return SOMBRA_INTERNA;
  const fresta = [CABINE.coluna, 62, 166].some(porta => x === porta) && y < FUNDO - 6;
  if (fresta || y === FUNDO - 6) return FRESTA;
  const macaneta = y >= 50 && y < 53 && [98, 150].some(inicio => x >= inicio && x < inicio + 9);
  if (macaneta) return escolherNaRampa(METAL, 0.9, x, y);
  const luz = y < CINTURA + 3 ? 0.46 : y === CINTURA + 9 ? 0.2 : 0;
  return escolherNaRampa(LATARIA, 0.46 + luz + (x / CARRO.largura) * 0.22 - ((y - CINTURA) / (FUNDO - CINTURA)) * 0.36 + (x > CARRO.largura - 4 ? 0.3 : 0), x, y);
}

function pintarRoda(tela: TelaColorida, centro: number): void {
  const { y: meio, raio, calota } = RODA;
  tela.preencher((x, y) => {
    const distancia = Math.hypot(x - centro, y - meio);
    if (distancia > raio) return undefined;
    const luz = (x - centro - (y - meio)) / raio;
    if (distancia > calota + 1) return escolherNaRampa(BORRACHA, 0.35 + luz * 0.3, x, y);
    return distancia > calota ? SOMBRA_INTERNA : escolherNaRampa(METAL, distancia < 3 ? 0.2 : 0.5 + luz * 0.4, x, y);
  }, { x: centro - raio, y: meio - raio, largura: raio * 2 + 1, altura: raio * 2 });
}
