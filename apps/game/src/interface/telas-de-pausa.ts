import { ENVIO_DAS_ESTATISTICAS, MOVIMENTOS, SONS, TAMANHOS_DO_TEXTO, VELOCIDADES_DO_TEXTO } from '../dominio/preferencias';
import type { Preferencias } from '../dominio/preferencias';
import type { Progresso } from '../dominio/progresso';
import { buscarZona } from '../conteudo/biblioteca';
import { resumirAndamento, ROTULOS_DAS_OPCOES, TEXTOS, TITULOS_DAS_OPCOES } from '../textos';
import { criarElemento } from './elementos';
import { criarGrupoDeOpcoes } from './grupo-de-opcoes';
import type { GuardaDasPreferencias } from './guarda-das-preferencias';
import type { Janela } from './janela';

export function criarTelaDePausa(progresso: Progresso): HTMLElement {
  const resumo = resumirAndamento(buscarZona(progresso.zonaAtual).nome, progresso.contarCompletas(), progresso.contarResgatados());
  return criarElemento('div', { classe: 'pausa' }, [
    criarElemento('h2', { texto: TEXTOS.pausa }),
    criarElemento('p', { classe: 'subtitulo', texto: resumo })
  ]);
}

export function criarAvisoDeSaida(): HTMLElement {
  return criarElemento('div', { classe: 'pausa' }, [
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
