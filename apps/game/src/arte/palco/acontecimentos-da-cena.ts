import type { Sentido } from '../../dominio/comando';
import type { Desafio } from '../../dominio/desafios';
import { DesafioDeEscudo } from '../../dominio/escudo';
import type { Barulho } from '../../dominio/escudo';
import type { Susto, TipoDeSusto } from '../../dominio/esquiva';

export interface BarulhoNoCaminho {
  readonly origem: Sentido;
  readonly som: TipoDeSusto;
  readonly avanco: number;
}

export type CenaDoDesafio =
  | { readonly tipo: 'barulhos'; readonly feitos: number; readonly ultimo: Omit<BarulhoNoCaminho, 'avanco'> | undefined }
  | { readonly tipo: 'escudo'; readonly escudo: Sentido | undefined; readonly noCaminho: readonly BarulhoNoCaminho[]; readonly barrados: number }
  | { readonly tipo: 'coracao'; readonly acertos: number }
  | { readonly tipo: 'melodia'; readonly canto: Sentido | undefined; readonly assobio: Sentido | undefined }
  | { readonly tipo: 'voz'; readonly volume: number; readonly situacao: 'baixa' | 'calma' | 'alta' }
  | { readonly tipo: 'vento'; readonly forca: number }
  | { readonly tipo: 'folhas'; readonly progresso: number; readonly pisadas: number }
  | { readonly tipo: 'respiro'; readonly soprando: boolean };

type Leitores = { readonly [Tipo in Desafio['tipo']]?: (desafio: Extract<Desafio, { tipo: Tipo }>) => CenaDoDesafio };

const LEITORES: Leitores = {
  esquiva: ({ barulhosFeitos, sustos }) => ({ tipo: 'barulhos', feitos: barulhosFeitos, ultimo: situarSusto(sustos.at(-1)) }),
  escudo: ({ escudo, esperandoComecar, barulhos, tempo, acertos }) => ({ tipo: 'escudo', escudo: esperandoComecar ? undefined : escudo, barrados: acertos, noCaminho: seguirBarulhos(barulhos, tempo) }),
  ritmo: ({ acertos }) => ({ tipo: 'coracao', acertos }),
  melodia: ({ notaTocando, ultimaResposta }) => ({ tipo: 'melodia', canto: notaTocando, assobio: ultimaResposta }),
  voz: ({ volume, situacao }) => ({ tipo: 'voz', volume, situacao }),
  equilibrio: ({ vento }) => ({ tipo: 'vento', forca: vento }),
  folhas: ({ progresso, erros }) => ({ tipo: 'folhas', progresso, pisadas: erros }),
  respiracao: ({ comecou, inspirando }) => ({ tipo: 'respiro', soprando: comecou && !inspirando })
};

export function lerCenaDoDesafio<Tipo extends Desafio['tipo']>(desafio: Extract<Desafio, { tipo: Tipo }>): CenaDoDesafio | undefined {
  const ler: Leitores[Tipo] = LEITORES[desafio.tipo as Tipo];
  return ler?.(desafio);
}

function situarSusto(susto: Susto | undefined): Omit<BarulhoNoCaminho, 'avanco'> | undefined {
  if (!susto) return undefined;
  const { tipo: som, velocidade } = susto;
  if (velocidade.y > 0) return { som, origem: 'cima' };
  return { som, origem: velocidade.x > 0 ? 'esquerda' : 'direita' };
}

function seguirBarulhos(barulhos: readonly Barulho[], tempo: number): readonly BarulhoNoCaminho[] {
  return barulhos
    .filter(({ situacao }) => situacao === 'vindo')
    .map(({ origem, tipo, chegada }) => ({ origem, som: tipo, avanco: 1 - (chegada - tempo) / DesafioDeEscudo.TEMPO_DE_VOO }))
    .filter(({ avanco }) => avanco > 0);
}
