import type { Ponto } from '../dominio/deslocamento';
import { criarElemento } from './elementos';

export type Comando = 'confirmar' | 'cancelar' | 'menu' | 'esperar' | 'radio' | 'cima' | 'baixo';
type Sentido = 'cima' | 'baixo' | 'esquerda' | 'direita';

const SENTIDOS: Readonly<Record<string, Sentido>> = {
  arrowup: 'cima', w: 'cima', arrowdown: 'baixo', s: 'baixo',
  arrowleft: 'esquerda', a: 'esquerda', arrowright: 'direita', d: 'direita'
};
const COMANDOS: Readonly<Record<string, Comando>> = {
  z: 'confirmar', enter: 'confirmar', x: 'cancelar', escape: 'cancelar', c: 'menu', tab: 'menu', ' ': 'esperar', r: 'radio'
};
const PASSO_DO_FOCO: Readonly<Record<Sentido, number>> = { cima: -1, esquerda: -1, baixo: 1, direita: 1 };

export class Controles {
  private readonly pressionados = new Set<Sentido>();
  private readonly ouvintes = new Set<(comando: Comando) => void>();

  constructor(private readonly interfaceAberta: () => boolean) {
    window.addEventListener('keydown', evento => this.aoPressionar(evento));
    window.addEventListener('keyup', ({ key }) => this.soltar(SENTIDOS[key.toLowerCase()]));
    window.addEventListener('blur', () => this.pressionados.clear());
  }

  get direcao(): Ponto {
    const eixo = (positivo: Sentido, negativo: Sentido): number => Number(this.pressionados.has(positivo)) - Number(this.pressionados.has(negativo));
    return { x: eixo('direita', 'esquerda'), y: eixo('baixo', 'cima') };
  }

  ouvir(ouvinte: (comando: Comando) => void): () => void {
    this.ouvintes.add(ouvinte);
    return () => this.ouvintes.delete(ouvinte);
  }

  acionar(comando: Comando): void {
    if (this.interfaceAberta()) this.acionarBotaoEmFoco(comando);
    else this.avisar(comando);
  }

  private avisar(comando: Comando): void {
    [...this.ouvintes].forEach(ouvinte => ouvinte(comando));
  }

  montarToque(container: HTMLElement): void {
    const direcional = criarElemento('div', { classe: 'direcional' });
    (['cima', 'esquerda', 'direita', 'baixo'] as const).forEach(sentido => direcional.append(this.criarBotaoDeSentido(sentido)));
    const comandos = criarElemento('div', { classe: 'comandos' }, [
      this.criarBotaoDeComando('B', 'cancelar'),
      this.criarBotaoDeComando('A', 'confirmar')
    ]);
    container.append(direcional, comandos);
  }

  private aoPressionar(evento: KeyboardEvent): void {
    const tecla = evento.key.toLowerCase();
    const sentido = SENTIDOS[tecla];
    const comando = COMANDOS[tecla];
    if (this.interfaceAberta()) this.navegarNaInterface(evento, sentido, comando);
    else if (sentido) this.iniciarSentido(sentido, evento.repeat);
    else if (comando && !evento.repeat) this.acionar(comando);
    if (sentido || (comando && !this.interfaceAberta())) evento.preventDefault();
  }

  private iniciarSentido(sentido: Sentido, repeticao: boolean): void {
    this.pressionados.add(sentido);
    if (!repeticao && (sentido === 'cima' || sentido === 'baixo')) this.avisar(sentido);
  }

  private navegarNaInterface(evento: KeyboardEvent, sentido?: Sentido, comando?: Comando): void {
    this.pressionados.clear();
    if (sentido) this.moverFoco(PASSO_DO_FOCO[sentido]);
    if (evento.repeat && evento.key === 'Enter') evento.preventDefault();
    const tecladoNativo = ['Enter', 'Tab', ' '].includes(evento.key);
    if (comando && !tecladoNativo && !evento.repeat) this.acionarBotaoEmFoco(comando);
  }

  private moverFoco(passo: number): void {
    const botoes = botoesAtivos();
    const atual = botoes.findIndex(botao => botao === document.activeElement);
    botoes[(atual + passo + botoes.length) % botoes.length]?.focus();
  }

  private acionarBotaoEmFoco(comando: Comando): void {
    const botoes = botoesAtivos();
    if (comando === 'cancelar') botoes.find(botao => 'cancelar' in botao.dataset)?.click();
    if (comando !== 'confirmar') return;
    (botoes.find(botao => botao === document.activeElement) ?? botoes[0])?.click();
  }

  private soltar(sentido?: Sentido): void {
    if (sentido) this.pressionados.delete(sentido);
  }

  criarBotaoDeSentido(sentido: Sentido, rotulo = ''): HTMLButtonElement {
    const botao = criarBotaoDeToque(rotulo, rotulo || sentido);
    if (!rotulo) botao.classList.add(`seta-${sentido}`);
    botao.addEventListener('pointerdown', evento => {
      botao.setPointerCapture(evento.pointerId);
      if (this.interfaceAberta()) this.moverFoco(PASSO_DO_FOCO[sentido]);
      else this.pressionados.add(sentido);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(nome => botao.addEventListener(nome, () => this.soltar(sentido)));
    return botao;
  }

  private criarBotaoDeComando(rotulo: string, comando: Comando): HTMLButtonElement {
    const botao = criarBotaoDeToque(rotulo, comando);
    botao.addEventListener('pointerdown', () => this.acionar(comando));
    return botao;
  }
}

function criarBotaoDeToque(rotulo: string, descricao: string): HTMLButtonElement {
  const botao = criarElemento('button', { texto: rotulo });
  botao.type = 'button';
  botao.tabIndex = -1;
  botao.setAttribute('aria-label', descricao);
  botao.addEventListener('pointerdown', evento => evento.preventDefault());
  return botao;
}

function botoesAtivos(): HTMLButtonElement[] {
  const janelaAberta = document.querySelector('.janela:not([hidden])') !== null;
  const botoes = document.querySelectorAll<HTMLButtonElement>(janelaAberta ? '.janela button' : '.binoculo:not([hidden]) button, .painel button');
  return [...botoes].filter(botao => !botao.closest('[inert], [hidden]') && !botao.disabled);
}
