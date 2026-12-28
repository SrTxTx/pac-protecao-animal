import type { Musica } from './musicas';
import { abrirAcorde, contarSemitons, converterEmFrequencia, lerCompasso } from './partitura';
import { agendarToque } from './toque';

const ADIANTAMENTO = 0.7;
const TROCA = { entrada: 1.6, saida: 0.9 };
const DEDILHADO = { 3: [0, 1, 2, 3, 2, 1], 4: [0, 1, 2, 3, 2, 1, 2, 1] } as const;
const VOLUME = { baixo: 0.2, dedilhado: 0.085, melodia: 0.15, brilho: 0.035 };
const PROLONGAR = { dedilhado: 2.4, melodia: 1.25 };
const ECO = { atraso: 0.31, retorno: 0.28, volume: 0.24 };
const SEGUNDOS_POR_MINUTO = 60;

export class Banda {
  private readonly volume: GainNode;
  private readonly harmonia: AudioNode;
  private readonly melodia: GainNode;
  private readonly tempo: number;
  private compasso = 0;
  private proximoCompasso: number;

  constructor(private readonly contexto: BaseAudioContext, saida: AudioNode, private readonly musica: Musica, inicio = contexto.currentTime + 0.1) {
    this.tempo = SEGUNDOS_POR_MINUTO / musica.andamento;
    this.proximoCompasso = inicio;
    this.volume = new GainNode(contexto, { gain: 0 });
    this.volume.gain.setValueAtTime(0, inicio);
    this.volume.gain.linearRampToValueAtTime(1, inicio + TROCA.entrada);
    this.volume.connect(saida);
    this.harmonia = new BiquadFilterNode(contexto, { type: 'lowpass', frequency: musica.brilho });
    this.harmonia.connect(this.volume);
    ecoar(contexto, this.harmonia, this.volume);
    this.melodia = new GainNode(contexto);
    this.melodia.connect(this.harmonia);
  }

  definirCalma(calma: number): void {
    this.melodia.gain.setTargetAtTime(calma, this.contexto.currentTime, 0.8);
  }

  avancar(): void {
    this.agendarAte(this.contexto.currentTime + ADIANTAMENTO);
  }

  agendarAte(limite: number): void {
    this.alcancarRelogio();
    while (this.proximoCompasso < limite) {
      this.agendarCompasso(this.proximoCompasso);
      this.proximoCompasso += this.musica.tempos * this.tempo;
      this.compasso++;
    }
  }

  encerrar(): void {
    const { currentTime } = this.contexto;
    const { gain } = this.volume;
    const volumeAgora = gain.value;
    gain.cancelScheduledValues(currentTime);
    gain.setValueAtTime(volumeAgora, currentTime);
    gain.setTargetAtTime(0, currentTime, TROCA.saida / 3);
    globalThis.setTimeout(() => this.volume.disconnect(), TROCA.saida * 4000);
  }

  private alcancarRelogio(): void {
    if (this.proximoCompasso < this.contexto.currentTime) this.proximoCompasso = this.contexto.currentTime + 0.05;
  }

  private agendarCompasso(inicio: number): void {
    const { acordes, melodias } = this.musica;
    const posicao = this.compasso % acordes.length;
    const volta = Math.floor(this.compasso / acordes.length) % (melodias.length + 1);
    this.acompanhar(abrirAcorde(acordes[posicao] ?? 'C'), inicio);
    const trecho = melodias[volta]?.[posicao];
    if (trecho) this.cantar(trecho, inicio);
  }

  private acompanhar(acorde: readonly number[], inicio: number): void {
    const meioTempo = this.tempo / 2;
    this.tocarNota(acorde[0] ?? 0, inicio, this.musica.tempos * this.tempo, VOLUME.baixo, this.harmonia);
    DEDILHADO[this.musica.tempos].forEach((corda, passo) => this.tocarNota(acorde[corda] ?? 0, inicio + passo * meioTempo, meioTempo * PROLONGAR.dedilhado, VOLUME.dedilhado, this.harmonia));
  }

  private cantar(trecho: string, inicio: number): void {
    let instante = inicio;
    lerCompasso(trecho).forEach(({ altura, tempos }) => {
      const duracao = tempos * this.tempo;
      if (altura) {
        const semitons = contarSemitons(altura);
        this.tocarNota(semitons, instante, duracao * PROLONGAR.melodia, VOLUME.melodia, this.melodia);
        this.tocarNota(semitons + 12, instante, duracao, VOLUME.brilho, this.melodia);
      }
      instante += duracao;
    });
  }

  private tocarNota(semitons: number, instante: number, duracao: number, volume: number, saida: AudioNode): void {
    const de = converterEmFrequencia(semitons + (this.musica.transpor ?? 0));
    agendarToque(this.contexto, saida, { timbre: 'triangle', de, duracao, volume, ataque: 0.02 }, { instante });
  }
}

function ecoar(contexto: BaseAudioContext, origem: AudioNode, destino: AudioNode): void {
  const atraso = new DelayNode(contexto, { delayTime: ECO.atraso });
  origem.connect(atraso).connect(new GainNode(contexto, { gain: ECO.volume })).connect(destino);
  atraso.connect(new GainNode(contexto, { gain: ECO.retorno })).connect(atraso);
}
