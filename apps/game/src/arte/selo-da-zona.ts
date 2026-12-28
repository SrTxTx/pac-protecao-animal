import { criarRampa, escolherNaRampa, lerCor, TelaColorida } from './tela-colorida';

const OURO = criarRampa('#6b3a22', '#a8683a', '#d9902f', '#f7c65b', '#ffe9a9', '#fffaf0');
const FITA_VERDE = criarRampa('#1f4a4a', '#2f6e68', '#4fa08e', '#8fd3b4');
const FITA_VINHO = criarRampa('#4a1a2c', '#8a2f42', '#c9505a', '#ff9a8c');
const PATINHA_DO_SELO = lerCor('#4a2a1c');
const CENTRO = { x: 32, y: 27 };
const RAIO = 23;
const PONTAS = 16;
const DEDOS = [[-9, -5, 3.4], [-3.6, -10, 3.6], [3.6, -10, 3.6], [9, -5, 3.4]] as const;

const CONTAS = { quantidade: 12, distancia: RAIO - 3, raio: 1.7 };

export const TAMANHO_DO_SELO = { largura: 64, altura: 72 };
export type TipoDeSelo = 'zona' | 'final';

export function pintarSelo(tipo: TipoDeSelo): TelaColorida {
  const tela = new TelaColorida(TAMANHO_DO_SELO.largura, TAMANHO_DO_SELO.altura);
  pintarFitas(tela, tipo === 'final' ? FITA_VINHO : FITA_VERDE);
  tela.preencher((x, y) => {
    const [dx, dy] = [x - CENTRO.x, y - CENTRO.y];
    const distancia = Math.hypot(dx, dy);
    if (distancia > RAIO + Math.cos(Math.atan2(dy, dx) * PONTAS) * 2) return undefined;
    if (noDesenhoDaPata(dx, dy) || (tipo === 'final' && emUmaConta(dx, dy))) return PATINHA_DO_SELO;
    const anel = distancia > RAIO - 5 && distancia < RAIO - 3 ? -0.34 : 0;
    return escolherNaRampa(OURO, 0.6 - (dx + dy) / 95 + anel, x, y);
  });
  return tela;
}

function noDesenhoDaPata(dx: number, dy: number): boolean {
  const almofada = Math.hypot(dx / 1.25, dy - 5) < 6.4;
  return almofada || DEDOS.some(([x, y, raio]) => Math.hypot(dx - x, (dy - y) / 1.25) < raio);
}

function emUmaConta(dx: number, dy: number): boolean {
  const passo = (Math.PI * 2) / CONTAS.quantidade;
  const angulo = Math.round(Math.atan2(dy, dx) / passo) * passo;
  return Math.hypot(dx - Math.cos(angulo) * CONTAS.distancia, dy - Math.sin(angulo) * CONTAS.distancia) < CONTAS.raio;
}

function pintarFitas(tela: TelaColorida, fita: typeof FITA_VERDE): void {
  tela.preencher((x, y) => {
    const lado = x < CENTRO.x ? -1 : 1;
    const eixo = CENTRO.x + lado * (6 + (y - 42) * 0.3);
    const corte = 64 + Math.abs(x - eixo) * 0.9;
    return Math.abs(x - eixo) < 6 && y < corte ? escolherNaRampa(fita, 0.55 - (x - eixo) / 14, x, y) : undefined;
  }, { x: 8, y: 42, largura: 48, altura: 30 });
}
