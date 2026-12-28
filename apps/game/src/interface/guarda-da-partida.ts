import { escreverPartida, lerPartida } from '../conteudo/partida-guardada';
import type { Progresso } from '../dominio/progresso';

type Armario = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const CHAVE_DA_PARTIDA = 'pac-partida';
const INTERVALO_MS = 2000;

export class GuardaDaPartida {
  private ultimoTexto: string | null = null;
  private funciona = true;

  constructor(private readonly progresso: Progresso, private readonly abrirArmario: () => Armario) {}

  get disponivel(): boolean {
    return this.funciona;
  }

  recuperar(): void {
    this.tentar(armario => {
      this.ultimoTexto = armario.getItem(CHAVE_DA_PARTIDA);
    });
    const registro = this.ultimoTexto === null ? undefined : lerPartida(this.ultimoTexto);
    if (registro) this.progresso.retomar(registro);
  }

  guardar(): void {
    const texto = this.progresso.apresentacaoVista ? escreverPartida(this.progresso.registrar()) : null;
    if (texto === this.ultimoTexto) return;
    this.tentar(armario => {
      if (texto === null) armario.removeItem(CHAVE_DA_PARTIDA);
      else armario.setItem(CHAVE_DA_PARTIDA, texto);
      this.ultimoTexto = texto;
    });
  }

  guardarSempre(): void {
    window.setInterval(() => this.guardar(), INTERVALO_MS);
    window.addEventListener('pagehide', () => this.guardar());
    document.addEventListener('visibilitychange', () => this.guardar());
  }

  private tentar(usar: (armario: Armario) => void): void {
    try {
      usar(this.abrirArmario());
      this.funciona = true;
    } catch {
      this.funciona = false;
    }
  }
}
