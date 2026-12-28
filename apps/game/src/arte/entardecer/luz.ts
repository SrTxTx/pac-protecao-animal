import { ruidoSuave } from '../ruido-suave';
import { criarRampa, lerCor, lerTrama, TelaColorida } from '../tela-colorida';
import type { Cor } from '../tela-colorida';
import { brilhoDoSol, distanciaDoSol, MUNDO, SOL } from './composicao';

const PRETO = lerCor('#000000');
const DOURADO = lerCor('#ffc873');
const HALO = criarRampa('#ffdf9a', '#ffbf70');
const DEGRAUS = 9;
const ALCANCE_DOS_RAIOS = 420;

export function pintarRaios(semente: number): TelaColorida {
  return pintarLuz((x, y) => {
    const angulo = Math.atan2(y - SOL.y, x - SOL.x) + Math.PI;
    const feixe = ruidoSuave(angulo * 5.2, semente) * 0.65 + ruidoSuave(angulo * 15, semente + 7) * 0.35;
    const distancia = distanciaDoSol(x, y);
    const alcance = Math.max(0, 1 - distancia / ALCANCE_DOS_RAIOS) * Math.min(1, distancia / 40);
    return Math.max(0, feixe - 0.44) * 1.5 * alcance;
  }, DOURADO);
}

export function pintarHalo(): TelaColorida {
  return pintarLuz((x, y) => brilhoDoSol(x, y, 48) * 0.85 + brilhoDoSol(x, y, 150) * 0.2, HALO[0] ?? DOURADO);
}

function pintarLuz(medir: (x: number, y: number) => number, cor: Cor): TelaColorida {
  const tela = new TelaColorida(MUNDO.largura, MUNDO.altura);
  tela.preencher((x, y) => {
    const degrau = Math.floor(medir(x, y) * DEGRAUS + lerTrama(x, y)) / DEGRAUS;
    if (degrau <= 0) return PRETO;
    return [cor[0] * degrau, cor[1] * degrau, cor[2] * degrau];
  });
  return tela;
}
