import { lerSentido, SENTIDOS, sortearComSemente } from './comando';
import type { ComandoDoJogador, Sentido } from './comando';

const NOTAS_POR_FASE = [3, 4, 5];
const DURACAO_DA_NOTA = 560;
const TRECHO_SONORO = 400;
const PAUSA_ANTES_DE_TOCAR = 700;

export class DesafioDeMelodia {
  private static readonly DESCONTO_POR_ERRO = 0.2;
  readonly tipo = 'melodia';
  acertos = 0;
  erros = 0;
  fase = 0;
  respondidas = 0;
  ultimaResposta: Sentido | undefined;
  private tempo = -PAUSA_ANTES_DE_TOCAR;
  private sentidoAnterior: Sentido | undefined;
  private readonly partitura: readonly Sentido[];

  constructor(rodada = 0) {
    this.partitura = comporPartitura(rodada);
  }

  get notas(): readonly Sentido[] {
    return this.partitura.slice(0, NOTAS_POR_FASE[this.fase] ?? 0);
  }

  get ouvindo(): boolean {
    return this.tempo < this.notas.length * DURACAO_DA_NOTA;
  }

  get notaTocando(): Sentido | undefined {
    if (this.tempo < 0 || this.tempo % DURACAO_DA_NOTA > TRECHO_SONORO) return undefined;
    return this.ouvindo ? this.notas[Math.floor(this.tempo / DURACAO_DA_NOTA)] : undefined;
  }

  get progresso(): number {
    return this.fase / NOTAS_POR_FASE.length;
  }

  get concluido(): boolean {
    return this.fase >= NOTAS_POR_FASE.length;
  }

  get nota(): number {
    return Math.max(0, 1 - this.erros * DesafioDeMelodia.DESCONTO_POR_ERRO);
  }

  avancar(intervalo: number, { direcao }: ComandoDoJogador): void {
    if (this.concluido) return;
    const sentido = lerSentido(direcao);
    const apertou = sentido !== undefined && sentido !== this.sentidoAnterior;
    this.sentidoAnterior = sentido;
    if (this.ouvindo) this.tempo += intervalo;
    else {
      this.ultimaResposta = sentido;
      if (apertou) this.responder(sentido);
    }
  }

  private responder(sentido: Sentido): void {
    if (this.notas[this.respondidas] !== sentido) {
      this.erros++;
      return this.tocarDeNovo();
    }
    this.acertos++;
    this.respondidas++;
    if (this.respondidas < this.notas.length) return;
    this.fase++;
    this.tocarDeNovo();
  }

  private tocarDeNovo(): void {
    this.respondidas = 0;
    this.ultimaResposta = undefined;
    this.tempo = -PAUSA_ANTES_DE_TOCAR;
  }
}

function comporPartitura(rodada: number): readonly Sentido[] {
  const partitura: Sentido[] = [];
  for (let indice = 0; indice < Math.max(...NOTAS_POR_FASE); indice++) {
    const possiveis = SENTIDOS.filter(sentido => sentido !== partitura.at(-1));
    partitura.push(possiveis[sortearComSemente(rodada * 17 + indice, possiveis.length)] ?? 'cima');
  }
  return partitura;
}
