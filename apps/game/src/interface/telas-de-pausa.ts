import { MOVIMENTOS, SONS, TAMANHOS_DO_TEXTO, VELOCIDADES_DO_TEXTO } from '../dominio/preferencias';
import type { Preferencias } from '../dominio/preferencias';
import type { Progresso } from '../dominio/progresso';
import { buscarZona } from '../conteudo/biblioteca';
import { resumirAndamento, ROTULOS_DAS_OPCOES, TEXTOS, TITULOS_DAS_OPCOES } from '../textos';
import { criarBotao, criarElemento } from './elementos';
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

export async function mostrarOpcoes(janela: Janela, preferencias: GuardaDasPreferencias): Promise<void> {
  await janela.abrir(criarTelaDeOpcoes(preferencias), TEXTOS.pronto);
}

function criarTelaDeOpcoes(preferencias: GuardaDasPreferencias): HTMLElement {
  return criarElemento('div', { classe: 'opcoes-do-jogo' }, [
    criarElemento('h2', { texto: TEXTOS.opcoes }),
    criarElemento('p', { classe: 'subtitulo', texto: TEXTOS.sobreAsOpcoes }),
    criarGrupo('som', SONS, preferencias),
    criarGrupo('tamanhoDoTexto', TAMANHOS_DO_TEXTO, preferencias),
    criarGrupo('velocidadeDoTexto', VELOCIDADES_DO_TEXTO, preferencias),
    criarGrupo('movimento', MOVIMENTOS, preferencias)
  ]);
}

function criarGrupo<Nome extends keyof Preferencias>(nome: Nome, valores: readonly Preferencias[Nome][], preferencias: GuardaDasPreferencias): HTMLElement {
  const rotulos: Readonly<Record<Preferencias[Nome], string>> = ROTULOS_DAS_OPCOES[nome];
  const botoes = valores.map(valor => {
    const botao = criarBotao(rotulos[valor], () => {
      preferencias.mudar({ [nome]: valor });
      marcarEscolhido(botoes, botao);
    });
    return botao;
  });
  const emUso = botoes[valores.indexOf(preferencias.atuais[nome])];
  if (emUso) marcarEscolhido(botoes, emUso);
  const grupo = criarElemento('div', { classe: 'grupo-de-opcoes' }, [criarElemento('h3', { texto: TITULOS_DAS_OPCOES[nome] }), criarElemento('div', { classe: 'fileira-de-opcoes' }, botoes)]);
  grupo.setAttribute('role', 'group');
  grupo.setAttribute('aria-label', TITULOS_DAS_OPCOES[nome]);
  return grupo;
}

function marcarEscolhido(botoes: readonly HTMLButtonElement[], escolhido: HTMLButtonElement): void {
  botoes.forEach(botao => botao.setAttribute('aria-pressed', String(botao === escolhido)));
}
