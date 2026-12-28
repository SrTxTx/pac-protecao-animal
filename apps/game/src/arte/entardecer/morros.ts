import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa } from '../tela-colorida';
import type { Rampa, TelaColorida } from '../tela-colorida';
import { brilhoDoSol, CALCADA, MUNDO } from './composicao';

interface Morro {
  readonly rampa: Rampa;
  readonly textura: number;
  readonly claridade: number;
  topo(x: number): number;
}

const sino = (x: number, centro: number, abertura: number): number => Math.exp(-(((x - centro) / abertura) ** 2));

const MORROS: readonly Morro[] = [
  {
    rampa: criarRampa('#8c7d9d', '#a98a9f', '#c89a9c', '#e6ae96', '#f8c792', '#ffe0a2'), textura: 0.1, claridade: 0.36,
    topo: x => 292 - 66 * sino(x, 560, 95) - 40 * sino(x, 430, 60) - 34 * sino(x, 190, 120) - 10 * ruidoEmCamadas(x / 40, 1)
  },
  {
    rampa: criarRampa('#4f5572', '#67627d', '#8a7486', '#b28a85', '#dba884', '#fbcf8f'), textura: 0.24, claridade: 0.26,
    topo: x => 322 - 46 * sino(x, 690, 110) - 24 * sino(x, 500, 80) - 40 * sino(x, 120, 130) - 14 * ruidoEmCamadas(x / 26, 5)
  },
  {
    rampa: criarRampa('#26373f', '#33494a', '#4a6151', '#6f7a55', '#a3965a', '#dfbd6a', '#ffe39a'), textura: 0.5, claridade: 0.2,
    topo: x => 348 - 20 * sino(x, 640, 90) - 9 * sino(x, 470, 40) - 16 * ruidoEmCamadas(x / 13, 9, 3)
  }
];

export function pintarMorros(tela: TelaColorida): void {
  MORROS.forEach(morro => pintarMorro(tela, morro));
}

function pintarMorro(tela: TelaColorida, { rampa, textura, claridade, topo }: Morro): void {
  for (let x = 0; x < MUNDO.largura; x++) {
    const inicio = Math.round(topo(x));
    for (let y = inicio; y < CALCADA; y++) {
      const profundidade = y - inicio;
      const contorno = profundidade < 2 ? 0.34 : Math.max(0, 0.16 - profundidade * 0.012);
      const mata = (ruidoEmCamadas(x / 7, y / 5, 3) - 0.5) * textura;
      const nevoa = profundidade * 0.0032;
      tela.pintar(x, y, escolherNaRampa(rampa, claridade + mata + nevoa + contorno * 0.8 + brilhoDoSol(x, y, 70) * 0.55, x, y));
    }
  }
}
