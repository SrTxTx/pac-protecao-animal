import { TEXTOS } from '../textos';
import { criarBotao, criarElemento } from './elementos';
import { TextoAosPoucos } from './texto-aos-poucos';

export interface OuvinteDasFalas {
  aoConversar(autor: string): void;
  aoEscrever(): void;
}

export class Painel {
  private emUso = false;

  constructor(private readonly container: HTMLElement, private readonly lerLetrasPorSegundo: () => number, private readonly ouvinte: OuvinteDasFalas) {}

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

  mostrarProgresso(titulo: string, mensagem: string): void {
    this.ocupar(criarElemento('div', { classe: 'pergunta' }, [criarElemento('strong', { texto: titulo }), criarElemento('p', { texto: mensagem })]));
  }

  async conversar(autor: string, paginas: readonly string[], rotuloFinal: string = TEXTOS.continuar): Promise<void> {
    this.ouvinte.aoConversar(autor);
    for (const [indice, pagina] of paginas.entries())
      await this.mostrarPagina(autor, pagina, indice === paginas.length - 1 ? rotuloFinal : TEXTOS.continuar);
    this.emUso = false;
  }

  private mostrarPagina(autor: string, pagina: string, rotulo: string): Promise<void> {
    return new Promise(resolver => {
      const fala = new TextoAosPoucos(pagina, this.lerLetrasPorSegundo(), () => this.ouvinte.aoEscrever());
      const botao = criarBotao(rotulo, () => (fala.completo ? resolver() : fala.completar()));
      this.ocupar(
        criarElemento('div', { classe: 'conversa' }, [
          criarElemento('strong', { texto: autor }),
          fala.elemento,
          botao
        ])
      );
      botao.focus();
    });
  }
}
