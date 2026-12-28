import { criarRampa, escolherNaRampa, lerCor, TelaColorida } from './tela-colorida';
import type { Cor } from './tela-colorida';
import { ruidoEmCamadas } from './ruido-suave';

const MADEIRA = criarRampa('#2c1b22', '#4a2d2b', '#74462f', '#a1683b', '#cf9450', '#f5cd84');
const BARRO = criarRampa('#4a231f', '#7a3a26', '#b05a35', '#dc8a4e', '#ffc98a');
const AGUA = criarRampa('#2f6f8c', '#5fb0cf', '#9fe0f5', '#ffffff');
const PAPELAO = criarRampa('#3a2724', '#6b4a35', '#9c7049', '#c89a62', '#ecc98a');
const ESCURO = lerCor('#1a1020');
const SECO = lerCor('#5a4136');
const PREGO = lerCor('#d9d2c4');
const TABUA = 7;
const PORTA = { x: 17, largura: 21, topo: 25 };
const TOPOS_QUEBRADOS = [9, 5, 14, 20, 17, 8, 12, 4];

export const CASINHA = { largura: 58, altura: 54 };
export const TIGELA = { largura: 34, altura: 12 };
export const CAMA_DE_PAPELAO = { largura: 84, altura: 16 };

export function pintarCasinha(): TelaColorida {
  const tela = new TelaColorida(CASINHA.largura, CASINHA.altura);
  tela.preencher(escolherCorDaTabua);
  tela.preencher((x, y) => (naPorta(x, y) ? ESCURO : undefined));
  [[4, 30], [4, 46], [52, 28], [52, 46], [12, 47], [44, 47]].forEach(([x = 0, y = 0]) => tela.pintar(x, y, PREGO));
  pintarTabuaCaida(tela);
  return tela;
}

function escolherCorDaTabua(x: number, y: number): Cor | undefined {
  const tabua = Math.floor(x / TABUA);
  const topo = (TOPOS_QUEBRADOS[tabua] ?? 8) + ((x * 5) % 3);
  if (y < topo || x > 55) return undefined;
  const junta = x % TABUA === 0 ? -0.3 : 0;
  const luz = y - topo < 2 ? 0.42 : x % TABUA === 1 ? 0.14 : 0;
  return escolherNaRampa(MADEIRA, 0.4 + luz + junta + (ruidoEmCamadas(x / 3 + tabua * 7, y / 13, 3) - 0.5) * 0.4 - (y / CASINHA.altura) * 0.12, x, y);
}

function naPorta(x: number, y: number): boolean {
  const centro = PORTA.x + PORTA.largura / 2;
  const arco = Math.abs(x - centro) > PORTA.largura / 2 - 4 ? 4 : 0;
  return x >= PORTA.x && x < PORTA.x + PORTA.largura && y >= PORTA.topo + arco && y < CASINHA.altura - 3;
}

function pintarTabuaCaida(tela: TelaColorida): void {
  for (let passo = 0; passo < 40; passo++)
    for (let espessura = 0; espessura < 5; espessura++)
      tela.pintar(12 + passo, 51 - passo * 0.32 + espessura - 2, escolherNaRampa(MADEIRA, espessura === 0 ? 0.95 : 0.55 - espessura * 0.09, passo, espessura));
}

export const pintarTigelaSeca = (): TelaColorida => pintarTigela((x, y) => ((x + y * 3) % 7 === 0 ? ESCURO : SECO));

export const pintarTigelaCheia = (): TelaColorida => pintarTigela((x, y) => escolherNaRampa(AGUA, 0.45 + (y === 1 && x > 7 && x < 17 ? 0.55 : 0) + x / 90, x, y));

function pintarTigela(escolherCorDoFundo: (x: number, y: number) => Cor): TelaColorida {
  const tela = new TelaColorida(TIGELA.largura, TIGELA.altura);
  tela.preencher((x, y) => {
    const recuo = Math.max(0, y - 5) * 0.8;
    if (x < recuo || x >= TIGELA.largura - recuo) return undefined;
    if (y > 0 && y < 4 && x > 3 && x < TIGELA.largura - 4) return escolherCorDoFundo(x, y);
    return escolherNaRampa(BARRO, y === 0 || y === 4 ? 0.95 : 0.62 - y * 0.05 - (x / TIGELA.largura) * 0.1, x, y);
  });
  return tela;
}

export function pintarCamaDePapelao(): TelaColorida {
  const { largura, altura } = CAMA_DE_PAPELAO;
  const tela = new TelaColorida(largura, altura);
  tela.preencher((x, y) => {
    const rasgo = ruidoEmCamadas(x / 5, 4, 3) * 5;
    const inclinacao = (altura - y) * 0.7;
    if (x < inclinacao || x > largura - 12 + inclinacao || y < rasgo - 1) return undefined;
    const molhado = ruidoEmCamadas(x / 12, y / 5, 6) > 0.56 ? -0.24 : 0;
    const dobra = Math.abs(x - inclinacao - 34) < 1.2 ? -0.22 : 0;
    return escolherNaRampa(PAPELAO, 0.58 + molhado + dobra + (y > altura - 3 ? -0.25 : 0) + (y < rasgo + 1 ? 0.25 : 0), x, y);
  });
  return tela;
}
