import type { ComandoDoJogador } from './comando';

export class DesafioDeEquilibrio {
  static readonly FAIXA = 0.34;
  private static readonly TEMPO_FIRME = 5200;
  private static readonly FORCAS = { queda: 2.1, vento: 1.5, jogador: 3.6, atrito: 1.5 };
  private static readonly DESCONTO_POR_QUEDA = 0.16;
  private static readonly TEMPO_BALANCANDO_MAXIMO = 7000;
  readonly tipo = 'equilibrio';
  inclinacao = 0;
  acertos = 0;
  erros = 0;
  private velocidade = 0;
  private tempo: number;
  private tempoFirme = 0;
  private tempoBalancando = 0;
  private comecou = false;

  constructor(rodada = 0) {
    this.tempo = rodada * 1700;
  }

  get esperandoComecar(): boolean {
    return !this.comecou;
  }

  get firme(): boolean {
    return Math.abs(this.inclinacao) <= DesafioDeEquilibrio.FAIXA;
  }

  get vento(): number {
    return this.comecou ? Math.sin(this.tempo / 720) * 0.7 + Math.sin(this.tempo / 310) * 0.3 : 0;
  }

  get progresso(): number {
    return Math.min(1, this.tempoFirme / DesafioDeEquilibrio.TEMPO_FIRME);
  }

  get concluido(): boolean {
    return this.progresso === 1;
  }

  get nota(): number {
    const { DESCONTO_POR_QUEDA, TEMPO_BALANCANDO_MAXIMO } = DesafioDeEquilibrio;
    return Math.max(0, 1 - this.erros * DESCONTO_POR_QUEDA - (this.tempoBalancando / TEMPO_BALANCANDO_MAXIMO) * 0.6);
  }

  avancar(intervalo: number, { direcao }: ComandoDoJogador): void {
    this.comecou ||= direcao.x !== 0;
    if (!this.comecou || this.concluido) return;
    this.tempo += intervalo;
    this.balancar(intervalo / 1000, Math.sign(direcao.x));
    if (this.firme) this.tempoFirme += intervalo;
    else this.tempoBalancando += intervalo;
    if (Math.abs(this.inclinacao) >= 1) this.cair();
  }

  private balancar(segundos: number, empurrao: number): void {
    const { queda, vento, jogador, atrito } = DesafioDeEquilibrio.FORCAS;
    const aceleracao = this.inclinacao * queda + this.vento * vento + empurrao * jogador - this.velocidade * atrito;
    this.velocidade += aceleracao * segundos;
    this.inclinacao += this.velocidade * segundos;
  }

  private cair(): void {
    this.erros++;
    this.inclinacao = 0;
    this.velocidade = 0;
  }
}
