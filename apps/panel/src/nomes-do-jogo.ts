import { buscarAcao, buscarCaso, buscarSinal, casosDisponiveis } from '../../game/src/conteudo/biblioteca';
import type { Caso } from '../../game/src/conteudo/esquemas';
import { SENTIMENTOS, TEMAS_DO_RELATORIO, TEXTOS } from '../../game/src/textos';
import type { Tema } from '../../../packages/shared/src/evento-de-aprendizagem.ts';
import type { ErroFrequente, GrupoDeIdade } from '../../../packages/shared/src/indicadores.ts';

export interface PerguntaPorExtenso {
  readonly pergunta: string;
  readonly escolha: string;
}

type PerguntaDoJogo = Pick<ErroFrequente, 'casoId' | 'item' | 'acaoEscolhida'>;

const ACOES_SEM_CADASTRO: Readonly<Record<string, string>> = { chamarApoio: TEXTOS.chamarApoio, provocou: 'Andar enquanto o animal encara', recuou: 'Recuar na hora certa' };
const DESTINOS_DO_CARTAO: Readonly<Record<string, string>> = { anotar: 'Anotar no registro', proteger: 'Guardar e não mostrar' };
const IDADES: Readonly<Record<GrupoDeIdade, string>> = { de12a14: '12 a 14 anos', de15a17: '15 a 17 anos', adulto: '18 anos ou mais', naoInformada: 'Não disse a idade' };

export const nomearIdade = (faixa: GrupoDeIdade): string => IDADES[faixa];
export const nomearTema = (tema: Tema): string => TEMAS_DO_RELATORIO[tema].nome;

export function nomearCaso(casoId: string): string {
  const caso = casosDisponiveis.find(({ id }) => id === casoId);
  return caso ? `${casoId} · ${caso.titulo}` : casoId;
}

const DESCREVER_PERGUNTA: Readonly<Record<Tema, (pergunta: PerguntaDoJogo) => PerguntaPorExtenso>> = {
  sinais: ({ item, acaoEscolhida }) => ({ pergunta: `O que o animal sente? (${buscarSinal(item).rotulo})`, escolha: Object.entries(SENTIMENTOS).find(([id]) => id === acaoEscolhida)?.[1] ?? acaoEscolhida }),
  calma: ({ item, acaoEscolhida }) => ({ pergunta: item === 'recuo' ? 'Recuar com calma' : 'Ganhar a confiança do animal', escolha: ACOES_SEM_CADASTRO[acaoEscolhida] ?? buscarAcao(acaoEscolhida).rotulo }),
  mausTratos: ({ casoId, item, acaoEscolhida }) => ({ pergunta: `É sinal de maus-tratos? (${buscarPonto(buscarCaso(casoId), item)})`, escolha: acaoEscolhida === 'sinal' ? TEXTOS.ehSinal : TEXTOS.naoEhSinal }),
  registro: ({ casoId, item, acaoEscolhida }) => ({ pergunta: `O que fazer com: ${buscarCartao(buscarCaso(casoId), item)}`, escolha: DESTINOS_DO_CARTAO[acaoEscolhida] ?? acaoEscolhida }),
  decisao: ({ casoId, item, acaoEscolhida }) => descreverDecisao(buscarCaso(casoId), item, acaoEscolhida)
};

export function descreverPergunta(erro: PerguntaDoJogo & { readonly tema: Tema }): PerguntaPorExtenso {
  try {
    return DESCREVER_PERGUNTA[erro.tema](erro);
  } catch {
    return { pergunta: `${nomearTema(erro.tema)} (${erro.item})`, escolha: erro.acaoEscolhida };
  }
}

const buscarPonto = (caso: Caso, item: string): string => (caso.tipo === 2 ? caso.pontos.find(({ id }) => id === item)?.rotulo : undefined) ?? item;
const buscarCartao = (caso: Caso, item: string): string => (caso.tipo === 4 ? caso.cartoes.find(({ id }) => id === item)?.texto : undefined) ?? item;

function descreverDecisao(caso: Caso, item: string, acaoEscolhida: string): PerguntaPorExtenso {
  if (caso.tipo === 1) return { pergunta: item, escolha: acaoEscolhida };
  const { pergunta, decisoes } = caso.tipo === 3 && item === 'reacao' ? caso.reacao : caso;
  return { pergunta, escolha: decisoes.find(({ id }) => id === acaoEscolhida)?.rotulo ?? acaoEscolhida };
}
