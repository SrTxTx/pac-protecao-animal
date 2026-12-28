import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa, lerCor } from '../tela-colorida';
import type { Cor, Regiao, TelaColorida } from '../tela-colorida';
import { brilhoDoSol, CALCADA, MUNDO } from './composicao';

const CHAPA = criarRampa('#161226', '#231c35', '#372c46', '#564455', '#8a6a62', '#d6a06c', '#ffe0a0');
const ACO = criarRampa('#120e1e', '#241c30', '#443645', '#7c5f5a', '#d39d68', '#ffe6ac');
const CAIXA = criarRampa('#2a1a24', '#4a2f30', '#74503f', '#a87a50', '#e0ac6c', '#ffe0a0');
const AMARELO = lerCor('#e9b23c');
const PRETO = lerCor('#1c1626');
const CLARABOIA = lerCor('#ffcf86');
const VAO = { inicio: 98, fim: 516, topo: 234 };
const BATENTE = 9;
const VERGA = 14;
const TESOURA = { banzo: 176, altura: 52, painel: 60 };
const CAIXAS: readonly Regiao[] = [{ x: 12, y: 306, largura: 74, altura: 78 }, { x: 26, y: 256, largura: 48, altura: 50 }, { x: 532, y: 310, largura: 74, altura: 74 }, { x: 606, y: 262, largura: 90, altura: 122 }, { x: 546, y: 260, largura: 48, altura: 50 }];

export function pintarGalpaoPorDentro(tela: TelaColorida): void {
  tela.preencher(escolherCorDaParede, { x: 0, y: 0, largura: MUNDO.largura, altura: CALCADA });
  pintarTesoura(tela);
  [40, 200, 360, 520].forEach(x => tela.preencher((_, linha) => (linha % 14 === 0 ? PRETO : CLARABOIA), { x, y: 44, largura: 92, altura: 44 }));
  CAIXAS.forEach(caixa => pintarCaixa(tela, caixa));
}

function escolherCorDaParede(x: number, y: number): Cor | undefined {
  if (x >= VAO.inicio && x < VAO.fim && y >= VAO.topo) return undefined;
  const naAltura = y >= VAO.topo - VERGA;
  const noBatente = naAltura && x >= VAO.inicio - BATENTE && x < VAO.fim + BATENTE;
  if (noBatente && y >= VAO.topo) return Math.floor((x + y) / 9) % 2 === 0 ? AMARELO : PRETO;
  if (noBatente) return escolherNaRampa(ACO, 0.3 + (y > VAO.topo - 4 ? 0.5 : 0) + brilhoDoSol(x, y, 150) * 0.3, x, y);
  const onda = Math.cos(((x % 9) / 9) * Math.PI * 2) * 0.08;
  const ferrugem = (ruidoEmCamadas(x / 14, y / 40, 3) - 0.5) * 0.18;
  return escolherNaRampa(CHAPA, 0.16 + onda + ferrugem + brilhoDoSol(x, y, 170) * 0.5, x, y);
}

function pintarTesoura(tela: TelaColorida): void {
  const { banzo, altura, painel } = TESOURA;
  tela.preencher((x, y) => {
    const naBarra = Math.abs(y - banzo) < 4 || Math.abs(y - (banzo - altura)) < 4;
    const noPainel = x % (painel * 2);
    const diagonal = noPainel < painel ? noPainel : painel * 2 - noPainel;
    const naDiagonal = Math.abs(y - (banzo - (diagonal / painel) * altura)) < 3;
    if (!naBarra && !naDiagonal) return undefined;
    return escolherNaRampa(ACO, 0.28 + (y >= banzo + 2 ? 0.4 : 0) + brilhoDoSol(x, y, 190) * 0.4, x, y);
  }, { x: 0, y: banzo - altura - 4, largura: MUNDO.largura, altura: altura + 8 });
}

function pintarCaixa(tela: TelaColorida, caixa: Regiao): void {
  const ladoDaLuz = caixa.x < MUNDO.largura / 2 ? caixa.x + caixa.largura - 1 : caixa.x;
  tela.preencher((x, y) => {
    const [dentroX, dentroY] = [x - caixa.x, y - caixa.y];
    const moldura = dentroX < 5 || dentroY < 5 || dentroX >= caixa.largura - 5 || dentroY >= caixa.altura - 5;
    const travessa = Math.abs(dentroX / caixa.largura - dentroY / caixa.altura) < 0.05;
    const fresta = dentroY % 11 === 0 ? -0.2 : 0;
    const contraLuz = Math.max(0, 1 - Math.abs(x - ladoDaLuz) / 6) * 0.5;
    return escolherNaRampa(CAIXA, 0.16 + (moldura || travessa ? 0.16 : fresta) + contraLuz + (ruidoEmCamadas(x / 12, y / 3, 7) - 0.5) * 0.16, x, y);
  }, caixa);
}
