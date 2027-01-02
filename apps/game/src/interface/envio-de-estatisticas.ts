import type { EventoDeAprendizagem, LoteDeEventos } from '../../../../packages/shared/src/evento-de-aprendizagem';

export type EnviarLote = (lote: LoteDeEventos) => Promise<EstadoDaEntrega>;
export type EstadoDaEntrega = 'entregue' | 'recusado' | 'semConexao';

const LOTE = { cheio: 10, maximo: 50 };
const FILA_MAXIMA = 200;
const INTERVALO_MS = 15_000;

export class EnvioDeEstatisticas {
  private fila: readonly EventoDeAprendizagem[] = [];
  private permitido = false;
  private enviando = false;

  constructor(private readonly enviarLote: EnviarLote | undefined) {}

  get configurado(): boolean {
    return this.enviarLote !== undefined;
  }

  permitir(permitido: boolean): void {
    this.permitido = permitido;
    if (!permitido) this.fila = [];
  }

  guardar(evento: EventoDeAprendizagem): void {
    if (!this.permitido || !this.configurado) return;
    this.fila = [...this.fila, evento].slice(-FILA_MAXIMA);
    if (this.fila.length % LOTE.cheio === 0) void this.enviar();
  }

  async enviar(): Promise<void> {
    if (!this.enviarLote || !this.fila.length || this.enviando) return;
    const eventos = this.fila.slice(0, LOTE.maximo);
    this.enviando = true;
    const estado = await this.enviarLote({ eventos });
    this.enviando = false;
    if (estado !== 'semConexao') this.fila = this.fila.filter(evento => !eventos.includes(evento));
  }

  enviarSempre(): void {
    window.setInterval(() => void this.enviar(), INTERVALO_MS);
    document.addEventListener('visibilitychange', () => { if (document.hidden) void this.enviar(); });
  }
}

export function criarEntregaPelaRede(endereco: string | undefined, buscar: typeof fetch = (...pedido) => fetch(...pedido)): EnviarLote | undefined {
  if (!endereco) return undefined;
  const destino = `${endereco.replace(/\/+$/, '')}/eventos`;
  return async lote => {
    try {
      const { ok, status } = await buscar(destino, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lote), keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' });
      return ok ? 'entregue' : status === 400 || status === 413 ? 'recusado' : 'semConexao';
    } catch {
      return 'semConexao';
    }
  };
}
