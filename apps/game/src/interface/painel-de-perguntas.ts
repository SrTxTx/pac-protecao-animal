import { criarBotao, criarElemento } from './elementos';
import type { Painel } from './painel';

export interface OpcaoDeResposta<Id extends string = string> {
  readonly id: Id;
  readonly rotulo: string;
}

export interface Pergunta<Id extends string> {
  readonly titulo: string;
  readonly mensagem: string;
  readonly opcoes: readonly OpcaoDeResposta<Id>[];
  readonly descartadas?: ReadonlySet<string>;
}

export function perguntar<Id extends string>(painel: Painel, { titulo, mensagem, opcoes, descartadas }: Pergunta<Id>): Promise<Id> {
  return new Promise(resolver => {
    const botoes = opcoes.map(({ id, rotulo }) => {
      const botao = criarBotao(rotulo, () => resolver(id));
      botao.disabled = descartadas?.has(id) ?? false;
      return botao;
    });
    painel.ocupar(
      criarElemento('div', { classe: 'pergunta' }, [
        criarElemento('strong', { texto: titulo }),
        criarElemento('p', { texto: mensagem }),
        criarElemento('div', { classe: 'opcoes' }, botoes)
      ])
    );
    botoes.find(botao => !botao.disabled)?.focus({ preventScroll: true });
  });
}
