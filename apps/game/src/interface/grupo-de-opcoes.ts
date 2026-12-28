import { criarBotao, criarElemento } from './elementos';

export interface GrupoDeOpcoes<Valor> {
  readonly titulo: string;
  readonly opcoes: readonly { readonly valor: Valor; readonly rotulo: string }[];
  readonly emUso: Valor;
  readonly aoEscolher: (valor: Valor) => void;
}

export function criarGrupoDeOpcoes<Valor>({ titulo, opcoes, emUso, aoEscolher }: GrupoDeOpcoes<Valor>): HTMLElement {
  const botoes = opcoes.map(({ valor, rotulo }) => {
    const botao = criarBotao(rotulo, () => {
      aoEscolher(valor);
      marcarEscolhido(botoes, botao);
    });
    return botao;
  });
  marcarEscolhido(botoes, botoes[opcoes.findIndex(({ valor }) => valor === emUso)]);
  const grupo = criarElemento('div', { classe: 'grupo-de-opcoes' }, [criarElemento('h3', { texto: titulo }), criarElemento('div', { classe: 'fileira-de-opcoes' }, botoes)]);
  grupo.setAttribute('role', 'group');
  grupo.setAttribute('aria-label', titulo);
  return grupo;
}

function marcarEscolhido(botoes: readonly HTMLButtonElement[], escolhido: HTMLButtonElement | undefined): void {
  botoes.forEach(botao => botao.setAttribute('aria-pressed', String(botao === escolhido)));
}
