import { lerSentido } from './comando';
import type { ComandoDoJogador, Sentido } from './comando';

export type HumorDoAnimal = 'cheirando' | 'gostando' | 'pausa';
export type ReacaoAoToque = 'gosta' | 'incomoda' | 'cheira';
export type LugarDoCarinho = 'focinho' | 'cabeca' | 'peito' | 'costas';
export type EspecieAcariciada = 'Cão' | 'Gato';

export interface MomentoDoCarinho {
  readonly humor: HumorDoAnimal;
  readonly lugar: LugarDoCarinho | undefined;
  readonly reacao: ReacaoAoToque | undefined;
  readonly fazendoCarinho: boolean;
  readonly progresso: number;
}

const LUGAR_DE_CADA_SENTIDO: Readonly<Record<Sentido, LugarDoCarinho>> = { direita: 'focinho', cima: 'cabeca', baixo: 'peito', esquerda: 'costas' };
const REACOES: Readonly<Record<EspecieAcariciada, Readonly<Record<LugarDoCarinho, ReacaoAoToque>>>> = {
  Cão: { focinho: 'cheira', cabeca: 'incomoda', peito: 'gosta', costas: 'gosta' },
  Gato: { focinho: 'cheira', cabeca: 'gosta', peito: 'incomoda', costas: 'gosta' }
};

export class DesafioDeCarinho implements MomentoDoCarinho {
  static readonly ETAPAS = 3;
  private static readonly TEMPO_CHEIRANDO = 1100;
  private static readonly CARINHO_POR_ETAPA = 2800;
  private static readonly TEMPO_DE_PAUSA = 1100;
  private static readonly TOLERANCIA = { gostando: 600, pausa: 1500 };
  private static readonly DESCONTO_POR_INCOMODO = 0.2;
  readonly tipo = 'carinho';
  humor: HumorDoAnimal = 'cheirando';
  lugar: LugarDoCarinho | undefined;
  acertos = 0;
  erros = 0;
  private tempoNoHumor = 0;
  private tempoIncomodando = 0;
  private reclamou = false;

  constructor(readonly especie: EspecieAcariciada = 'Cão') {}

  get reacao(): ReacaoAoToque | undefined {
    return this.lugar && REACOES[this.especie][this.lugar];
  }

  get fazendoCarinho(): boolean {
    return this.humor === 'gostando' && this.reacao === 'gosta' && !this.concluido;
  }

  get progresso(): number {
    const etapaAtual = this.humor === 'gostando' ? this.tempoNoHumor / DesafioDeCarinho.CARINHO_POR_ETAPA : 0;
    return Math.min(1, (this.acertos + etapaAtual) / DesafioDeCarinho.ETAPAS);
  }

  get concluido(): boolean {
    return this.acertos >= DesafioDeCarinho.ETAPAS;
  }

  get nota(): number {
    return Math.max(0, 1 - this.erros * DesafioDeCarinho.DESCONTO_POR_INCOMODO);
  }

  avancar(intervalo: number, { direcao }: ComandoDoJogador): void {
    if (this.concluido) return;
    const sentido = lerSentido(direcao);
    this.lugar = sentido && LUGAR_DE_CADA_SENTIDO[sentido];
    if (this.humor === 'cheirando') this.contar(intervalo, this.reacao === 'cheira', DesafioDeCarinho.TEMPO_CHEIRANDO, 'gostando');
    else if (this.humor === 'pausa') this.respeitarPausa(intervalo);
    else this.receberCarinho(intervalo);
  }

  private receberCarinho(intervalo: number): void {
    this.vigiarIncomodo(intervalo, this.reacao === 'incomoda', DesafioDeCarinho.TOLERANCIA.gostando);
    const terminou = this.contar(intervalo, this.reacao === 'gosta', DesafioDeCarinho.CARINHO_POR_ETAPA, 'pausa');
    if (terminou) this.acertos++;
  }

  private respeitarPausa(intervalo: number): void {
    const tocando = this.lugar !== undefined;
    this.vigiarIncomodo(intervalo, tocando, DesafioDeCarinho.TOLERANCIA.pausa);
    this.contar(intervalo, !tocando, DesafioDeCarinho.TEMPO_DE_PAUSA, 'gostando');
  }

  private contar(intervalo: number, conta: boolean, limite: number, seguinte: HumorDoAnimal): boolean {
    if (conta) this.tempoNoHumor += intervalo;
    if (this.tempoNoHumor < limite) return false;
    this.humor = seguinte;
    this.tempoNoHumor = 0;
    this.tempoIncomodando = 0;
    this.reclamou = false;
    return true;
  }

  private vigiarIncomodo(intervalo: number, incomoda: boolean, tolerancia: number): void {
    this.tempoIncomodando = incomoda ? this.tempoIncomodando + intervalo : 0;
    if (!incomoda) this.reclamou = false;
    if (this.reclamou || this.tempoIncomodando < tolerancia) return;
    this.reclamou = true;
    this.erros++;
  }
}
