export type Timbre = OscillatorType | 'ruido';

export interface Tremor {
  readonly ritmo: number;
  readonly profundidade: number;
}

export interface Toque {
  readonly timbre: Timbre;
  readonly de: number;
  readonly para?: number;
  readonly inicio?: number;
  readonly duracao: number;
  readonly volume: number;
  readonly ataque?: number;
  readonly filtro?: number;
  readonly foco?: number;
  readonly tremor?: Tremor;
}

export interface MomentoDoToque {
  readonly instante: number;
  readonly afinacao?: number;
}

const ATAQUE_PADRAO = 0.008;
const SILENCIO = 0.0001;
const FOCO_DO_RUIDO = 1.2;
const SOBRA = 0.03;
const SEGUNDOS_DE_RUIDO = 2;
const ruidos = new WeakMap<BaseAudioContext, AudioBuffer>();

export function buscarRuido(contexto: BaseAudioContext): AudioBuffer {
  const pronto = ruidos.get(contexto);
  if (pronto) return pronto;
  const ruido = contexto.createBuffer(1, contexto.sampleRate * SEGUNDOS_DE_RUIDO, contexto.sampleRate);
  const amostras = ruido.getChannelData(0);
  for (let indice = 0; indice < amostras.length; indice++) amostras[indice] = Math.random() * 2 - 1;
  ruidos.set(contexto, ruido);
  return ruido;
}

export function agendarToque(contexto: BaseAudioContext, saida: AudioNode, toque: Toque, { instante, afinacao = 1 }: MomentoDoToque): void {
  const inicio = instante + (toque.inicio ?? 0);
  const fim = inicio + toque.duracao;
  const { fonte, corpo } = toque.timbre === 'ruido' ? criarSopro(contexto, toque, inicio, afinacao) : criarTom(contexto, toque, toque.timbre, inicio, afinacao);
  const envelope = criarEnvelope(contexto, toque, inicio);
  corpo.connect(envelope);
  const tremulante = toque.tremor ? tremer(contexto, envelope, toque.tremor, inicio, fim) : envelope;
  tremulante.connect(saida);
  fonte.start(inicio);
  fonte.stop(fim + SOBRA);
  fonte.onended = () => tremulante.disconnect();
}

interface Voz {
  readonly fonte: AudioScheduledSourceNode;
  readonly corpo: AudioNode;
}

function deslizar(altura: AudioParam, { de, para = de, duracao }: Toque, inicio: number, afinacao: number): void {
  altura.setValueAtTime(de * afinacao, inicio);
  altura.exponentialRampToValueAtTime(para * afinacao, inicio + duracao);
}

function criarTom(contexto: BaseAudioContext, toque: Toque, timbre: OscillatorType, inicio: number, afinacao: number): Voz {
  const fonte = contexto.createOscillator();
  fonte.type = timbre;
  deslizar(fonte.frequency, toque, inicio, afinacao);
  if (!toque.filtro) return { fonte, corpo: fonte };
  return { fonte, corpo: fonte.connect(new BiquadFilterNode(contexto, { type: 'lowpass', frequency: toque.filtro * afinacao })) };
}

function criarSopro(contexto: BaseAudioContext, toque: Toque, inicio: number, afinacao: number): Voz {
  const fonte = new AudioBufferSourceNode(contexto, { buffer: buscarRuido(contexto), loop: true });
  const filtro = new BiquadFilterNode(contexto, { type: 'bandpass', Q: toque.foco ?? FOCO_DO_RUIDO });
  deslizar(filtro.frequency, toque, inicio, afinacao);
  return { fonte, corpo: fonte.connect(filtro) };
}

function criarEnvelope(contexto: BaseAudioContext, { volume, duracao, ataque = ATAQUE_PADRAO }: Toque, inicio: number): GainNode {
  const envelope = new GainNode(contexto, { gain: 0 });
  envelope.gain.setValueAtTime(SILENCIO, inicio);
  envelope.gain.exponentialRampToValueAtTime(volume, inicio + Math.min(ataque, duracao / 2));
  envelope.gain.exponentialRampToValueAtTime(SILENCIO, inicio + duracao);
  return envelope;
}

function tremer(contexto: BaseAudioContext, corpo: AudioNode, { ritmo, profundidade }: Tremor, inicio: number, fim: number): GainNode {
  const tremulante = new GainNode(contexto, { gain: 1 - profundidade / 2 });
  const oscilador = new OscillatorNode(contexto, { frequency: ritmo });
  oscilador.connect(new GainNode(contexto, { gain: profundidade / 2 })).connect(tremulante.gain);
  oscilador.start(inicio);
  oscilador.stop(fim + SOBRA);
  corpo.connect(tremulante);
  return tremulante;
}
