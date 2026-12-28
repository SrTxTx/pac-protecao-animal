import { z } from 'zod';
import { ENVIO_DAS_ESTATISTICAS, MOVIMENTOS, PREFERENCIAS_INICIAIS, SONS, TAMANHOS_DO_TEXTO, VELOCIDADES_DO_TEXTO } from '../dominio/preferencias';
import type { Preferencias } from '../dominio/preferencias';

const esquemaDasPreferencias = z.object({
  tamanhoDoTexto: z.enum(TAMANHOS_DO_TEXTO).catch(PREFERENCIAS_INICIAIS.tamanhoDoTexto),
  velocidadeDoTexto: z.enum(VELOCIDADES_DO_TEXTO).catch(PREFERENCIAS_INICIAIS.velocidadeDoTexto),
  movimento: z.enum(MOVIMENTOS).catch(PREFERENCIAS_INICIAIS.movimento),
  som: z.enum(SONS).catch(PREFERENCIAS_INICIAIS.som),
  estatisticas: z.enum(ENVIO_DAS_ESTATISTICAS).catch(PREFERENCIAS_INICIAIS.estatisticas)
}).catch(PREFERENCIAS_INICIAIS);

export function lerPreferencias(texto: string): Preferencias {
  try {
    return esquemaDasPreferencias.parse(JSON.parse(texto));
  } catch {
    return PREFERENCIAS_INICIAIS;
  }
}
