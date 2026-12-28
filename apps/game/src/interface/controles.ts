import type { Ponto } from '../dominio/deslocamento';
import { TEXTOS } from '../textos';
import { criarElemento } from './elementos';

export type Comando = 'confirmar' | 'cancelar' | 'menu' | 'mapa' | 'esperar' | 'radio' | 'cima' | 'baixo';
type Sentido = 'cima' | 'baixo' | 'esquerda' | 'direita';

const SENTIDOS: Readonly<Record<string, Sentido>> = {
  arrowup: 'cima', w: 'cima', arrowdown: 'baixo', s: 'baixo',
  arrowleft: 'esquerda', a: 'esquerda', arrowright: 'direita', d: 'direita'
};
const COMANDOS: Readonly<Record<string, Comando>> = {
  z: 'confirmar', enter: 'confirmar', x: 'cancelar', escape: 'cancelar', p: 'cancelar', c: 'menu', tab: 'menu', m: 'mapa', ' ': 'esperar', r: 'radio'
};
const TECLA_DE_CORRER = 'shift';
const TECLAS_DE_PAUSA = new Set(['p', 'escape']);
const PASSO_DA_ROLAGEM = 90;
const PASSO_DO_FOCO: Readonly<Record<Sentido, number>> = { cima: -1, esquerda: -1, baixo: 1, direita: 1 };

interface EstadoDaInterface {
  painelOcupado(): boolean;
  janelaAberta(): boolean;
  pausar(): void;
}

export class Controles {
  private readonly pressionados = new Set<Sentido>();
  private segurandoCorrer = false;
  private corridaLigada = false;
  private readonly ouvintes = new Set<(comando: Comando) => void>();

  constructor(private readonly estado: EstadoDaInterface) {
    window.addEventListener('keydown', evento => this.reservarParaAJanela(evento), { capture: true });
    window.addEventListener('keydown', evento => this.aoPressionar(evento));
    window.addEventListener('keyup', ({ key }) => this.aoSoltar(key.toLowerCase()));
    window.addEventListener('blur', () => this.soltarTudo());
  }

  get direcao(): Ponto {
    const eixo = (positivo: Sentido, negativo: Sentido): number => Number(this.pressionados.has(positivo)) - Number(this.pressionados.has(negativo));
    return { x: eixo('direita', 'esquerda'), y: eixo('baixo', 'cima') };
  }

  get correndo(): boolean {
    return this.segurandoCorrer || this.corridaLigada;
  }

  ouvir(ouvinte: (comando: Comando) => void): () => void {
    this.ouvintes.add(ouvinte);
    return () => this.ouvintes.delete(ouvinte);
  }

  acionar(comando: Comando): void {
    if (this.interfaceAberta()) this.acionarBotaoEmFoco(comando);
    else this.avisar(comando);
  }

  private interfaceAberta(): boolean {
    return this.estado.painelOcupado() || this.estado.janelaAberta();
  }

  private reservarParaAJanela(evento: KeyboardEvent): void {
    if (!this.estado.janelaAberta()) return;
    evento.stopImmediatePropagation();
    this.aoPressionar(evento);
  }

  private pausar(evento: KeyboardEvent): void {
    evento.preventDefault();
    this.soltarTudo();
    if (!evento.repeat) this.estado.pausar();
  }

  private avisar(comando: Comando): void {
    [...this.ouvintes].forEach(ouvinte => ouvinte(comando));
  }

  montarToque(container: HTMLElement): void {
    const direcional = criarElemento('div', { classe: 'direcional' });
    (['cima', 'esquerda', 'direita', 'baixo'] as const).forEach(sentido => direcional.append(this.criarBotaoDeSentido(sentido)));
    const comandos = criarElemento('div', { classe: 'comandos' }, [
      this.criarBotaoDeCorrer(),
      this.criarBotaoDeComando('B', 'cancelar'),
      this.criarBotaoDeComando('A', 'confirmar')
    ]);
    container.append(direcional, comandos);
  }

  private aoPressionar(evento: KeyboardEvent): void {
    const tecla = evento.key.toLowerCase();
    if (tecla === TECLA_DE_CORRER) this.segurandoCorrer = true;
    const usaAtalhoDoNavegador = evento.ctrlKey || evento.metaKey || evento.altKey;
    if (usaAtalhoDoNavegador) return;
    if (TECLAS_DE_PAUSA.has(tecla) && !this.estado.janelaAberta()) return this.pausar(evento);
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
    const temFoco = document.activeElement !== document.body;
    const tecladoNativo = [' ', 'Tab'].includes(evento.key) || (evento.key === 'Enter' && temFoco);
    if (comando && !tecladoNativo && !evento.repeat) this.acionarBotaoEmFoco(comando);
  }

  private moverFoco(passo: number): void {
    const botoes = botoesAtivos();
    if (botoes.length === 1) document.querySelector('.janela .folha')?.scrollBy({ top: passo * PASSO_DA_ROLAGEM });
    const atual = botoes.findIndex(botao => botao === document.activeElement);
    botoes[(atual + passo + botoes.length) % botoes.length]?.focus();
  }

  private acionarBotaoEmFoco(comando: Comando): void {
    const botoes = botoesAtivos();
    if (comando === 'cancelar') botoes.find(botao => 'cancelar' in botao.dataset)?.click();
    if (comando !== 'confirmar') return;
    (botoes.find(botao => botao === document.activeElement) ?? botoes[0])?.click();
  }

  private aoSoltar(tecla: string): void {
    if (tecla === TECLA_DE_CORRER) this.segurandoCorrer = false;
    this.soltar(SENTIDOS[tecla]);
  }

  private soltarTudo(): void {
    this.pressionados.clear();
    this.segurandoCorrer = false;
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

  private criarBotaoDeCorrer(): HTMLButtonElement {
    const botao = criarBotaoDeToque(TEXTOS.correr, TEXTOS.correr);
    botao.classList.add('correr');
    botao.setAttribute('aria-pressed', 'false');
    botao.addEventListener('pointerdown', () => {
      this.corridaLigada = !this.corridaLigada;
      botao.setAttribute('aria-pressed', String(this.corridaLigada));
    });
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
  const botoes = document.querySelectorAll<HTMLButtonElement>(janelaAberta ? '.janela button' : '.binoculo:not([hidden]) button, .pontos:not([hidden]) button, .painel button');
  return [...botoes].filter(botao => !botao.closest('[inert], [hidden]') && !botao.disabled);
}
