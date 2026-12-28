import { criarBotao, criarElemento } from './elementos';

export class Janela {
  constructor(private readonly container: HTMLElement) {}

  get aberta(): boolean {
    return !this.container.hidden;
  }

  abrir(conteudo: HTMLElement, rotulo: string): Promise<void> {
    return new Promise(resolver => {
      const botao = criarBotao(rotulo, () => {
        this.container.hidden = true;
        this.container.replaceChildren();
        resolver();
      });
      this.container.replaceChildren(criarElemento('div', { classe: 'folha' }, [conteudo, botao]));
      this.container.hidden = false;
      botao.focus({ preventScroll: true });
      this.container.firstElementChild?.scrollTo(0, 0);
    });
  }
}
