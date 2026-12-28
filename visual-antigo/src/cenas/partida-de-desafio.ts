import { desenharDesafio, desenharResultado } from '../arte/desafios-em-cena';
import type { Gesto, Sinal } from '../conteudo/esquemas';
import { converterEmPatinhas, criarDesafio } from '../dominio/desafios';
import type { Desafio, Patinhas, TipoDeDesafio } from '../dominio/desafios';
import { PainelDeDesafio } from '../interface/painel-de-desafio';
import { orientarDesafio } from '../textos';
import type { ContextoDoJogo } from './contexto';

const INTERVALO_MAXIMO = 50;
const DURACAO_DO_RESULTADO = 1500;

export interface DesafioEscolhido {
  readonly tipo: TipoDeDesafio;
  readonly rodada: number;
}

export interface ReacaoAoDesafio {
  readonly gesto: Gesto;
  readonly sinal?: Sinal['id'];
}

export class PartidaDeDesafio {
  readonly resultado: Promise<Patinhas | null>;
  private readonly desafio: Desafio;
  private readonly painel: PainelDeDesafio;
  private finalizar: (patinhas: Patinhas | null) => void = () => undefined;
  private tempo = 0;
  private tempoDeResultado = 0;

  constructor(private readonly contexto: ContextoDoJogo, { tipo, rodada }: DesafioEscolhido, private readonly aoReagir: (reacao: ReacaoAoDesafio) => void) {
    this.desafio = criarDesafio(tipo, rodada);
    this.painel = new PainelDeDesafio(tipo, () => this.encerrar(null));
    this.resultado = new Promise(resolver => { this.finalizar = resolver; });
    contexto.legenda.esconder();
    contexto.painel.ocupar(this.painel.elemento);
    this.painel.focar();
  }

  avancar(intervaloDoQuadro: number): void {
    const intervalo = Math.min(intervaloDoQuadro, INTERVALO_MAXIMO);
    if (this.desafio.concluido) this.avancarResultado(intervalo);
    else this.jogar(intervalo);
  }

  private jogar(intervalo: number): void {
    const { desafio, painel } = this;
    this.tempo += intervalo;
    const { segurando, direcao } = painel.comando;
    if (desafio.tipo === 'esquiva') desafio.avancar(intervalo, direcao);
    else desafio.avancar(intervalo, segurando);
    painel.orientar(orientarDesafio(desafio));
    this.aoReagir(reagirAoDesafio(desafio, segurando));
    this.contexto.quadro.desenhar(pincel => desenharDesafio(pincel, desafio, this.tempo));
    if (desafio.concluido) this.mostrarResultado();
  }

  private mostrarResultado(): void {
    const patinhas = converterEmPatinhas(this.desafio.nota);
    this.painel.mostrarResultado(patinhas);
    this.contexto.quadro.desenhar(pincel => desenharResultado(pincel, patinhas));
  }

  private avancarResultado(intervalo: number): void {
    this.tempoDeResultado += intervalo;
    if (this.tempoDeResultado >= DURACAO_DO_RESULTADO) this.encerrar(converterEmPatinhas(this.desafio.nota));
  }

  private encerrar(patinhas: Patinhas | null): void {
    this.painel.encerrar();
    this.contexto.quadro.fechar();
    this.finalizar(patinhas);
  }
}

function reagirAoDesafio(desafio: Desafio, segurando: boolean): ReacaoAoDesafio {
  if (desafio.tipo === 'voz') {
    const gesto = segurando ? 'falando' : 'parado';
    return desafio.situacao === 'alta' ? { gesto, sinal: 'recuando' } : { gesto };
  }
  if (desafio.tipo === 'agua') return { gesto: 'oferecendo' };
  if (desafio.tipo === 'descida') {
    const sinal = desafio.atencao === 'olhando' ? 'orelhasBaixas' : 'farejando';
    return { gesto: desafio.progresso > 0.45 ? 'abaixando' : 'parado', sinal };
  }
  return { gesto: 'parado' };
}
