import { criarBotao, criarElemento } from './elementos';

export interface OpcaoDescrita {
  readonly rotulo: string;
  readonly descricao: string;
}

export type Opcao = string | OpcaoDescrita;

const lerRotulo = (opcao: Opcao): string => (typeof opcao === 'string' ? opcao : opcao.rotulo);

export class Janela {
  constructor(private readonly container: HTMLElement) {}

  get aberta(): boolean {
    return !this.container.hidden;
  }

  async abrir(conteudo: HTMLElement, rotulo: string): Promise<void> {
    await this.escolher(conteudo, [rotulo]);
  }

  escolher(conteudo: HTMLElement, opcoes: readonly Opcao[], aoCancelar = opcoes.length === 1 ? opcoes.map(lerRotulo)[0] : undefined): Promise<string> {
    return new Promise(resolver => {
      const botoes = opcoes.map(opcao => {
        const rotulo = lerRotulo(opcao);
        const botao = criarBotaoDaOpcao(opcao, () => {
          this.fechar();
          resolver(rotulo);
        });
        if (rotulo === aoCancelar) botao.dataset.cancelar = '';
        return botao;
      });
      this.mostrar(conteudo, botoes);
    });
  }

  sobrepor(conteudo: HTMLElement, rotuloDeVolta: string, origem: HTMLElement): void {
    const folhaAnterior = this.container.firstElementChild;
    if (!folhaAnterior) throw new Error('Não há tela aberta na janela para sobrepor');
    const rolagem = folhaAnterior.scrollTop;
    const voltar = criarBotao(rotuloDeVolta, () => {
      this.container.replaceChildren(folhaAnterior);
      folhaAnterior.scrollTo(0, rolagem);
      origem.focus({ preventScroll: true });
    });
    voltar.dataset.cancelar = '';
    this.mostrar(conteudo, [voltar]);
  }

  private mostrar(conteudo: HTMLElement, botoes: readonly HTMLButtonElement[]): void {
    this.container.replaceChildren(criarElemento('div', { classe: 'folha' }, [conteudo, criarElemento('div', { classe: 'escolhas' }, botoes)]));
    this.container.hidden = false;
    this.travarFundo(true);
    botoes[0]?.focus({ preventScroll: true });
    this.container.firstElementChild?.scrollTo(0, 0);
  }

  private fechar(): void {
    this.container.hidden = true;
    this.container.replaceChildren();
    this.travarFundo(false);
  }

  private travarFundo(travado: boolean): void {
    [...(this.container.parentElement?.children ?? [])].forEach(vizinho => {
      if (vizinho instanceof HTMLElement && vizinho !== this.container) vizinho.inert = travado;
    });
  }
}

function criarBotaoDaOpcao(opcao: Opcao, aoClicar: () => void): HTMLButtonElement {
  if (typeof opcao === 'string') return criarBotao(opcao, aoClicar);
  const botao = criarBotao('', aoClicar);
  botao.className = 'descrito';
  botao.append(criarElemento('strong', { texto: opcao.rotulo }), criarElemento('small', { texto: opcao.descricao }));
  return botao;
}
