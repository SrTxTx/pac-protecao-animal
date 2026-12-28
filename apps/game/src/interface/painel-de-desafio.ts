import type { Patinhas, TipoDeDesafio } from '../dominio/desafios';
import { DESAFIOS, instruirDesafio, LICOES_DO_DESAFIO, LUGARES_DO_CARINHO, RESULTADOS_DO_DESAFIO, TEXTOS, TITULO_DA_LICAO } from '../textos';
import type { EspecieAcariciada } from '../dominio/carinho';
import type { ComandoDoJogador } from '../dominio/comando';
import { SENTIDOS } from '../dominio/comando';
import { BotaoDeSegurar } from './botao-de-segurar';
import { BotoesDeSeta } from './botoes-de-seta';
import { ControleDeDirecao } from './controle-de-direcao';
import { criarBotao, criarElemento } from './elementos';
import type { EntradaDoDesafio } from './entrada-do-desafio';

const ENTRADAS: Readonly<Partial<Record<TipoDeDesafio, (especie: EspecieAcariciada) => EntradaDoDesafio>>> = {
  esquiva: () => new ControleDeDirecao(),
  carinho: especie => new BotoesDeSeta(SENTIDOS, LUGARES_DO_CARINHO[especie]),
  folhas: () => new ControleDeDirecao(),
  melodia: () => new BotoesDeSeta(SENTIDOS),
  escudo: () => new BotoesDeSeta(SENTIDOS),
  equilibrio: () => new BotoesDeSeta(['esquerda', 'direita'])
};
const PAUSA_ANTES_DE_CONTINUAR = 700;
const criarEntrada = (tipo: TipoDeDesafio, especie: EspecieAcariciada): EntradaDoDesafio => ENTRADAS[tipo]?.(especie) ?? new BotaoDeSegurar();

export class PainelDeDesafio {
  readonly elemento: HTMLElement;
  private readonly entrada: EntradaDoDesafio;
  private readonly titulo: HTMLElement;
  private readonly instrucao: HTMLElement;
  private readonly controles: HTMLElement;

  constructor(private readonly tipo: TipoDeDesafio, especie: EspecieAcariciada, aoVoltar: () => void) {
    const { titulo } = DESAFIOS[tipo];
    this.entrada = criarEntrada(tipo, especie);
    const voltar = criarBotao(TEXTOS.voltar, aoVoltar);
    voltar.dataset.cancelar = '';
    this.titulo = criarElemento('strong', { texto: titulo });
    this.instrucao = criarElemento('p', { texto: instruirDesafio(tipo, especie) });
    this.controles = criarElemento('div', { classe: 'controles-do-desafio' }, [this.entrada.elemento, voltar]);
    this.elemento = criarElemento('div', { classe: 'caso desafio' }, [this.titulo, this.instrucao, this.controles]);
  }

  get comando(): ComandoDoJogador {
    return this.entrada.comando;
  }

  focar(): void {
    this.entrada.elemento.focus();
  }

  orientar(comando: string): void {
    this.entrada.orientar(comando);
  }

  mostrarResultado(patinhas: Patinhas, aoContinuar: () => void): void {
    const { titulo, mensagem } = RESULTADOS_DO_DESAFIO[patinhas];
    this.entrada.encerrar();
    this.titulo.textContent = titulo;
    this.instrucao.textContent = mensagem;
    this.controles.replaceChildren(criarLicao(this.tipo), criarContinuar(aoContinuar));
    this.elemento.classList.add('com-resultado');
  }

  encerrar(): void {
    this.entrada.encerrar();
  }
}

function criarLicao(tipo: TipoDeDesafio): HTMLElement {
  return criarElemento('p', { classe: 'licao' }, [criarElemento('strong', { texto: TITULO_DA_LICAO }), criarElemento('span', { texto: LICOES_DO_DESAFIO[tipo] })]);
}

function criarContinuar(aoContinuar: () => void): HTMLButtonElement {
  const botao = criarBotao(TEXTOS.continuar, aoContinuar);
  botao.disabled = true;
  window.setTimeout(() => {
    botao.disabled = false;
    botao.focus();
  }, PAUSA_ANTES_DE_CONTINUAR);
  return botao;
}
