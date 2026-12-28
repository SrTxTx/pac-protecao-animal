import { TEXTOS } from '../textos';
import { criarBotao, criarElemento } from './elementos';

export class Painel {
  private emUso = false;

  constructor(private readonly container: HTMLElement) {}

  get ocupado(): boolean {
    return this.emUso;
  }

  mostrarDica(texto: string): void {
    this.exibir(criarElemento('p', { classe: 'dica', texto }));
  }

  exibir(conteudo: HTMLElement): void {
    this.emUso = false;
    this.container.replaceChildren(conteudo);
  }

  ocupar(conteudo: HTMLElement): void {
    this.emUso = true;
    this.container.replaceChildren(conteudo);
  }

  async conversar(autor: string, paginas: readonly string[], rotuloFinal: string = TEXTOS.continuar): Promise<void> {
    for (const [indice, pagina] of paginas.entries())
      await this.mostrarPagina(autor, pagina, indice === paginas.length - 1 ? rotuloFinal : TEXTOS.continuar);
    this.emUso = false;
  }

  private mostrarPagina(autor: string, pagina: string, rotulo: string): Promise<void> {
    return new Promise(resolver => {
      const botao = criarBotao(rotulo, resolver);
      this.ocupar(
        criarElemento('div', { classe: 'conversa' }, [
          criarElemento('strong', { texto: autor }),
          criarElemento('p', { texto: pagina }),
          botao
        ])
      );
      botao.focus();
    });
  }
}
