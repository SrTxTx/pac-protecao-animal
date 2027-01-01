import { z } from 'zod';
import cadastroJson from '../../../site/cadastro.json';

export type SituacaoReal = 'procurando' | 'adotado' | 'foraDaLista';

const esquemaDasRetiradas = z.object({
  retirados: z.array(z.object({ id: z.string(), motivo: z.enum(['adotado', 'outro']).default('outro') })).default([])
});

export function lerSituacoesReais(cadastro: unknown): ReadonlyMap<string, SituacaoReal> {
  const { retirados } = esquemaDasRetiradas.parse(cadastro);
  return new Map(retirados.map(({ id, motivo }) => [id, motivo === 'adotado' ? 'adotado' : 'foraDaLista']));
}

const situacoes = lerSituacoesReais(cadastroJson);

export const buscarSituacaoReal = (moradorId: string): SituacaoReal => situacoes.get(moradorId) ?? 'procurando';
