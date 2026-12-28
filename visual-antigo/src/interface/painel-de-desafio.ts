import type { Patinhas, TipoDeDesafio } from '../dominio/desafios';
import { DESAFIOS, RESULTADOS_DO_DESAFIO, TEXTOS } from '../textos';
import { BotaoDeSegurar } from './botao-de-segurar';
import { ControleDeDirecao } from './controle-de-direcao';
import { criarBotao, criarElemento } from './elementos';
import type { ComandoDoJogador, EntradaDoDesafio } from './entrada-do-desafio';

export class PainelDeDesafio {
  readonly elemento: HTMLElement;
  private readonly entrada: EntradaDoDesafio;
  private readonly titulo: HTMLElement;
  private readonly instrucao: HTMLElement;
  private readonly controles: HTMLElement;

  constructor(tipo: TipoDeDesafio, aoVoltar: () => void) {
    const { titulo, instrucao } = DESAFIOS[tipo];
    this.entrada = tipo === 'esquiva' ? new ControleDeDirecao() : new BotaoDeSegurar();
    const voltar = criarBotao(TEXTOS.voltar, aoVoltar);
    voltar.dataset.cancelar = '';
    this.titulo = criarElemento('strong', { texto: titulo });
    this.instrucao = criarElemento('p', { texto: instrucao });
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
    const { elemento } = this.entrada;
    if (elemento.textContent !== comando) elemento.textContent = comando;
  }

  mostrarResultado(patinhas: Patinhas): void {
    const { titulo, mensagem } = RESULTADOS_DO_DESAFIO[patinhas];
    this.titulo.textContent = titulo;
    this.instrucao.textContent = mensagem;
    this.controles.inert = true;
  }

  encerrar(): void {
    this.entrada.encerrar();
  }
}
