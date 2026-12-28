export interface SinalDoAnimal {
  readonly id: string;
  readonly sentimento: string;
  readonly medoMinimo: number;
  readonly medoMaximo: number;
  readonly melhoresAcoes: readonly string[];
}

export interface RegrasDosSinais {
  readonly sinais: readonly SinalDoAnimal[];
  readonly sinalAposErro: string;
}

export function sinaisPossiveis({ sinais, sinalAposErro }: RegrasDosSinais, medo: number): readonly SinalDoAnimal[] {
  return sinais.filter(({ id, medoMinimo, medoMaximo }) => id !== sinalAposErro && medo >= medoMinimo && medo <= medoMaximo);
}

export function escolherSinal(regras: RegrasDosSinais, medo: number, rodada: number, sinalAtual?: string): string {
  const possiveis = sinaisPossiveis(regras, medo);
  const diferentes = possiveis.filter(({ id }) => id !== sinalAtual);
  const candidatos = diferentes.length > 0 ? diferentes : possiveis;
  const escolhido = candidatos[rodada % candidatos.length];
  if (!escolhido) throw new Error(`Nenhum sinal cobre o medo ${medo}`);
  return escolhido.id;
}

export function sentimentoDoSinal({ sinais }: RegrasDosSinais, sinalId: string): string | undefined {
  return sinais.find(({ id }) => id === sinalId)?.sentimento;
}

export function respondeAoSinal({ sinais }: RegrasDosSinais, sinalId: string, acaoId: string): boolean {
  return sinais.some(({ id, melhoresAcoes }) => id === sinalId && melhoresAcoes.includes(acaoId));
}
