import Phaser from 'phaser';
import { TIGELA_NO_CHAO } from '../arte/corpo-da-pessoa-em-cena';
import { TAMANHO_EM_CENA } from '../arte/pessoa-em-cena';
import { acoesDeCuidado, buscarAcao, buscarAnimal, buscarCaso, buscarCasoDeCuidado, buscarSinal, montarRegras } from '../conteudo/biblioteca';
import type { Caso, CasoDeCuidado, Sentimento, Sinal } from '../conteudo/esquemas';
import { explicarAcao } from '../conteudo/feedback';
import { acaoDisponivel, avaliarAcao, beberAgua, chamarApoio, executarAcao, contarPatinhas, identificarSentimento, iniciarCaso, mereceDesafio, podeReceberApoio, vaiBeberAgua } from '../dominio/cuidado-a-distancia';
import type { EstadoDoCaso, RegrasDoCaso, ResultadoDaAcao } from '../dominio/cuidado-a-distancia';
import type { Patinhas } from '../dominio/desafios';
import { acaoAoFalar, acaoAoSeAproximar } from '../dominio/distancia';
import type { RespostaJulgada } from '../dominio/estatisticas-da-partida';
import type { Tema } from '../dominio/relatorio';
import { RodizioDeDesafios } from '../dominio/rodizio-de-desafios';
import type { DesafioEscolhido } from '../dominio/rodizio-de-desafios';
import type { Comando } from '../interface/controles';
import type { NomeDoIcone } from '../interface/icones';
import { PainelDoCaso } from '../interface/painel-do-caso';
import { abrirCatalogo } from '../interface/catalogo-aberto';
import { Passadas } from '../som/passadas';
import { descreverGanho, resumirPatinhas, SENTIMENTOS, TEXTOS } from '../textos';
import { Ambiente, PROFUNDIDADE } from './ambiente';
import { AnimalAnimado, POSICAO as POSICAO_DO_CACHORRO } from './animal-animado';
import { anotarResposta } from './anotar-resposta';
import { Enquadramento } from './enquadramento';
import { mostrarConclusao } from './conclusao';
import { CENA } from './contexto';
import type { ContextoDoJogo } from './contexto';
import { montarObjetos } from './objetos-do-caso';
import { observarSinal } from './observacao';
import { PalcoDoDesafio } from './palco-do-desafio';
import { PartidaDeDesafio } from './partida-de-desafio';
import { PessoaAnimada } from './pessoa-animada';
import { darVozAoAnimal } from './voz-em-cena';
import { Voluntario } from './voluntario';
import type { MudancaDeZona } from './voluntario';

const DURACAO_DO_LIMITE = 1900;
const PASSO_DO_VOLUNTARIO = 28;
const INVESTIDA = 34;
const DURACAO_DA_CHEGADA = 2300;
const ENTRADA_DA_EQUIPE = 590;
const EQUIPE = [{ quem: 'equipe', x: 322, aoChegar: 'agachado' }, { quem: 'colega', x: 388, aoChegar: 'acenando' }] as const;
const BASE_DA_EQUIPE = 431;
const SAIDA_DO_ESCONDERIJO = 52;
const CONVITE_ACEITO = { avanco: 64, duracao: 1500, escurecer: 260 };
const MAXIMO_DE_PATINHAS = 3 * acoesDeCuidado.filter(({ desafios }) => desafios.length).length;
const SENTIMENTOS_TENSOS: ReadonlySet<Sentimento> = new Set(['medo', 'ameaca']);
const AGUA = { y: 420, distanciaDaMao: TAMANHO_EM_CENA.largura / 2 - TIGELA_NO_CHAO.x, meiaTigela: 16, duracaoDoGole: 5400 };

