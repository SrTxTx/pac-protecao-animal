import { desenharDesafio, desenharResultado } from '../arte/desafios-em-cena';
import { EfeitosDoDesafio } from '../arte/efeitos-do-desafio';
import type { Pincel } from '../arte/pincel';
import { reagirAoDesafio } from '../arte/reacao-ao-desafio';
import type { ReacaoAoDesafio } from '../arte/reacao-ao-desafio';
import type { CorpoDoAnimal } from '../arte/animal-fisico';
import { converterEmPatinhas, criarDesafio } from '../dominio/desafios';
import type { Desafio, Patinhas } from '../dominio/desafios';
import type { DesafioEscolhido } from '../dominio/rodizio-de-desafios';
import { SonsDoDesafio, volumeDaMusicaDurante } from '../som/sons-do-desafio';
import { PainelDeDesafio } from '../interface/painel-de-desafio';
import { orientarDesafio } from '../textos';
import type { ContextoDoJogo } from './contexto';

const INTERVALO_MAXIMO = 50;
const FAISCAS_POR_PATINHA = 14;
const SOM_DAS_PATINHAS = { afinacoes: [1, 1.26, 1.5], intervalo: 0.17 };

export class PartidaDeDesafio {
  readonly resultado: Promise<Patinhas | null>;
  private readonly desafio: Desafio;
  private readonly painel: PainelDeDesafio;
  private finalizar: (patinhas: Patinhas | null) => void = () => undefined;
  private readonly efeitos = new EfeitosDoDesafio();
  private readonly sons = new SonsDoDesafio();
  private tempo = 0;
  private tempoDeResultado = 0;

  constructor(private readonly contexto: ContextoDoJogo, { tipo, rodada }: DesafioEscolhido, animal: CorpoDoAnimal, private readonly aoReagir: (reacao: ReacaoAoDesafio, intervalo: number) => void) {
    this.desafio = criarDesafio(tipo, rodada, animal.especie);
    this.painel = new PainelDeDesafio(tipo, animal.especie, () => this.encerrar(null));
    this.resultado = new Promise(resolver => { this.finalizar = resolver; });
    contexto.som.baixarMusica('desafio', volumeDaMusicaDurante(tipo));
    contexto.legenda.esconder();
    contexto.painel.ocupar(this.painel.elemento);
    this.painel.focar();
  }

  avancar(intervaloDoQuadro: number): void {
    const intervalo = Math.min(intervaloDoQuadro, INTERVALO_MAXIMO);
    if (this.desafio.concluido) this.avancarResultado(intervalo);
    else this.jogar(intervalo);
  }

  abandonar(): void {
    this.contexto.som.voltarMusica('desafio');
    this.painel.encerrar();
  }

  private jogar(intervalo: number): void {
    const { desafio, painel } = this;
    this.tempo += intervalo;
    const { acertos, erros } = desafio;
    desafio.avancar(intervalo, painel.comando);
    const reacao = reagirAoDesafio(desafio, painel.comando.segurando, { acertos, erros });
    if (desafio.acertos > acertos) this.efeitos.registrar('acerto');
    if (reacao.susto) this.efeitos.registrar('erro');
    this.sons.ouvir(desafio, painel.comando.segurando, intervalo).forEach(({ efeito, afinacao }) => this.contexto.som.tocar(efeito, { afinacao }));
    painel.orientar(orientarDesafio(desafio));
    this.aoReagir(desafio.concluido ? { ...reacao, patinhas: converterEmPatinhas(desafio.nota) } : reacao, intervalo);
    if (desafio.tipo !== 'carinho') this.desenharComEfeitos(intervalo, pincel => desenharDesafio(pincel, desafio, this.tempo));
    if (desafio.concluido) this.mostrarResultado();
  }

  private mostrarResultado(): void {
    const patinhas = converterEmPatinhas(this.desafio.nota);
    this.painel.mostrarResultado(patinhas, () => this.encerrar(patinhas));
    this.efeitos.registrar('acerto', patinhas * FAISCAS_POR_PATINHA);
    SOM_DAS_PATINHAS.afinacoes.slice(0, patinhas).forEach((afinacao, indice) => this.contexto.som.tocar('patinha', { afinacao, atraso: indice * SOM_DAS_PATINHAS.intervalo }));
  }

  private desenharComEfeitos(intervalo: number, desenhar: (pincel: Pincel) => void): void {
    this.efeitos.avancar(intervalo);
    this.contexto.quadro.desenhar(pincel => {
      desenhar(pincel);
      this.efeitos.desenhar(pincel);
    }, this.efeitos.tremor);
  }

  private avancarResultado(intervalo: number): void {
    const patinhas = converterEmPatinhas(this.desafio.nota);
    this.tempoDeResultado += intervalo;
    this.desenharComEfeitos(intervalo, pincel => desenharResultado(pincel, patinhas, this.tempoDeResultado));
  }

  private encerrar(patinhas: Patinhas | null): void {
    this.abandonar();
    this.contexto.quadro.fechar();
    this.finalizar(patinhas);
  }
}
