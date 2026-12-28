import type { IdDaZona } from '../conteudo/esquema-da-zona';
import type { NomeDoEfeito } from './efeitos';
import { buscarRuido } from './toque';

interface PaisagemSonora {
  readonly sopro: { readonly frequencia: number; readonly foco: number; readonly volume: number; readonly ondulacao: number };
  readonly bicho: Extract<NomeDoEfeito, 'passarinho' | 'grilo'>;
  readonly espera: { readonly minima: number; readonly variacao: number };
}

export const PAISAGENS: Readonly<Record<IdDaZona, PaisagemSonora>> = {
  centro: { sopro: { frequencia: 420, foco: 0.6, volume: 0.035, ondulacao: 0.11 }, bicho: 'passarinho', espera: { minima: 5000, variacao: 7000 } },
  bairro: { sopro: { frequencia: 520, foco: 0.6, volume: 0.03, ondulacao: 0.13 }, bicho: 'passarinho', espera: { minima: 3000, variacao: 5000 } },
  beira: { sopro: { frequencia: 900, foco: 0.5, volume: 0.075, ondulacao: 0.19 }, bicho: 'passarinho', espera: { minima: 4000, variacao: 6000 } },
  industrial: { sopro: { frequencia: 170, foco: 0.8, volume: 0.11, ondulacao: 0.07 }, bicho: 'grilo', espera: { minima: 2500, variacao: 4000 } }
};
const TROCA = 0.5;
const PARTE_QUE_ONDULA = 0.4;

export class Paisagem {
  private readonly volume: GainNode;
  private readonly fontes: readonly AudioScheduledSourceNode[];
  private espera = 0;

  constructor(private readonly contexto: BaseAudioContext, saida: AudioNode, private readonly zona: IdDaZona, private readonly soltarBicho: (bicho: NomeDoEfeito, afinacao: number) => void) {
    const { frequencia, foco, volume, ondulacao } = PAISAGENS[zona].sopro;
    this.volume = new GainNode(contexto, { gain: 0 });
    this.volume.gain.setTargetAtTime(volume, contexto.currentTime, TROCA);
    const sopro = new AudioBufferSourceNode(contexto, { buffer: buscarRuido(contexto), loop: true });
    const vento = new OscillatorNode(contexto, { frequency: ondulacao });
    const filtro = new BiquadFilterNode(contexto, { type: 'bandpass', frequency: frequencia, Q: foco });
    vento.connect(new GainNode(contexto, { gain: frequencia * PARTE_QUE_ONDULA })).connect(filtro.frequency);
    sopro.connect(filtro).connect(this.volume).connect(saida);
    this.fontes = [sopro, vento];
    this.fontes.forEach(fonte => fonte.start());
    this.espera = this.sortearEspera();
  }

  avancar(intervalo: number): void {
    this.espera -= intervalo;
    if (this.espera > 0) return;
    this.soltarBicho(PAISAGENS[this.zona].bicho, 0.85 + Math.random() * 0.3);
    this.espera = this.sortearEspera();
  }

  encerrar(): void {
    const { currentTime } = this.contexto;
    this.volume.gain.setTargetAtTime(0, currentTime, TROCA / 2);
    this.fontes.forEach(fonte => fonte.stop(currentTime + TROCA * 4));
  }

  private sortearEspera(): number {
    const { minima, variacao } = PAISAGENS[this.zona].espera;
    return minima + Math.random() * variacao;
  }
}
