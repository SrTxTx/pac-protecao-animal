import { z } from 'zod';
import { EVENTOS_POR_LOTE, FAIXAS_ETARIAS, FORMATO_DO_CODIGO, TEMAS, TEMPO_MAXIMO_DE_DECISAO_MS } from '../../../packages/shared/src/evento-de-aprendizagem.ts';
import type { LoteDeEventos } from '../../../packages/shared/src/evento-de-aprendizagem.ts';

const codigoCurto = z.string().regex(FORMATO_DO_CODIGO);

const esquemaDoEvento = z.strictObject({
  id: z.uuid(),
  sessaoId: z.uuid(),
  casoId: z.string().regex(/^C\d{2}$/),
  oa: z.number().int().min(1).max(6),
  tema: z.enum(TEMAS),
  item: codigoCurto,
  acaoEscolhida: codigoCurto,
  correta: z.boolean(),
  tentativa: z.number().int().min(1).max(1000),
  tempoDecisaoMs: z.number().int().min(0).max(TEMPO_MAXIMO_DE_DECISAO_MS),
  faixa: z.enum(FAIXAS_ETARIAS).nullable(),
  versaoConteudo: z.string().regex(/^\d{1,3}\.\d{1,3}\.\d{1,3}$/),
  ocorridoEm: z.iso.datetime()
});

const esquemaDoLote = z.strictObject({ eventos: z.array(esquemaDoEvento).min(1).max(EVENTOS_POR_LOTE) });

export function lerLote(texto: string): LoteDeEventos | undefined {
  try {
    return esquemaDoLote.parse(JSON.parse(texto));
  } catch {
    return undefined;
  }
}
