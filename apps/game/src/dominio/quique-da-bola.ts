import type { Ponto } from './deslocamento';

export interface PontoDoLance extends Ponto {
  readonly altura: number;
}

interface TrechoDoLance {
  readonly tempo: number;
  readonly caminho: number;
  readonly altura: number;
}

const TRECHOS: readonly TrechoDoLance[] = [{ tempo: 0.52, caminho: 0.76, altura: 46 }, { tempo: 0.76, caminho: 0.91, altura: 17 }, { tempo: 0.9, caminho: 0.98, altura: 6 }, { tempo: 1, caminho: 1, altura: 2 }];
const LANCE = { duracaoMinima: 640, msPorPixel: 1.9 };

export const medirDuracaoDoLance = (distancia: number): number => LANCE.duracaoMinima + distancia * LANCE.msPorPixel;

export function localizarBolaNoLance(de: Ponto, ate: Ponto, alturaDaMao: number, avanco: number): PontoDoLance {
  let anterior: TrechoDoLance = { tempo: 0, caminho: 0, altura: 0 };
  for (const trecho of TRECHOS) {
    if (avanco <= trecho.tempo) return situarNoTrecho(de, ate, alturaDaMao, avanco, anterior, trecho);
    anterior = trecho;
  }
  return { ...ate, altura: 0 };
}

function situarNoTrecho(de: Ponto, ate: Ponto, alturaDaMao: number, avanco: number, anterior: TrechoDoLance, trecho: TrechoDoLance): PontoDoLance {
  const parte = (avanco - anterior.tempo) / (trecho.tempo - anterior.tempo);
  const caminho = anterior.caminho + (trecho.caminho - anterior.caminho) * parte;
  const saindoDaMao = anterior.tempo === 0 ? alturaDaMao * (1 - parte) : 0;
  return { x: de.x + (ate.x - de.x) * caminho, y: de.y + (ate.y - de.y) * caminho, altura: Math.sin(parte * Math.PI) * trecho.altura + saindoDaMao };
}
