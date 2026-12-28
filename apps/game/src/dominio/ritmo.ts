import type { ComandoDoJogador } from './comando';

export interface Batida {
  readonly instante: number;
  readonly situacao: 'chegando' | 'acertada' | 'perdida';
}

const COMPASSOS: readonly (readonly number[])[] = [
  [760, 760, 760, 380, 760, 760, 380, 760, 760, 900],
  [420, 900, 420, 900, 420, 980, 420, 980, 420, 1050],
  [640, 640, 320, 320, 860, 640, 640, 320, 320, 960]
];

export class DesafioDeRitmo {
  static readonly TOLERANCIA = 170;
  private static readonly PRIMEIRA_BATIDA = 1500;
  private static readonly DESCONTO_POR_ERRO = 0.05;
  readonly tipo = 'ritmo';
  tempo = 0;
  erros = 0;
  batidas: readonly Batida[];
  private comecou = false;
  private seguravaAntes = false;

  constructor(rodada = 0) {
    let instante = DesafioDeRitmo.PRIMEIRA_BATIDA;
    const compasso = COMPASSOS[rodada % COMPASSOS.length] ?? [];
    this.batidas = compasso.map(espera => {
      const batida: Batida = { instante, situacao: 'chegando' };
      instante += espera;
      return batida;
    });
  }

  get esperandoComecar(): boolean {
    return !this.comecou;
  }

  get acertos(): number {
    return this.batidas.filter(({ situacao }) => situacao === 'acertada').length;
  }

  get progresso(): number {
    return this.batidas.filter(({ situacao }) => situacao !== 'chegando').length / this.batidas.length;
  }

  get concluido(): boolean {
    return this.progresso === 1;
  }

  get nota(): number {
    return Math.max(0, this.acertos / this.batidas.length - (this.erros - this.perdidas) * DesafioDeRitmo.DESCONTO_POR_ERRO);
  }

  avancar(intervalo: number, { segurando }: ComandoDoJogador): void {
    if (this.concluido) return;
    const apertou = segurando && !this.seguravaAntes;
    this.seguravaAntes = segurando;
    if (!this.comecou) {
      this.comecou = apertou;
      return;
    }
    this.tempo += intervalo;
    if (apertou) this.bater();
    this.perderAtrasadas();
  }

  private get perdidas(): number {
    return this.batidas.filter(({ situacao }) => situacao === 'perdida').length;
  }

  private bater(): void {
    const alvo = this.batidas.find(({ instante, situacao }) => situacao === 'chegando' && Math.abs(instante - this.tempo) <= DesafioDeRitmo.TOLERANCIA);
    if (alvo) this.marcar(alvo, 'acertada');
    else this.erros++;
  }

  private perderAtrasadas(): void {
    this.batidas.filter(({ instante, situacao }) => situacao === 'chegando' && this.tempo - instante > DesafioDeRitmo.TOLERANCIA).forEach(batida => {
      this.marcar(batida, 'perdida');
      this.erros++;
    });
  }

  private marcar(alvo: Batida, situacao: Batida['situacao']): void {
    this.batidas = this.batidas.map(batida => (batida === alvo ? { ...batida, situacao } : batida));
  }
}
