import type { PedidoDePintura } from '../arte/mapa/pedido-de-pintura';
import { TelaColorida } from '../arte/tela-colorida';

interface Encomenda {
  readonly pedido: PedidoDePintura;
  entregar(tela: TelaColorida): void;
  desistir(motivo: Error): void;
}

type TelaRecebida = Pick<TelaColorida, 'largura' | 'altura' | 'pontos'>;

const MAXIMO_DE_PINTORES = 3;

export class Atelie {
  private readonly livres: Worker[];
  private readonly fila: Encomenda[] = [];

  constructor() {
    const quantidade = Math.max(1, Math.min(MAXIMO_DE_PINTORES, navigator.hardwareConcurrency - 1));
    this.livres = Array.from({ length: quantidade }, () => new Worker(new URL('../arte/mapa/pintor.worker.ts', import.meta.url), { type: 'module' }));
  }

  pintar(pedido: PedidoDePintura, urgente = false): Promise<TelaColorida> {
    return new Promise((entregar, desistir) => {
      const encomenda = { pedido, entregar, desistir };
      if (urgente) this.fila.unshift(encomenda);
      else this.fila.push(encomenda);
      this.distribuir();
    });
  }

  private distribuir(): void {
    const pintor = this.livres.pop();
    if (!pintor) return;
    const encomenda = this.fila.shift();
    if (!encomenda) {
      this.livres.push(pintor);
      return;
    }
    const liberar = (): void => {
      this.livres.push(pintor);
      this.distribuir();
    };
    pintor.onmessage = ({ data }: MessageEvent<TelaRecebida>) => {
      encomenda.entregar(new TelaColorida(data.largura, data.altura, data.pontos));
      liberar();
    };
    pintor.onerror = ({ message }) => {
      encomenda.desistir(new Error(`Não foi possível pintar "${encomenda.pedido.tipo}": ${message}`));
      liberar();
    };
    pintor.postMessage(encomenda.pedido);
  }
}
