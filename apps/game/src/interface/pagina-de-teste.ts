type Ouvinte = () => void;

export class ElementoDeTeste {
  hidden = false;
  inert = false;
  className = '';
  textContent = '';
  scrollTop = 0;
  children: ElementoDeTeste[] = [];
  parentElement: ElementoDeTeste | null = null;
  readonly dataset: Record<string, string> = {};
  readonly style: Record<string, string> = {};
  readonly atributos = new Map<string, string>();
  private readonly ouvintes = new Map<string, Ouvinte>();

  constructor(readonly tag: string) {}

  get firstElementChild(): ElementoDeTeste | null {
    return this.children[0] ?? null;
  }

  append(...filhos: ElementoDeTeste[]): void {
    filhos.forEach(filho => { filho.parentElement = this; });
    this.children.push(...filhos);
  }

  replaceChildren(...filhos: ElementoDeTeste[]): void {
    this.children = [];
    this.append(...filhos);
  }

  remove(): void {
    const pai = this.parentElement;
    if (pai) pai.children = pai.children.filter(filho => filho !== this);
  }

  setAttribute(nome: string, valor: string): void {
    this.atributos.set(nome, valor);
  }

  addEventListener(nome: string, ouvinte: Ouvinte): void {
    this.ouvintes.set(nome, ouvinte);
  }

  disparar(nome: string): void {
    this.ouvintes.get(nome)?.();
  }

  scrollTo(_x: number, y: number): void {
    this.scrollTop = y;
  }

  focus(): void {
    paginaDeTeste.emFoco = this;
  }

  listarTodos(): ElementoDeTeste[] {
    return [this, ...this.children.flatMap(filho => filho.listarTodos())];
  }

  buscarPorTag(tag: string): ElementoDeTeste[] {
    return this.listarTodos().filter(elemento => elemento.tag === tag);
  }

  lerTexto(): string {
    return this.listarTodos().map(({ textContent }) => textContent).join(' ');
  }
}

export const paginaDeTeste: { emFoco: ElementoDeTeste | null; createElement(tag: string): ElementoDeTeste } = {
  emFoco: null,
  createElement: tag => new ElementoDeTeste(tag)
};