export class CenaCaso extends Phaser.Scene {
  private caso!: CasoDeCuidado;
  private regras!: RegrasDoCaso;
  private estado!: EstadoDoCaso;
  private cachorro!: AnimalAnimado;
  private voluntario!: Voluntario;
  private palco!: PalcoDoDesafio;
  private agua!: Phaser.GameObjects.Container;
  private painelDoCaso!: PainelDoCaso;
  private partida: PartidaDeDesafio | undefined;
  private ambiente!: Ambiente;
  private enquadramento!: Enquadramento;
  private agindo = false;
  private inicioDoCuidado = 0;
  private readonly rodizio = new RodizioDeDesafios();
  private readonly passadas = new Passadas(PASSO_DO_VOLUNTARIO);

  constructor(private readonly contexto: ContextoDoJogo) {
    super(CENA.caso);
  }

  init({ casoId }: { casoId: string }): void {
    this.caso = buscarCasoDeCuidado(casoId);
    this.regras = montarRegras(this.caso);
    this.estado = iniciarCaso(this.regras);
    this.partida = undefined;
    this.agindo = false;
    this.inicioDoCuidado = performance.now();
  }

  create(): void {
    this.contexto.palco.mostrar('caso');
    this.contexto.som.ambientar({ musica: 'cuidado', zona: buscarCaso(this.caso.id).zonaId });
    this.ambiente = new Ambiente(this, this.caso.cenario);
    this.enquadramento = new Enquadramento(this.cameras.main, this.contexto.palco);
    this.cachorro = new AnimalAnimado(this, buscarAnimal(this.caso.animalId), this.sinal.id);
    this.cachorro.voz = darVozAoAnimal(this.contexto.som, buscarAnimal(this.caso.animalId));
    montarObjetos(this, this.caso.objetos);
    this.voluntario = new Voluntario(this, this.regras.distancias);
    this.palco = new PalcoDoDesafio(this, this.voluntario, this.cachorro);
    this.agua = this.criarAgua();
    this.contexto.progresso.descobrir(this.caso.id);
    this.painelDoCaso = this.criarPainel();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.partida?.abandonar());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.contexto.controles.ouvir(comando => this.aoComando(comando)));
    this.mostrar(this.caso.abertura);
  }

  override update(tempo: number, intervalo: number): void {
    this.ambiente.atualizar(tempo, this.enquadramento.acompanhar(POSICAO_DO_CACHORRO.x, this.voluntario.x));
    this.animar(intervalo);
    this.partida?.avancar(intervalo);
    this.palco.atualizar(intervalo);
    if (this.passadas.pisou({ x: this.voluntario.x, y: 0 })) this.contexto.som.tocar('passo');
    if (!this.podeAgir()) return;
    const mudanca = this.voluntario.andar(this.contexto.controles.direcao.x, intervalo);
    if (mudanca) this.aoMudarDeZona(mudanca);
  }

  private get sinal(): Sinal {
    return buscarSinal(this.estado.sinal, buscarAnimal(this.caso.animalId).especie);
  }

  private podeAgir(): boolean {
    const { painel, janela } = this.contexto;
    return !this.agindo && !painel.ocupado && !janela.aberta && this.estado.situacao === 'emAndamento';
  }

  private criarPainel(): PainelDoCaso {
    const { controles } = this.contexto;
    const botao = (id: NomeDoIcone, rotulo: string, tecla: string, comando: Comando) => ({ id, rotulo, tecla, acionar: () => controles.acionar(comando) });
    return new PainelDoCaso(
      [
        botao('observar', TEXTOS.observar, '↑', 'cima'),
        botao('esperar', buscarAcao('esperar').rotulo, 'Espaço', 'esperar'),
        botao('falar', buscarAcao('falarBaixo').rotulo, 'Z', 'confirmar'),
        botao('agachar', buscarAcao('agachar').rotulo, '↓', 'baixo'),
        botao('oferecerAgua', buscarAcao('oferecerAgua').rotulo, 'X', 'cancelar'),
        botao('apoio', TEXTOS.chamarApoio, 'R', 'radio')
      ],
      [controles.criarBotaoDeSentido('esquerda', TEXTOS.aproximar), controles.criarBotaoDeSentido('direita', TEXTOS.recuar)]
    );
  }

  private aoComando(comando: Comando): void {
    if (!this.podeAgir()) return;
    const respostas: Readonly<Record<Comando, () => void>> = {
      cima: () => void this.observar(),
      esperar: () => void this.agir('esperar'),
      confirmar: () => void this.agir(acaoAoFalar(this.voluntario.zona)),
      baixo: () => void this.agir('agachar'),
      cancelar: () => void this.agir('oferecerAgua'),
      radio: () => this.pedirApoio(),
      mapa: () => undefined,
      menu: () => void abrirCatalogo(this.contexto.janela, this.contexto.progresso)
    };
    respostas[comando]();
  }

  private animar(intervalo: number): void {
    this.cachorro.atualizar(intervalo);
    if (this.contexto.binoculo.aberto) this.contexto.binoculo.mostrar(this.cachorro.retrato);
  }

  private mostrar(mensagem: string): void {
    const { painel, legenda } = this.contexto;
    const pronto = podeReceberApoio(this.regras, this.estado);
    this.cachorro.mostrarSinal(this.sinal.id);
    legenda.mostrar(this.estado.sinalLido ? `${SENTIMENTOS[this.sinal.sentimento]}: ${this.sinal.rotulo}` : TEXTOS.observeOAnimal);
    this.ambiente.definirCalma(this.estado.confianca / 100);
    this.contexto.palco.definirTensao(this.estado.medo / 100);
    this.contexto.mostrarPatinhas(contarPatinhas(this.estado));
    this.painelDoCaso.atualizar(this.estado, mensagem);
    this.painelDoCaso.mostrarDistancia(this.voluntario.zona);
    this.painelDoCaso.renomear('falar', buscarAcao(acaoAoFalar(this.voluntario.zona)).rotulo);
    ['agachar', 'oferecerAgua'].forEach(id => this.painelDoCaso.habilitar(id, acaoDisponivel(this.regras, this.estado, id)));
    this.painelDoCaso.destacar(pronto ? 'apoio' : this.estado.sinalLido ? undefined : 'observar');
    painel.exibir(this.painelDoCaso.elemento);
  }

  private async observar(): Promise<void> {
    if (this.estado.sinalLido) return this.mostrar(TEXTOS.comoAgir);
    this.cachorro.voltarAoSinal();
    const sinalId = this.sinal.id;
    await observarSinal(this.contexto, this.sinal, (sentimento, tempoMs) => {
      this.estado = identificarSentimento(this.regras, this.estado, sentimento);
      this.anotar('sinais', sinalId, { escolha: sentimento, acertou: this.estado.sinalLido, tempoMs });
      return this.estado.sinalLido;
    });
    this.mostrar(this.orientarAposObservar());
  }

  private anotar(tema: Tema, item: string, julgada: RespostaJulgada): void {
    anotarResposta(this.contexto, { tema, casoId: this.caso.id, item }, julgada);
  }

  private anotarCuidado(escolha: string, acertou: boolean): void {
    this.anotar('calma', 'cuidado', { escolha, acertou, tempoMs: performance.now() - this.inicioDoCuidado });
  }

  private orientarAposObservar(): string {
    if (!this.estado.sinalLido) return TEXTOS.observeOAnimal;
    return this.voluntario.zona === 'longe' ? TEXTOS.chegueNaDistanciaBoa : TEXTOS.comoAgir;
  }

  private aoMudarDeZona({ zona, zonaOndeComecou }: MudancaDeZona): void {
    const acaoId = acaoAoSeAproximar(zonaOndeComecou, zona);
    if (acaoId) void this.agir(acaoId);
    else this.mostrar(this.estado.sinalLido ? TEXTOS.comoAgir : TEXTOS.observeOAnimal);
  }

  private async agir(acaoId: string): Promise<void> {
    if (!acaoDisponivel(this.regras, this.estado, acaoId)) return;
    this.agindo = true;
    const resultado = avaliarAcao(this.regras, this.estado, acaoId, this.voluntario.zona);
    const patinhas = await this.desafiar(acaoId, resultado);
    if (patinhas === null) return this.desistir();
    await this.aplicarAcao(acaoId, resultado, patinhas);
  }

  private async desafiar(acaoId: string, resultado: ResultadoDaAcao): Promise<Patinhas | null | undefined> {
    const escolhido = mereceDesafio(resultado) ? this.escolherDesafio(acaoId) : undefined;
    if (!escolhido) return undefined;
    this.partida = new PartidaDeDesafio(this.contexto, escolhido, buscarAnimal(this.caso.animalId), (reacao, intervalo) => {
      this.cachorro.mostrarSinal(reacao.patinhas ? this.sinal.id : (reacao.sinal ?? this.sinal.id));
      this.palco.acompanhar(reacao, intervalo);
    });
    const patinhas = await this.partida.resultado;
    this.partida = undefined;
    this.palco.encerrar();
    return patinhas;
  }

  private escolherDesafio(acaoId: string): DesafioEscolhido | undefined {
    const { desafios, desafiosSobTensao } = buscarAcao(acaoId);
    const animalTenso = SENTIMENTOS_TENSOS.has(this.sinal.sentimento);
    return this.rodizio.escolher(animalTenso && desafiosSobTensao.length ? desafiosSobTensao : desafios);
  }

  private desistir(): void {
    this.agindo = false;
    this.voluntario.assumirGesto('parado');
    this.mostrar(TEXTOS.comoAgir);
  }

  private async aplicarAcao(acaoId: string, resultado: ResultadoDaAcao, patinhas?: Patinhas): Promise<void> {
    const anterior = this.estado;
    this.estado = executarAcao(this.regras, anterior, acaoId, this.voluntario.zona, patinhas);
    if (this.estado.situacao !== 'emAndamento') return this.encerrarNoLimite(acaoId);
    const mensagem = explicarAcao(resultado, acaoId, anterior.sinal, buscarAnimal(this.caso.animalId).comportamento);
    this.mostrar(this.resumirAcao(mensagem, anterior));
    if (acaoId === 'oferecerAgua') this.agua.setPosition(this.voluntario.x - AGUA.distanciaDaMao, AGUA.y).setVisible(true);
    const jaServiu = patinhas !== undefined && acaoId === 'oferecerAgua';
    await this.voluntario.fazer(jaServiu ? 'parado' : buscarAcao(acaoId).gesto);
    if (vaiBeberAgua(this.regras, this.estado, this.voluntario.zona)) await this.deixarBeber();
    this.agindo = false;
  }

  private async deixarBeber(): Promise<void> {
    const anterior = this.estado;
    this.painelDoCaso.bloquear(true);
    this.cachorro.irBeber(this.agua.x + AGUA.meiaTigela);
    await this.esperar(AGUA.duracaoDoGole);
    this.estado = beberAgua(this.regras, anterior);
    this.cachorro.voltarDaAgua();
    this.painelDoCaso.bloquear(false);
    this.mostrar(this.resumirAcao(TEXTOS.foiBeber, anterior));
  }

  private resumirAcao(mensagem: string, anterior: EstadoDoCaso): string {
    const pontos = this.estado.confianca - anterior.confianca;
    const ficouPronto = !podeReceberApoio(this.regras, anterior) && podeReceberApoio(this.regras, this.estado);
    if (ficouPronto) return `${this.estado.bebeuAgua && !anterior.bebeuAgua ? mensagem : descreverGanho(pontos)} ${this.caso.prontoParaApoio}`;
    return pontos > 0 ? `${mensagem} ${descreverGanho(pontos)}` : mensagem;
  }

  private pedirApoio(): void {
    this.estado = chamarApoio(this.regras, this.estado);
    if (this.estado.situacao === 'concluido') void this.concluirCuidado();
    else this.mostrar(this.caso.apoioCedo);
  }

  private async encerrarNoLimite(acaoId: string): Promise<void> {
    const mensagem = this.caso.avancou ?? buscarAcao(acaoId).mensagem;
    this.anotarCuidado(acaoId, false);
    this.mostrar(mensagem);
    this.contexto.legenda.esconder();
    this.painelDoCaso.bloquear(true);
    this.reagirAoLimite(acaoId);
    await this.esperar(DURACAO_DO_LIMITE);
    await this.contexto.painel.conversar(TEXTOS.oQueAconteceu, [mensagem], TEXTOS.tentarDeNovo);
    this.recomecar();
  }

  private reagirAoLimite(acaoId: string): void {
    if (this.estado.situacao === 'avancou') {
      this.cachorro.investir(INVESTIDA);
      void this.voluntario.recuar();
      return;
    }
    this.cachorro.fugir();
    void this.voluntario.fazer(buscarAcao(acaoId).gesto);
  }

  private recomecar(): void {
    this.estado = iniciarCaso(this.regras, this.estado.tentativa);
    this.agua.setVisible(false);
    this.cachorro.voltar(this.sinal.id);
    this.voluntario.recomecar();
    this.painelDoCaso.bloquear(false);
    this.agindo = false;
    this.inicioDoCuidado = performance.now();
    this.mostrar(this.caso.abertura);
  }

  private async concluirCuidado(): Promise<void> {
    this.contexto.legenda.esconder();
    this.painelDoCaso.bloquear(true);
    this.cachorro.mostrarSinal('relaxado');
    this.contexto.progresso.registrarPatinhas(this.caso.id, contarPatinhas(this.estado));
    this.anotarCuidado('chamarApoio', true);
    const caso = buscarCaso(this.caso.id);
    if (caso.tipo === 1) await this.encerrarComResgate(caso);
    else await this.seguirParaODesfecho();
  }

  private async seguirParaODesfecho(): Promise<void> {
    this.cachorro.caminharParaFrente(CONVITE_ACEITO.avanco);
    void this.voluntario.fazer('agachado');
    await this.esperar(CONVITE_ACEITO.duracao);
    this.cachorro.sentar();
    await this.contexto.painel.conversar(TEXTOS.radio, [this.caso.conclusao, this.resumirCuidado()]);
    this.cameras.main.fadeOut(CONVITE_ACEITO.escurecer, 18, 12, 32);
    await this.esperar(CONVITE_ACEITO.escurecer);
    this.scene.start(CENA.decisao, { casoId: this.caso.id });
  }

  private resumirCuidado(): string {
    return resumirPatinhas(contarPatinhas(this.estado), MAXIMO_DE_PATINHAS);
  }

  private async encerrarComResgate(caso: Caso): Promise<void> {
    const { painel } = this.contexto;
    if (this.caso.objetos.some(({ tipo }) => tipo === 'carro')) this.cachorro.caminharParaFrente(SAIDA_DO_ESCONDERIJO);
    void this.voluntario.receberApoio();
    EQUIPE.forEach(({ quem, x, aoChegar }) => {
      const pessoa = new PessoaAnimada(this, quem, ENTRADA_DA_EQUIPE, BASE_DA_EQUIPE);
      void pessoa.andarAte(x).then(() => pessoa.assumirGesto(aoChegar));
    });
    await this.esperar(DURACAO_DA_CHEGADA);
    this.cachorro.sentar();
    await painel.conversar(TEXTOS.equipe, [this.caso.conclusao, this.resumirCuidado()], TEXTOS.verFicha);
    this.scene.start(await mostrarConclusao(this.contexto, caso));
  }

  private criarAgua(): Phaser.GameObjects.Container {
    const partes = [[0, 0, 32, 3, 0x7a3a26], [3, 0, 26, 3, 0x9fe0f5], [5, 1, 12, 1, 0xffffff], [2, 3, 28, 7, 0xc2683d], [2, 3, 28, 2, 0xf0a060], [4, 10, 24, 2, 0x6a3222]] as const;
    const tigela = partes.map(([x, y, largura, altura, cor]) => this.add.rectangle(x, y, largura, altura, cor).setOrigin(0));
    return this.add.container(0, AGUA.y, tigela).setDepth(PROFUNDIDADE.personagens).setVisible(false);
  }

  private esperar(duracao: number): Promise<void> {
    return new Promise(resolver => this.time.delayedCall(duracao, resolver));
  }
}
