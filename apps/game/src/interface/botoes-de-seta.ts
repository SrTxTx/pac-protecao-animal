import { SEM_DIRECAO, VETORES } from '../dominio/comando';
import type { ComandoDoJogador, Sentido } from '../dominio/comando';
import { criarElemento } from './elementos';
import { EVENTOS_DE_SOLTAR } from './entrada-do-desafio';
import type { EntradaDoDesafio } from './entrada-do-desafio';

const TECLAS: Readonly<Record<string, Sentido>> = {
  arrowleft: 'esquerda', a: 'esquerda', arrowup: 'cima', w: 'cima', arrowdown: 'baixo', s: 'baixo', arrowright: 'direita', d: 'direita'
};
const SIMBOLOS: Readonly<Record<Sentido, string>> = { esquerda: '◀', cima: '▲', baixo: '▼', direita: '▶' };

export class BotoesDeSeta implements EntradaDoDesafio {
  readonly elemento: HTMLElement;
  private readonly orientacao = criarElemento('p', { classe: 'orientacao' });
  private readonly encerramento = new AbortController();
  private readonly botoes: ReadonlyMap<Sentido, HTMLButtonElement>;
  private pressionados: readonly Sentido[] = [];

  constructor(sentidos: readonly Sentido[], private readonly rotulos: Readonly<Partial<Record<Sentido, string>>> = {}) {
    const { signal } = this.encerramento;
    this.botoes = new Map(sentidos.map(sentido => [sentido, this.criarBotao(sentido)]));
    this.elemento = criarElemento('div', { classe: 'setas' }, [this.orientacao, criarElemento('div', { classe: 'fileira-de-setas' }, [...this.botoes.values()])]);
    this.elemento.tabIndex = -1;
    window.addEventListener('keydown', evento => this.aoUsarTecla(evento, true), { capture: true, signal });
    window.addEventListener('keyup', evento => this.aoUsarTecla(evento, false), { capture: true, signal });
    window.addEventListener('blur', () => this.definir([]), { signal });
  }

  get comando(): ComandoDoJogador {
    const atual = this.pressionados.at(-1);
    return { segurando: false, direcao: atual ? VETORES[atual] : SEM_DIRECAO };
  }

  orientar(texto: string): void {
    if (this.orientacao.textContent !== texto) this.orientacao.textContent = texto;
  }

  encerrar(): void {
    this.definir([]);
    this.encerramento.abort();
  }

  private criarBotao(sentido: Sentido): HTMLButtonElement {
    const botao = criarElemento('button', { classe: `seta-colorida cor-${sentido}`, texto: SIMBOLOS[sentido] });
    botao.type = 'button';
    botao.tabIndex = -1;
    const rotulo = this.rotulos[sentido];
    botao.setAttribute('aria-label', rotulo ?? sentido);
    if (rotulo) botao.append(criarElemento('span', { texto: rotulo }));
    botao.addEventListener('pointerdown', evento => {
      evento.preventDefault();
      botao.setPointerCapture(evento.pointerId);
      this.apertar(sentido);
    });
    EVENTOS_DE_SOLTAR.forEach(nome => botao.addEventListener(nome, () => this.soltar(sentido)));
    botao.addEventListener('contextmenu', evento => evento.preventDefault());
    return botao;
  }

  private aoUsarTecla(evento: KeyboardEvent, pressionada: boolean): void {
    const sentido = TECLAS[evento.key.toLowerCase()];
    if (!sentido) return;
    evento.preventDefault();
    evento.stopImmediatePropagation();
    if (evento.repeat || !this.botoes.has(sentido)) return;
    if (pressionada) this.apertar(sentido);
    else this.soltar(sentido);
  }

  private apertar(sentido: Sentido): void {
    this.definir([...this.pressionados.filter(outro => outro !== sentido), sentido]);
  }

  private soltar(sentido: Sentido): void {
    this.definir(this.pressionados.filter(outro => outro !== sentido));
  }

  private definir(pressionados: readonly Sentido[]): void {
    this.pressionados = pressionados;
    this.botoes.forEach((botao, sentido) => botao.classList.toggle('pressionado', pressionados.at(-1) === sentido));
  }
}
