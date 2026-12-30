import { ENVIO_DAS_ESTATISTICAS, MOVIMENTOS, SONS, TAMANHOS_DO_TEXTO, VELOCIDADES_DO_TEXTO } from '../dominio/preferencias';
import type { Preferencias } from '../dominio/preferencias';
import type { Progresso } from '../dominio/progresso';
import { buscarZona, moradores, totalDeCasosPrevistos } from '../conteudo/biblioteca';
import { DESCRICOES_DO_MENU, ROTULOS_DAS_OPCOES, ROTULOS_DO_ANDAMENTO, TEXTOS, TITULOS_DAS_OPCOES } from '../textos';
import { criarElemento } from './elementos';
import { criarGrupoDeOpcoes } from './grupo-de-opcoes';
import type { GuardaDasPreferencias } from './guarda-das-preferencias';
import type { Janela, OpcaoDescrita } from './janela';

export const descreverOpcaoDoMenu = (rotulo: string): OpcaoDescrita => ({ rotulo, descricao: DESCRICOES_DO_MENU[rotulo] ?? '' });

export function criarTelaDePausa(progresso: Progresso): HTMLElement {
  const andamento = [
    [ROTULOS_DO_ANDAMENTO.zona, buscarZona(progresso.zonaAtual).nome],
    [ROTULOS_DO_ANDAMENTO.fichas, `${progresso.contarCompletas()}/${totalDeCasosPrevistos}`],
    [ROTULOS_DO_ANDAMENTO.patinhas, String(progresso.contarPatinhas())],
    [ROTULOS_DO_ANDAMENTO.resgatados, `${progresso.contarResgatados()}/${moradores.animais.length}`]
  ] as const;
  return criarElemento('div', { classe: 'pausa' }, [
    criarElemento('h2', { texto: TEXTOS.pausa }),
    criarElemento('dl', { classe: 'andamento' }, andamento.map(([rotulo, valor]) => criarMedida(rotulo, valor)))
  ]);
}

function criarMedida(rotulo: string, valor: string): HTMLElement {
  return criarElemento('div', {}, [criarElemento('dt', { texto: rotulo }), criarElemento('dd', { texto: valor })]);
}

export function criarAvisoDeSaida(): HTMLElement {
  return criarElemento('div', { classe: 'aviso-de-saida' }, [
    criarElemento('h2', { texto: TEXTOS.sairAgora }),
    criarElemento('p', { texto: TEXTOS.avisoDeSaida })
  ]);
}

export async function mostrarOpcoes(janela: Janela, preferencias: GuardaDasPreferencias, enviaEstatisticas: boolean): Promise<void> {
  await janela.abrir(criarTelaDeOpcoes(preferencias, enviaEstatisticas), TEXTOS.pronto);
}

function criarTelaDeOpcoes(preferencias: GuardaDasPreferencias, enviaEstatisticas: boolean): HTMLElement {
  return criarElemento('div', { classe: 'opcoes-do-jogo' }, [
    criarElemento('h2', { texto: TEXTOS.opcoes }),
    criarElemento('p', { classe: 'subtitulo', texto: TEXTOS.sobreAsOpcoes }),
    criarGrupo('som', SONS, preferencias),
    criarGrupo('tamanhoDoTexto', TAMANHOS_DO_TEXTO, preferencias),
    criarGrupo('velocidadeDoTexto', VELOCIDADES_DO_TEXTO, preferencias),
    criarGrupo('movimento', MOVIMENTOS, preferencias),
    ...(enviaEstatisticas ? [criarGrupo('estatisticas', ENVIO_DAS_ESTATISTICAS, preferencias)] : [])
  ]);
}

function criarGrupo<Nome extends keyof Preferencias>(nome: Nome, valores: readonly Preferencias[Nome][], preferencias: GuardaDasPreferencias): HTMLElement {
  const rotulos: Readonly<Record<Preferencias[Nome], string>> = ROTULOS_DAS_OPCOES[nome];
  return criarGrupoDeOpcoes({
    titulo: TITULOS_DAS_OPCOES[nome],
    opcoes: valores.map(valor => ({ valor, rotulo: rotulos[valor] })),
    emUso: preferencias.atuais[nome],
    aoEscolher: valor => preferencias.mudar({ [nome]: valor })
  });
}
