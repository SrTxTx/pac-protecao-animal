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
  readonly sinalAposBeber: string;
}

const SENTIMENTO_DE_AVISO = 'ameaca';
const SENTIMENTO_DE_QUEM_CONFIA = 'calma';

export function sinaisPossiveis(regras: RegrasDosSinais, medo: number): readonly SinalDoAnimal[] {
  return regras.sinais.filter(({ sentimento, medoMinimo, medoMaximo }) => sentimento !== SENTIMENTO_DE_AVISO && medo >= medoMinimo && medo <= medoMaximo);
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

export const estaCalmo = (regras: RegrasDosSinais, sinalId: string): boolean => sentimentoDoSinal(regras, sinalId) === SENTIMENTO_DE_QUEM_CONFIA;

export function respondeAoSinal({ sinais }: RegrasDosSinais, sinalId: string, acaoId: string): boolean {
  return sinais.some(({ id, melhoresAcoes }) => id === sinalId && melhoresAcoes.includes(acaoId));
}
