import { ruido } from '../pincel';
import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa } from '../tela-colorida';
import type { Cor, TelaColorida } from '../tela-colorida';
import { CALCADA, HORIZONTE, MUNDO, SOL } from './composicao';
import { MATA } from './folhagem';

const TERRA = criarRampa('#2b2230', '#45323a', '#654842', '#8a6650', '#b58a62', '#dcb47c', '#f8dca0');
const PEDRAS = 150;
const TUFOS = 260;
const REGIAO = { x: 0, y: CALCADA, largura: MUNDO.largura, altura: MUNDO.altura - CALCADA };

export function pintarChaoDeTerra(tela: TelaColorida): void {
  tela.preencher(escolherCorDaTerra, REGIAO);
  for (let pedra = 0; pedra < PEDRAS; pedra++) pintarPedrinha(tela, pedra);
  for (let tufo = 0; tufo < TUFOS; tufo++) pintarTufo(tela, tufo);
}

const iluminarChao = (x: number, y: number): number => Math.exp(-(((x - SOL.x) / (60 + (y - CALCADA) * 0.9)) ** 2)) * (1 - ((y - CALCADA) / REGIAO.altura) * 0.4);
const sortearAltura = (semente: number, canal: number): number => CALCADA + 3 + ruido(semente, canal) ** 1.5 * (REGIAO.altura - 6);

function escolherCorDaTerra(x: number, y: number): Cor {
  const escala = 40 / (y - HORIZONTE);
  const sulco = ruidoEmCamadas((x - SOL.x) * escala * 0.12, y / 5, 3) - 0.5;
  const grao = (ruido(x, y) - 0.5) * 0.1;
  return escolherNaRampa(TERRA, 0.26 + iluminarChao(x, y) * 0.44 + sulco * 0.42 + grao, x, y);
}

function pintarPedrinha(tela: TelaColorida, semente: number): void {
  const x = Math.round(ruido(semente, 71) * MUNDO.largura);
  const y = Math.round(sortearAltura(semente, 72));
  const largura = 2 + Math.round(((y - CALCADA) / REGIAO.altura) * 5 + ruido(semente, 73) * 2);
  const claridade = 0.34 + iluminarChao(x, y) * 0.4;
  tela.retangulo({ x, y, largura, altura: Math.ceil(largura / 2) }, escolherNaRampa(TERRA, claridade, x, y, 0));
  tela.retangulo({ x: x + 1, y, largura: largura - 1, altura: 1 }, escolherNaRampa(TERRA, claridade + 0.3, x, y, 0));
}

function pintarTufo(tela: TelaColorida, semente: number): void {
  const lado = ruido(semente, 81) < 0.5 ? -1 : 1;
  const y = sortearAltura(semente, 82);
  const x = SOL.x + lado * (190 + ruido(semente, 83) * 230 - (y - CALCADA) * 0.3);
  const altura = 3 + ((y - CALCADA) / REGIAO.altura) * 7;
  for (let lamina = -2; lamina <= 2; lamina++)
    for (let passo = 0; passo < altura - Math.abs(lamina); passo++)
      tela.pintar(x + lamina * (1 + passo / altura), y - passo, escolherNaRampa(MATA, 0.2 + (passo / altura) * 0.4 + iluminarChao(x, y) * 0.3, Math.round(x), Math.round(y - passo)));
}
