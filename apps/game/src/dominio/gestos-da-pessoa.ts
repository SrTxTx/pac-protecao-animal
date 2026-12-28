export type GestoNoMapa = 'maoErguidaDentro' | 'maoErguidaFora' | 'olhandoParaUmLado' | 'olhandoParaOutro' | 'maosNaCintura';

interface TempoDoGesto {
  readonly gesto: GestoNoMapa;
  readonly duracao: number;
}

const DESCANSO = { minimo: 2800, variacao: 6200 };
const INTERVALO_ENTRE_ACENOS = 14000;
const VAIVEM_DA_MAO: readonly TempoDoGesto[] = [{ gesto: 'maoErguidaDentro', duracao: 130 }, { gesto: 'maoErguidaFora', duracao: 150 }];
const ACENO: readonly TempoDoGesto[] = [...VAIVEM_DA_MAO, ...VAIVEM_DA_MAO, ...VAIVEM_DA_MAO];
const DISTRACOES: readonly (readonly TempoDoGesto[])[] = [
  [{ gesto: 'olhandoParaUmLado', duracao: 1100 }],
  [{ gesto: 'olhandoParaOutro', duracao: 1000 }],
  [{ gesto: 'olhandoParaUmLado', duracao: 700 }, { gesto: 'olhandoParaOutro', duracao: 900 }],
  [{ gesto: 'maosNaCintura', duracao: 2900 }]
];

export class GestosDaPessoa {
  private sequencia: readonly TempoDoGesto[] = [];
  private inicio = 0;
  private proximaDistracao: number | undefined;
  private ultimoAceno = -Infinity;

  constructor(private readonly sortear: () => number) {}

  acenar(tempo: number): void {
    if (tempo - this.ultimoAceno < INTERVALO_ENTRE_ACENOS) return;
    this.ultimoAceno = tempo;
    this.comecar(ACENO, tempo);
  }

  interromper(tempo: number): void {
    this.sequencia = [];
    this.descansar(tempo);
  }

  buscarGesto(tempo: number): GestoNoMapa | undefined {
    if (this.proximaDistracao === undefined) this.descansar(tempo);
    if (!this.sequencia.length && tempo > (this.proximaDistracao ?? tempo)) this.comecar(DISTRACOES[Math.floor(this.sortear() * DISTRACOES.length)] ?? ACENO, tempo);
    let resto = tempo - this.inicio;
    for (const { gesto, duracao } of this.sequencia) {
      if (resto < duracao) return gesto;
      resto -= duracao;
    }
    if (this.sequencia.length) this.interromper(tempo);
    return undefined;
  }

  private comecar(sequencia: readonly TempoDoGesto[], tempo: number): void {
    this.sequencia = sequencia;
    this.inicio = tempo;
  }

  private descansar(tempo: number): void {
    this.proximaDistracao = tempo + DESCANSO.minimo + this.sortear() * DESCANSO.variacao;
  }
}
