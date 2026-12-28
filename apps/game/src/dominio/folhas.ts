import { sortearComSemente } from './comando';
import type { ComandoDoJogador } from './comando';
import type { Ponto } from './deslocamento';

export interface FolhaSeca extends Ponto {
  readonly coluna: number;
  readonly pisada: boolean;
}

export const QUINTAL = { largura: 122, altura: 70 };
const RAIO = { tigela: 4, folha: 3.5 };
const COLUNAS = [94, 69, 44, 19];
const FILEIRAS = 7;
const ABERTURA = 2;
const CHEGADA = 8;
const VENTO = { amplitude: 7, periodo: 900 };

export class DesafioDeFolhas {
  private static readonly VELOCIDADE = 27;
  private static readonly DESCONTO_POR_FOLHA = 0.2;
  readonly tipo = 'folhas';
  readonly acertos = 0;
  tigela: Ponto = { x: QUINTAL.largura - 10, y: QUINTAL.altura / 2 };
  private plantadas: readonly FolhaSeca[];
  private tempo = 0;
  private comecou = false;

  constructor(rodada = 0) {
    this.plantadas = espalharFolhas(rodada);
  }

  get esperandoComecar(): boolean {
    return !this.comecou;
  }

  get folhas(): readonly FolhaSeca[] {
    return this.plantadas.map(folha => ({ ...folha, y: folha.y + soprar(folha.coluna, this.tempo) }));
  }

  get erros(): number {
    return this.plantadas.filter(({ pisada }) => pisada).length;
  }

  get progresso(): number {
    return Math.min(1, (QUINTAL.largura - 10 - this.tigela.x) / (QUINTAL.largura - 10 - CHEGADA));
  }

  get concluido(): boolean {
    return this.tigela.x <= CHEGADA;
  }

  get nota(): number {
    return Math.max(0, 1 - this.erros * DesafioDeFolhas.DESCONTO_POR_FOLHA);
  }

  avancar(intervalo: number, { direcao }: ComandoDoJogador): void {
    this.comecou ||= direcao.x !== 0 || direcao.y !== 0;
    if (!this.comecou || this.concluido) return;
    this.tempo += intervalo;
    const passo = (DesafioDeFolhas.VELOCIDADE * intervalo) / 1000 / Math.max(1, Math.hypot(direcao.x, direcao.y));
    this.tigela = {
      x: prender(this.tigela.x + direcao.x * passo, QUINTAL.largura),
      y: prender(this.tigela.y + direcao.y * passo, QUINTAL.altura)
    };
    this.pisar();
  }

  private pisar(): void {
    const posicoes = this.folhas;
    this.plantadas = this.plantadas.map((folha, indice) => {
      const { x, y } = posicoes[indice] ?? folha;
      const encostou = Math.hypot(this.tigela.x - x, this.tigela.y - y) < RAIO.tigela + RAIO.folha;
      return encostou && !folha.pisada ? { ...folha, pisada: true } : folha;
    });
  }
}

const prender = (valor: number, limite: number): number => Math.max(RAIO.tigela + 1, Math.min(limite - RAIO.tigela - 1, valor));
const soprar = (coluna: number, tempo: number): number => Math.sin(tempo / VENTO.periodo + coluna * 1.9) * VENTO.amplitude;

function espalharFolhas(rodada: number): readonly FolhaSeca[] {
  return COLUNAS.flatMap((x, coluna) => {
    const abertura = 1 + sortearComSemente(rodada * 7 + coluna, FILEIRAS - ABERTURA - 1);
    return Array.from({ length: FILEIRAS }, (_, fileira) => fileira)
      .filter(fileira => fileira < abertura || fileira >= abertura + ABERTURA)
      .map(fileira => ({ coluna, pisada: false, x: x + sortearComSemente(coluna * 9 + fileira, 3) - 1, y: 5 + fileira * 10 }));
  });
}
