import { ruido } from '../pincel';
import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa } from '../tela-colorida';
import type { Cor, TelaColorida } from '../tela-colorida';
import { brilhoDoSol, MUNDO } from './composicao';

const BRITA = criarRampa('#2a2434', '#463b48', '#6a5a5e', '#957b70', '#cba57f', '#fbdc9f');
const MADEIRA = criarRampa('#241a26', '#3f2c30', '#63443a', '#916544', '#d6a262');
const ACO = criarRampa('#332c40', '#6c5e68', '#b3947e', '#ffe2a4', '#fff8dc');
const FERRUGEM = criarRampa('#2c1624', '#54262c', '#833c36', '#b5583f', '#e58d56', '#ffd592');
const RODA = criarRampa('#120e1a', '#2a2230', '#50424a', '#947868', '#f0c48a');
const LEITO = { topo: 366, base: 396 };
const TRILHO = { longe: 372, perto: 386 };
const DORMENTE = { intervalo: 26, largura: 12 };
const VAGAO = { inicio: 0, fim: 292, topo: 246, base: 350 };
const PORTA = { inicio: 92, fim: 200 };
const RODAS = [34, 74, 218, 258];
const RAIO_DA_RODA = 14;

export function pintarTrilhos(tela: TelaColorida): void {
  tela.preencher(escolherCorDoLeito, { x: 0, y: LEITO.topo, largura: MUNDO.largura, altura: LEITO.base - LEITO.topo });
  RODAS.forEach(x => pintarRoda(tela, x));
  tela.preencher(escolherCorDoVagao, { x: VAGAO.inicio, y: VAGAO.topo, largura: VAGAO.fim - VAGAO.inicio, altura: VAGAO.base - VAGAO.topo + 10 });
}

function escolherCorDoLeito(x: number, y: number): Cor | undefined {
  const borda = LEITO.base - 6 + ruidoEmCamadas(x / 8, 2, 3) * 10;
  if (y > borda) return undefined;
  const luz = brilhoDoSol(x, y, 130) * 0.5;
  if (Object.values(TRILHO).some(topo => y >= topo && y < topo + 3)) return escolherNaRampa(ACO, 0.3 + luz + (y === TRILHO.longe || y === TRILHO.perto ? 0.3 : 0), x, y);
  const inclinado = x + (y - LEITO.topo) * 0.5;
  if (inclinado % DORMENTE.intervalo < DORMENTE.largura && y > TRILHO.longe - 3 && y < TRILHO.perto + 6) return escolherNaRampa(MADEIRA, 0.3 + luz + (ruido(x >> 2, y) - 0.5) * 0.2, x, y);
  return escolherNaRampa(BRITA, 0.26 + luz + (ruido(x >> 1, y >> 1) - 0.5) * 0.42, x, y);
}

function escolherCorDoVagao(x: number, y: number): Cor | undefined {
  const abaixo = y - VAGAO.base;
  if (abaixo >= 0) return escolherNaRampa(RODA, 0.24 + (abaixo < 2 ? 0.3 : 0), x, y);
  const mancha = (ruidoEmCamadas(x / 16, y / 26, 3) - 0.5) * 0.42;
  const escorrido = Math.max(0, ruidoEmCamadas(x / 4, y / 60, 9) - 0.56) * 0.7;
  const luz = brilhoDoSol(x, y, 150) * 0.36 + (x >= VAGAO.fim - 4 ? 0.4 : 0) + (y < VAGAO.topo + 4 ? 0.3 : 0);
  return escolherNaRampa(FERRUGEM, 0.3 + luz + mancha - escorrido + desenharTabuas(x, y), x, y);
}

function desenharTabuas(x: number, y: number): number {
  const naPorta = x >= PORTA.inicio && x < PORTA.fim;
  if (x === PORTA.inicio || x === PORTA.fim - 1) return -0.3;
  const avanco = (x - PORTA.inicio) / (PORTA.fim - PORTA.inicio);
  const travessa = naPorta && Math.abs(avanco - (y - VAGAO.topo) / (VAGAO.base - VAGAO.topo)) < 0.035;
  if (travessa) return 0.2;
  const montante = !naPorta && x % 46 < 5;
  return montante ? 0.14 : (y - VAGAO.topo) % 13 === 0 ? -0.2 : 0;
}

function pintarRoda(tela: TelaColorida, centro: number): void {
  const meio = TRILHO.longe - RAIO_DA_RODA + 2;
  tela.preencher((x, y) => {
    const distancia = Math.hypot(x - centro, y - meio);
    if (distancia > RAIO_DA_RODA) return undefined;
    const aro = distancia > RAIO_DA_RODA - 3 || distancia < 4;
    return escolherNaRampa(RODA, (aro ? 0.6 : 0.22) + ((x - centro - (y - meio)) / RAIO_DA_RODA) * 0.18, x, y);
  }, { x: centro - RAIO_DA_RODA, y: meio - RAIO_DA_RODA, largura: RAIO_DA_RODA * 2 + 1, altura: RAIO_DA_RODA * 2 + 1 });
}
