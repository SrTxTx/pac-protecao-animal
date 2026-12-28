import type { IdDaZona } from '../conteudo/esquema-da-zona';
import type { Som } from '../dominio/preferencias';
import { Banda } from './banda';
import { EFEITOS } from './efeitos';
import type { NomeDoEfeito } from './efeitos';
import { MUSICAS } from './musicas';
import type { NomeDaMusica } from './musicas';
import { Paisagem } from './paisagem';
import { agendarToque } from './toque';

export interface LugarDoSom {
  readonly musica: NomeDaMusica;
  readonly zona: IdDaZona;
}

export interface JeitoDeTocar {
  readonly afinacao?: number;
  readonly atraso?: number;
}

export type Tocar = (efeito: NomeDoEfeito, jeito?: JeitoDeTocar) => void;
export type MotivoDeSilencio = 'pausa' | 'desafio';

interface Mesa {
  readonly contexto: AudioContext;
  readonly efeitos: GainNode;
  readonly musica: GainNode;
  readonly paisagem: GainNode;
}

const VOLUMES = { geral: 0.8, efeitos: 0.75, musica: 0.6, paisagem: 1 };
const PULSO_MS = 150;
const SUAVIDADE = 0.25;
const MELODIA_SOB_TENSAO = 0.15;

export class SomDoJogo {
  private mesa: Mesa | undefined;
  private banda: Banda | undefined;
  private paisagem: Paisagem | undefined;
  private lugar: LugarDoSom | undefined;
  private escolha: Som = 'ligado';
  private tensao = 0;
  private visivel = true;
  private liberado = false;
  private readonly silencios = new Map<MotivoDeSilencio, number>();

  constructor(private readonly criarContexto: () => AudioContext) {}

  readonly tocar: Tocar = (efeito, { afinacao, atraso = 0 } = {}) => {
    const { mesa } = this;
    if (!mesa || mesa.contexto.state !== 'running') return;
    EFEITOS[efeito].forEach(toque => agendarToque(mesa.contexto, mesa.efeitos, toque, { instante: mesa.contexto.currentTime + atraso, afinacao }));
  };

  liberar(): void {
    this.liberado = true;
    this.ligarOuDesligar();
  }

  usar(escolha: Som): void {
    this.escolha = escolha;
    this.ajustarVolumes();
    this.ligarOuDesligar();
  }

  mostrarPagina(visivel: boolean): void {
    this.visivel = visivel;
    this.ligarOuDesligar();
  }

  ambientar(lugar: LugarDoSom): void {
    const { musica, zona } = this.lugar ?? {};
    this.lugar = lugar;
    this.definirTensao(0);
    if (musica !== lugar.musica) this.trocarMusica(lugar);
    if (zona !== lugar.zona) this.trocarPaisagem(lugar);
  }

  definirTensao(tensao: number): void {
    this.tensao = tensao;
    this.banda?.definirCalma(1 - tensao * (1 - MELODIA_SOB_TENSAO));
  }

  baixarMusica(motivo: MotivoDeSilencio, volume: number): void {
    this.silencios.set(motivo, volume);
    this.ajustarVolumes();
  }

  voltarMusica(motivo: MotivoDeSilencio): void {
    this.silencios.delete(motivo);
    this.ajustarVolumes();
  }

  private montarMesa(): Mesa | undefined {
    try {
      const contexto = this.criarContexto();
      const geral = new GainNode(contexto, { gain: VOLUMES.geral });
      geral.connect(new DynamicsCompressorNode(contexto, { threshold: -14, ratio: 5 })).connect(contexto.destination);
      const criarCanal = (volume: number): GainNode => {
        const canal = new GainNode(contexto, { gain: volume });
        canal.connect(geral);
        return canal;
      };
      this.mesa = { contexto, efeitos: criarCanal(VOLUMES.efeitos), musica: criarCanal(0), paisagem: criarCanal(VOLUMES.paisagem) };
    } catch {
      return undefined;
    }
    globalThis.setInterval(() => this.avancar(), PULSO_MS);
    this.ajustarVolumes();
    if (this.lugar) this.comecarLugar(this.lugar);
    return this.mesa;
  }

  private comecarLugar(lugar: LugarDoSom): void {
    this.trocarMusica(lugar);
    this.trocarPaisagem(lugar);
  }

  private trocarMusica({ musica }: LugarDoSom): void {
    if (!this.mesa) return;
    this.banda?.encerrar();
    this.banda = new Banda(this.mesa.contexto, this.mesa.musica, MUSICAS[musica]);
    this.definirTensao(this.tensao);
  }

  private trocarPaisagem({ zona }: LugarDoSom): void {
    if (!this.mesa) return;
    this.paisagem?.encerrar();
    this.paisagem = new Paisagem(this.mesa.contexto, this.mesa.paisagem, zona, (bicho, afinacao) => this.tocar(bicho, { afinacao }));
  }

  private avancar(): void {
    if (this.mesa?.contexto.state !== 'running') return;
    this.banda?.avancar();
    this.paisagem?.avancar(PULSO_MS);
  }

  private ajustarVolumes(): void {
    if (!this.mesa) return;
    const { contexto, musica } = this.mesa;
    const ligada = this.escolha === 'ligado' ? VOLUMES.musica : 0;
    musica.gain.setTargetAtTime(ligada * Math.min(1, ...this.silencios.values()), contexto.currentTime, SUAVIDADE);
  }

  private ligarOuDesligar(): void {
    const deveTocar = this.visivel && this.liberado && this.escolha !== 'desligado';
    if (deveTocar) this.mesa ??= this.montarMesa();
    const { contexto } = this.mesa ?? {};
    if (deveTocar && contexto?.state !== 'running') void contexto?.resume().catch(() => undefined);
    if (!deveTocar && contexto?.state === 'running') void contexto.suspend().catch(() => undefined);
  }
}
