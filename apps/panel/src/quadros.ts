import type { AcertoDePrimeira, Indicadores } from '../../../packages/shared/src/indicadores.ts';
import { MINIMO_DE_PARTIDAS_POR_GRUPO } from '../../../packages/shared/src/indicadores.ts';
import { descreverPergunta, nomearCaso, nomearIdade, nomearTema } from './nomes-do-jogo';

export interface LinhaDoQuadro {
  readonly nome: string;
  readonly detalhe?: string;
  readonly parte: number;
  readonly valor: string;
  readonly outros: readonly string[];
}

export interface Quadro {
  readonly titulo: string;
  readonly explicacao: string;
  readonly colunas: readonly string[];
  readonly linhas: readonly LinhaDoQuadro[];
}

const numero = new Intl.NumberFormat('pt-BR');
const porcentagem = new Intl.NumberFormat('pt-BR', { style: 'percent' });

export const escreverNumero = (valor: number): string => numero.format(valor);
export const escreverPorcentagem = (parte: number): string => porcentagem.format(parte);
export const calcularParteCerta = ({ respostas, acertosDePrimeira }: AcertoDePrimeira): number => (respostas ? acertosDePrimeira / respostas : 0);

export function escreverTempo(tempoMs: number): string {
  const segundos = Math.round(tempoMs / 1000);
  return segundos < 60 ? `${segundos} s` : `${Math.floor(segundos / 60)} min ${segundos % 60} s`;
}

export function montarQuadros({ porTema, porCaso, porIdade, errosFrequentes, ultimosCasos, partidas }: Indicadores): readonly Quadro[] {
  return [
    {
      titulo: 'Assuntos mais difíceis', explicacao: 'Quantas respostas acertaram na primeira vez. O assunto mais difícil vem primeiro.', colunas: ['Assunto', 'Acerto de primeira', 'Partidas'],
      linhas: porTema.toSorted((um, outro) => calcularParteCerta(um) - calcularParteCerta(outro)).map(tema => montarLinhaDeAcerto(nomearTema(tema.tema), tema))
    },
    {
      titulo: 'Erros mais comuns', explicacao: 'A resposta errada que mais gente escolheu na primeira vez.', colunas: ['Pergunta e resposta errada', 'Partidas que erraram assim', 'Quantas'],
      linhas: errosFrequentes.map(erro => {
        const { pergunta, escolha } = descreverPergunta(erro);
        const parte = erro.partidas / erro.partidasQueResponderam;
        return { nome: `Respondeu “${escolha}”`, detalhe: `${nomearCaso(erro.casoId)}. ${pergunta}`, parte, valor: escreverPorcentagem(parte), outros: [`${escreverNumero(erro.partidas)} de ${escreverNumero(erro.partidasQueResponderam)}`] };
      })
    },
    {
      titulo: 'Acerto em cada caso', explicacao: 'O tempo é o do meio: metade respondeu mais rápido, metade mais devagar.', colunas: ['Caso', 'Acerto de primeira', 'Partidas', 'Tempo por resposta'],
      linhas: porCaso.map(caso => montarLinhaDeAcerto(nomearCaso(caso.casoId), caso, [escreverTempo(caso.tempoMedianoMs)]))
    },
    {
      titulo: 'Onde as partidas param', explicacao: 'O último caso jogado em cada partida.', colunas: ['Último caso', 'Parte das partidas', 'Partidas'],
      linhas: ultimosCasos.map(caso => ({ nome: nomearCaso(caso.casoId), parte: caso.partidas / partidas, valor: escreverPorcentagem(caso.partidas / partidas), outros: [escreverNumero(caso.partidas)] }))
    },
    {
      titulo: 'Acerto por idade', explicacao: 'Só de quem quis dizer a idade; o resto aparece junto.', colunas: ['Idade', 'Acerto de primeira', 'Partidas'],
      linhas: porIdade.map(idade => montarLinhaDeAcerto(nomearIdade(idade.faixa), idade))
    }
  ];
}

export const explicarPrivacidade = (): string => `Grupos com menos de ${MINIMO_DE_PARTIDAS_POR_GRUPO} partidas não aparecem, para ninguém ser reconhecido. Por isso, algum caso ou alguma idade pode faltar.`;

function montarLinhaDeAcerto(nome: string, acerto: AcertoDePrimeira, extras: readonly string[] = []): LinhaDoQuadro {
  const parte = calcularParteCerta(acerto);
  return { nome, parte, valor: escreverPorcentagem(parte), outros: [escreverNumero(acerto.partidas), ...extras] };
}
