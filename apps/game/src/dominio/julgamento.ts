export interface ItemDeJulgamento {
  readonly id: string;
  readonly respostaCerta: string;
}

export interface Julgamento {
  readonly acertados: readonly string[];
  readonly tentativa: number;
}

export const iniciarJulgamento = (): Julgamento => ({ acertados: [], tentativa: 1 });

export const jaAcertou = ({ acertados }: Julgamento, itemId: string): boolean => acertados.includes(itemId);

export function julgar(julgamento: Julgamento, { id, respostaCerta }: ItemDeJulgamento, resposta: string): Julgamento {
  if (jaAcertou(julgamento, id)) return julgamento;
  if (resposta !== respostaCerta) return { ...julgamento, tentativa: julgamento.tentativa + 1 };
  return { ...julgamento, acertados: [...julgamento.acertados, id] };
}

export function listarPendentes<Item extends ItemDeJulgamento>(julgamento: Julgamento, itens: readonly Item[]): readonly Item[] {
  return itens.filter(({ id }) => !jaAcertou(julgamento, id));
}
