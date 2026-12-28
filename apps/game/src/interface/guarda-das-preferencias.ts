import { lerPreferencias } from '../conteudo/preferencias-guardadas';
import { PREFERENCIAS_INICIAIS } from '../dominio/preferencias';
import type { Preferencias } from '../dominio/preferencias';

type Armario = Pick<Storage, 'getItem' | 'setItem'>;

export const CHAVE_DAS_PREFERENCIAS = 'pac-preferencias';

export class GuardaDasPreferencias {
  private escolhidas = PREFERENCIAS_INICIAIS;

  constructor(private readonly abrirArmario: () => Armario, private readonly aplicar: (preferencias: Preferencias) => void) {}

  get atuais(): Preferencias {
    return this.escolhidas;
  }

  recuperar(): void {
    this.escolhidas = lerPreferencias(this.lerArmario() ?? '');
    this.aplicar(this.escolhidas);
  }

  mudar(mudanca: Partial<Preferencias>): void {
    this.escolhidas = { ...this.escolhidas, ...mudanca };
    this.aplicar(this.escolhidas);
    this.escreverNoArmario(JSON.stringify(this.escolhidas));
  }

  private lerArmario(): string | null {
    try {
      return this.abrirArmario().getItem(CHAVE_DAS_PREFERENCIAS);
    } catch {
      return null;
    }
  }

  private escreverNoArmario(texto: string): boolean {
    try {
      this.abrirArmario().setItem(CHAVE_DAS_PREFERENCIAS, texto);
      return true;
    } catch {
      return false;
    }
  }
}
