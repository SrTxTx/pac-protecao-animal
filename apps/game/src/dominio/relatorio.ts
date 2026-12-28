export const TEMAS = ['sinais', 'calma', 'mausTratos', 'registro', 'decisao'] as const;
export type Tema = (typeof TEMAS)[number];

export interface Resposta {
  readonly tema: Tema;
  readonly casoId: string;
  readonly item: string;
}

export interface ResumoDoTema {
  readonly tema: Tema;
  readonly dePrimeira: number;
  readonly total: number;
}

export type PrimeirasRespostas = Readonly<Record<string, boolean>>;

const SEPARADOR = '/';

export const identificarResposta = ({ tema, casoId, item }: Resposta): string => [tema, casoId, item].join(SEPARADOR);

export function resumirPorTema(respostas: PrimeirasRespostas): readonly ResumoDoTema[] {
  return TEMAS.map(tema => {
    const doTema = Object.entries(respostas).filter(([chave]) => chave.startsWith(tema + SEPARADOR));
    return { tema, dePrimeira: doTema.filter(([, acertou]) => acertou).length, total: doTema.length };
  });
}
