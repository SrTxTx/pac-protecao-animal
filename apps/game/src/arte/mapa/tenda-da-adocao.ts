import { escolherNaRampa } from '../tela-colorida';
import type { Cor, Rampa, TelaColorida } from '../tela-colorida';
import { CHAPA_VERMELHA, MADEIRA, PALHA, REBOCO_AMARELO, REBOCO_BRANCO } from './cores';
import { pintarBloco, pintarElipse } from './formas';

const LONA = { topo: 6, altura: 34, faixa: 16, folga: 14 };
const FAIXA = { x: 22, y: 44, largura: 84, altura: 18 };
const CORACAO: Cor = [226, 84, 104];
const LINHAS_DO_CORACAO = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];

export function pintarTendaDaAdocao(tela: TelaColorida): void {
  [8, 116].forEach(x => pintarBloco(tela, { x, y: 34, largura: 5, altura: 70 }, MADEIRA, 0.6));
  pintarBloco(tela, { x: 14, y: 74, largura: 100, altura: 28 }, REBOCO_BRANCO, 0.55);
  pintarBloco(tela, { x: 10, y: 69, largura: 108, altura: 7 }, MADEIRA, 0.8);
  pintarCaminhas(tela);
  pintarLona(tela);
  pintarFaixaDaAdocao(tela);
}

function pintarLona(tela: TelaColorida): void {
  tela.preencher((x, y) => {
    const avanco = (y - LONA.topo) / LONA.altura;
    const recuo = LONA.folga * (1 - avanco);
    const onda = y > LONA.topo + LONA.altura - 6 ? Math.abs(((x % LONA.faixa) / LONA.faixa) * 2 - 1) * 6 : 0;
    if (x < recuo || x > 128 - recuo || y > LONA.topo + LONA.altura - onda) return undefined;
    const rampa: Rampa = Math.floor(x / LONA.faixa) % 2 ? REBOCO_BRANCO : CHAPA_VERMELHA;
    return escolherNaRampa(rampa, 0.92 - avanco * 0.3 - x / 420, x, y, 0.7);
  }, { x: 0, y: LONA.topo, largura: 128, altura: LONA.altura });
}

function pintarFaixaDaAdocao(tela: TelaColorida): void {
  pintarBloco(tela, FAIXA, REBOCO_AMARELO, 0.8);
  [30, 60, 90].forEach(x => LINHAS_DO_CORACAO.forEach((linha, dy) => [...linha].forEach((ponto, dx) => {
    if (ponto === 'X') tela.pintar(x + dx, FAIXA.y + 6 + dy, CORACAO);
  })));
}

function pintarCaminhas(tela: TelaColorida): void {
  [34, 66, 97].forEach(x => {
    pintarElipse(tela, { x, y: 92 }, 14, 8, PALHA, 0.5);
    pintarElipse(tela, { x, y: 91 }, 9, 4, REBOCO_BRANCO, 0.8);
  });
}
