import { ESCALA_DO_TEXTO } from '../dominio/preferencias';
import type { Preferencias } from '../dominio/preferencias';

export function aplicarPreferencias({ tamanhoDoTexto, movimento }: Preferencias): void {
  const { dataset, style } = document.documentElement;
  style.setProperty('--texto', String(ESCALA_DO_TEXTO[tamanhoDoTexto]));
  dataset.movimento = movimento;
}
