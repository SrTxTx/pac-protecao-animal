import type { Patinhas } from './desafios';

export type AtencaoDoAnimal = 'encarando' | 'distraido' | 'virando';

interface MomentoDeAtencao {
  readonly atencao: AtencaoDoAnimal;
  readonly duracao: number;
}

const DURACAO = { encarando: 2000, distraido: 2600, virando: 800 };
const MAXIMO = 100;
const ALERTA_INICIAL = 30;
const PASSO_POR_SEGUNDO = 18;
const ALERTA_POR_SEGUNDO = { parado: -28, recuandoNaHoraCerta: -6, recuandoEncarado: 75, aproximando: 80 };
const TENTATIVAS_PREMIADAS = 3;

const limitar = (valor: number): number => Math.max(0, Math.min(MAXIMO, valor));

const montarVolta = (distraido: number): readonly MomentoDeAtencao[] => [
  { atencao: 'encarando', duracao: DURACAO.encarando }, { atencao: 'distraido', duracao: distraido }, { atencao: 'virando', duracao: DURACAO.virando }
];

export class RecuoSeguro {
  alerta = ALERTA_INICIAL;
  afastamento = 0;
  tentativa = 1;
  private readonly ciclo: readonly MomentoDeAtencao[];
  private readonly duracaoDoCiclo: number;
  private tempo = 0;

  constructor(distracoes: readonly number[] = [DURACAO.distraido]) {
    this.ciclo = distracoes.flatMap(montarVolta);
    this.duracaoDoCiclo = this.ciclo.reduce((total, { duracao }) => total + duracao, 0);
  }

  get atencao(): AtencaoDoAnimal {
    let resto = this.tempo % this.duracaoDoCiclo;
    return this.ciclo.find(({ duracao }) => (resto -= duracao) < 0)?.atencao ?? 'encarando';
  }

  get provocado(): boolean {
    return this.alerta >= MAXIMO;
  }

  get concluido(): boolean {
    return this.afastamento >= MAXIMO;
  }

  get patinhas(): Patinhas {
    if (this.tentativa >= TENTATIVAS_PREMIADAS) return 1;
    return this.tentativa === 1 ? 3 : 2;
  }

  avancar(intervalo: number, direcao: number): void {
    if (this.provocado || this.concluido) return;
    const segundos = intervalo / 1000;
    this.alerta = limitar(this.alerta + this.medirProvocacao(direcao) * segundos);
    this.afastamento = limitar(this.afastamento + Math.sign(direcao) * PASSO_POR_SEGUNDO * segundos);
    this.tempo += intervalo;
  }

  recomecar(): void {
    this.alerta = ALERTA_INICIAL;
    this.afastamento = 0;
    this.tempo = 0;
    this.tentativa++;
  }

  private medirProvocacao(direcao: number): number {
    if (direcao === 0) return ALERTA_POR_SEGUNDO.parado;
    if (direcao < 0) return ALERTA_POR_SEGUNDO.aproximando;
    return this.atencao === 'encarando' ? ALERTA_POR_SEGUNDO.recuandoEncarado : ALERTA_POR_SEGUNDO.recuandoNaHoraCerta;
  }
}
