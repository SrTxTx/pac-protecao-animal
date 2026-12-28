import type { ComandoDoJogador } from './comando';
import type { Ponto } from './deslocamento';

export type TipoDeSusto = 'trovao' | 'latido' | 'buzina';

export interface Susto extends Ponto {
  readonly tipo: TipoDeSusto;
  readonly velocidade: Ponto;
}

interface PadraoDeSustos {
  readonly espera: number;
  criar(indice: number): readonly Susto[];
}

export const ARENA = { largura: 122, altura: 76 };
const RAIO = { coracao: 3, susto: 4 };
const FILEIRAS_DO_LATIDO = 7;
const ABERTURA_DO_LATIDO = 3;

export const PADROES: readonly PadraoDeSustos[] = [
  { espera: 330, criar: indice => [{ tipo: 'trovao', x: 6 + ((indice * 47) % (ARENA.largura - 12)), y: -RAIO.susto, velocidade: { x: 0, y: 46 } }] },
  { espera: 1400, criar: criarFileiraDeLatidos },
  { espera: 460, criar: criarBuzina }
];

function criarFileiraDeLatidos(indice: number): readonly Susto[] {
  const inicioDaAbertura = (indice * 3 + 1) % (FILEIRAS_DO_LATIDO - ABERTURA_DO_LATIDO + 1);
  return Array.from({ length: FILEIRAS_DO_LATIDO }, (_, fileira) => fileira)
    .filter(fileira => fileira < inicioDaAbertura || fileira >= inicioDaAbertura + ABERTURA_DO_LATIDO)
    .map(fileira => ({ tipo: 'latido', x: -RAIO.susto, y: 5 + fileira * 11, velocidade: { x: 48, y: 0 } }));
}

function criarBuzina(indice: number): readonly Susto[] {
  const vemDaEsquerda = indice % 2 === 0;
  const x = vemDaEsquerda ? -RAIO.susto : ARENA.largura + RAIO.susto;
  return [{ tipo: 'buzina', x, y: 6 + ((indice * 29) % (ARENA.altura - 12)), velocidade: { x: vemDaEsquerda ? 52 : -52, y: 0 } }];
}

export class DesafioDeEsquiva {
  private static readonly DURACAO = 7000;
  private static readonly VELOCIDADE = 68;
  private static readonly PROTECAO_APOS_SUSTO = 900;
  private static readonly DESCONTO_POR_SUSTO = 0.2;
  readonly tipo = 'esquiva';
  readonly acertos = 0;
  coracao: Ponto = { x: ARENA.largura / 2, y: ARENA.altura / 2 };
  sustos: readonly Susto[] = [];
  erros = 0;
  private readonly padrao: PadraoDeSustos;
  private tempo = 0;
  private criados = 0;
  private protecao = 0;
  private comecou = false;

  constructor(rodada = 0) {
    const padrao = PADROES[rodada % PADROES.length];
    if (!padrao) throw new Error(`Não há padrão de sustos para a rodada ${rodada}`);
    this.padrao = padrao;
  }

  get esperandoComecar(): boolean {
    return !this.comecou;
  }

  get barulhosFeitos(): number {
    return this.criados;
  }

  get protegido(): boolean {
    return this.protecao > 0;
  }

  get progresso(): number {
    return Math.min(1, this.tempo / DesafioDeEsquiva.DURACAO);
  }

  get concluido(): boolean {
    return this.progresso === 1;
  }

  get nota(): number {
    return Math.max(0, 1 - this.erros * DesafioDeEsquiva.DESCONTO_POR_SUSTO);
  }

  avancar(intervalo: number, { direcao }: ComandoDoJogador): void {
    this.comecou ||= direcao.x !== 0 || direcao.y !== 0;
    if (!this.comecou || this.concluido) return;
    this.tempo += intervalo;
    this.protecao = Math.max(0, this.protecao - intervalo);
    this.coracao = moverCoracao(this.coracao, direcao, (DesafioDeEsquiva.VELOCIDADE * intervalo) / 1000);
    this.sustos = this.sustos.map(susto => moverSusto(susto, intervalo / 1000)).filter(estaNaArena);
    if (this.tempo >= this.criados * this.padrao.espera) this.sustos = [...this.sustos, ...this.padrao.criar(this.criados++)];
    this.sentirSusto();
  }

  private sentirSusto(): void {
    if (this.protegido || !this.sustos.some(susto => encosta(this.coracao, susto))) return;
    this.erros++;
    this.protecao = DesafioDeEsquiva.PROTECAO_APOS_SUSTO;
  }
}

function moverCoracao({ x, y }: Ponto, direcao: Ponto, passo: number): Ponto {
  const tamanho = Math.max(1, Math.hypot(direcao.x, direcao.y));
  const prender = (valor: number, limite: number): number => Math.max(RAIO.coracao + 1, Math.min(limite - RAIO.coracao - 1, valor));
  return { x: prender(x + (direcao.x / tamanho) * passo, ARENA.largura), y: prender(y + (direcao.y / tamanho) * passo, ARENA.altura) };
}

export function moverSusto(susto: Susto, segundos: number): Susto {
  return { ...susto, x: susto.x + susto.velocidade.x * segundos, y: susto.y + susto.velocidade.y * segundos };
}

function estaNaArena({ x, y }: Susto): boolean {
  return x >= -RAIO.susto && x <= ARENA.largura + RAIO.susto && y >= -RAIO.susto && y <= ARENA.altura + RAIO.susto;
}

function encosta(coracao: Ponto, susto: Susto): boolean {
  return Math.hypot(coracao.x - susto.x, coracao.y - susto.y) < RAIO.coracao + RAIO.susto;
}
