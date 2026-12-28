import Phaser from 'phaser';
import { acoesDeCuidado, buscarAcao, buscarAnimal, buscarCaso, buscarSinal, montarRegras } from '../conteudo/biblioteca';
import type { Caso, Sentimento, Sinal } from '../conteudo/esquemas';
import { explicarAcao } from '../conteudo/feedback';
import { acaoDisponivel, avaliarAcao, chamarApoio, executarAcao, contarPatinhas, identificarSentimento, iniciarCaso, mereceDesafio, podeReceberApoio } from '../dominio/cuidado-a-distancia';
import type { EstadoDoCaso, RegrasDoCaso, ResultadoDaAcao } from '../dominio/cuidado-a-distancia';
import type { Patinhas, TipoDeDesafio } from '../dominio/desafios';
import { acaoAoFalar, acaoAoSeAproximar } from '../dominio/distancia';
import type { Comando } from '../interface/controles';
import { PainelDoCaso } from '../interface/painel-do-caso';
import { criarCatalogo, criarFicha } from '../interface/telas';
import { descreverGanho, resumirPatinhas, SENTIMENTOS, TEXTOS } from '../textos';
import { CachorroAnimado } from './cachorro-animado';
import { CENA } from './contexto';
import type { ContextoDoJogo } from './contexto';
import { observarSinal } from './observacao';
import { PartidaDeDesafio } from './partida-de-desafio';
import { PessoaAnimada } from './pessoa-animada';
import { TEXTURA } from './texturas';
import { Voluntario } from './voluntario';
import type { MudancaDeZona } from './voluntario';

const QUADRO_MS = 100;
const DURACAO_DA_FUGA = 1900;
const DURACAO_DA_CHEGADA = 2300;
const ENTRADA_DA_EQUIPE = 400;
const EQUIPE = [{ textura: TEXTURA.equipe, x: 194 }, { textura: TEXTURA.colega, x: 236 }];
const BASE_DA_EQUIPE = 162;
const MAXIMO_DE_PATINHAS = 3 * acoesDeCuidado.filter(({ desafio }) => desafio).length;
const SENTIMENTOS_TENSOS: ReadonlySet<Sentimento> = new Set(['medo', 'ameaca']);
const AGUA = { y: 164, distanciaDaMao: 44 };

export class CenaCaso extends Phaser.Scene {
  private caso!: Caso;
  private regras!: RegrasDoCaso;
  private estado!: EstadoDoCaso;
  private cachorro!: CachorroAnimado;
  private voluntario!: Voluntario;
  private agua!: Phaser.GameObjects.Container;
  private painelDoCaso!: PainelDoCaso;
  private partida: PartidaDeDesafio | undefined;
  private agindo = false;

  constructor(private readonly contexto: ContextoDoJogo) {
    super(CENA.caso);
  }

  init({ casoId }: { casoId: string }): void {
    this.caso = buscarCaso(casoId);
    this.regras = montarRegras(this.caso);
    this.estado = iniciarCaso(this.regras);
    this.partida = undefined;
    this.agindo = false;
  }

  create(): void {
    this.add.image(0, 0, TEXTURA.cenarioDoCaso).setOrigin(0);
    this.cachorro = new CachorroAnimado(this, buscarAnimal(this.caso.animalId).pelagem, this.sinal.id);
    this.voluntario = new Voluntario(this, this.regras.distancias);
    this.agua = this.criarAgua();
    this.contexto.progresso.descobrir(this.caso.id);
    this.painelDoCaso = this.criarPainel();
    this.time.addEvent({ delay: QUADRO_MS, loop: true, callback: () => this.animar() });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.contexto.controles.ouvir(comando => this.aoComando(comando)));
    this.mostrar(this.caso.abertura);
  }

  override update(_tempo: number, intervalo: number): void {
    this.partida?.avancar(intervalo);
    if (!this.podeAgir()) return;
    const mudanca = this.voluntario.andar(this.contexto.controles.direcao.x, intervalo);
    if (mudanca) this.aoMudarDeZona(mudanca);
  }

  private get sinal(): Sinal {
    return buscarSinal(this.estado.sinal);
  }

  private podeAgir(): boolean {
    const { painel, janela } = this.contexto;
    return !this.agindo && !painel.ocupado && !janela.aberta && this.estado.situacao === 'emAndamento';
  }

  private criarPainel(): PainelDoCaso {
    const { controles } = this.contexto;
    const botao = (id: string, rotulo: string, tecla: string, comando: Comando) => ({ id, rotulo, tecla, acionar: () => controles.acionar(comando) });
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
      menu: () => void this.contexto.janela.abrir(criarCatalogo(this.contexto.progresso), TEXTOS.fechar)
    };
    respostas[comando]();
  }

  private animar(): void {
    this.cachorro.avancarQuadro();
    if (this.contexto.binoculo.aberto) this.contexto.binoculo.redesenhar(tela => this.cachorro.desenharNaTela(tela));
  }

  private mostrar(mensagem: string): void {
    const { painel, legenda } = this.contexto;
    const pronto = podeReceberApoio(this.regras, this.estado);
    this.cachorro.mostrarSinal(this.sinal.id);
    legenda.mostrar(this.estado.sinalLido ? `${SENTIMENTOS[this.sinal.sentimento]}: ${this.sinal.rotulo}` : TEXTOS.observeOAnimal);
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
    await observarSinal(this.contexto, this.sinal, sentimento => {
      this.estado = identificarSentimento(this.regras, this.estado, sentimento);
      return this.estado.sinalLido;
    });
    this.mostrar(this.orientarAposObservar());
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
    const tipo = this.escolherDesafio(acaoId);
    if (!tipo || !mereceDesafio(resultado)) return undefined;
    this.partida = new PartidaDeDesafio(this.contexto, { tipo, rodada: this.estado.rodada + this.estado.tentativa - 1 }, ({ gesto, sinal }) => {
      this.voluntario.assumirGesto(gesto);
      this.cachorro.mostrarSinal(sinal ?? this.sinal.id);
    });
    const patinhas = await this.partida.resultado;
    this.partida = undefined;
    return patinhas;
  }

  private escolherDesafio(acaoId: string): TipoDeDesafio | undefined {
    const { desafio, desafioSobTensao } = buscarAcao(acaoId);
    const animalTenso = SENTIMENTOS_TENSOS.has(this.sinal.sentimento);
    return animalTenso ? desafioSobTensao ?? desafio : desafio;
  }

  private desistir(): void {
    this.agindo = false;
    this.voluntario.assumirGesto('parado');
    this.mostrar(TEXTOS.comoAgir);
  }

  private async aplicarAcao(acaoId: string, resultado: ResultadoDaAcao, patinhas?: Patinhas): Promise<void> {
    const anterior = this.estado;
    this.estado = executarAcao(this.regras, anterior, acaoId, this.voluntario.zona, patinhas);
    const mensagem = explicarAcao(resultado, acaoId, anterior.sinal);
    if (this.estado.situacao === 'fugiu') return this.encerrarComFuga(acaoId, mensagem);
    this.mostrar(this.resumirAcao(mensagem, anterior));
    if (acaoId === 'oferecerAgua') this.agua.setPosition(this.voluntario.x - AGUA.distanciaDaMao, AGUA.y).setVisible(true);
    await this.voluntario.fazer(buscarAcao(acaoId).gesto);
    this.agindo = false;
  }

  private resumirAcao(mensagem: string, anterior: EstadoDoCaso): string {
    const pontos = this.estado.confianca - anterior.confianca;
    const ficouPronto = !podeReceberApoio(this.regras, anterior) && podeReceberApoio(this.regras, this.estado);
    if (ficouPronto) return `${descreverGanho(pontos)} ${this.caso.prontoParaApoio}`;
    return pontos > 0 ? `${mensagem} ${descreverGanho(pontos)}` : mensagem;
  }

  private pedirApoio(): void {
    this.estado = chamarApoio(this.regras, this.estado);
    if (this.estado.situacao === 'concluido') void this.encerrarComResgate();
    else this.mostrar(this.caso.apoioCedo);
  }

  private async encerrarComFuga(acaoId: string, mensagem: string): Promise<void> {
    this.mostrar(mensagem);
    this.contexto.legenda.esconder();
    this.painelDoCaso.bloquear(true);
    this.cachorro.fugir();
    void this.voluntario.fazer(buscarAcao(acaoId).gesto);
    await this.esperar(DURACAO_DA_FUGA);
    await this.contexto.painel.conversar(TEXTOS.oQueAconteceu, [mensagem], TEXTOS.tentarDeNovo);
    this.recomecar();
  }

  private recomecar(): void {
    this.estado = iniciarCaso(this.regras, this.estado.tentativa);
    this.agua.setVisible(false);
    this.cachorro.voltar(this.sinal.id);
    this.voluntario.recomecar();
    this.painelDoCaso.bloquear(false);
    this.agindo = false;
    this.mostrar(this.caso.abertura);
  }

  private async encerrarComResgate(): Promise<void> {
    const { painel, janela, legenda, progresso } = this.contexto;
    legenda.esconder();
    this.painelDoCaso.bloquear(true);
    this.cachorro.mostrarSinal('relaxado');
    void this.voluntario.receberApoio();
    EQUIPE.forEach(({ textura, x }) => void new PessoaAnimada(this, textura, ENTRADA_DA_EQUIPE, BASE_DA_EQUIPE).andarAte(x));
    await this.esperar(DURACAO_DA_CHEGADA);
    progresso.completar(this.caso.id);
    progresso.registrarPatinhas(this.caso.id, contarPatinhas(this.estado));
    await painel.conversar(TEXTOS.equipe, [this.caso.conclusao, resumirPatinhas(contarPatinhas(this.estado), MAXIMO_DE_PATINHAS)], TEXTOS.verFicha);
    await janela.abrir(criarFicha(this.caso), TEXTOS.voltarAoMapa);
    this.scene.start(CENA.mundo);
  }

  private criarAgua(): Phaser.GameObjects.Container {
    const partes = [[0, 0, 22, 2, 0x24506b], [2, 0, 18, 2, 0x7fd0ea], [1, 2, 20, 5, 0x3a78a0]] as const;
    const tigela = partes.map(([x, y, largura, altura, cor]) => this.add.rectangle(x, y, largura, altura, cor).setOrigin(0));
    return this.add.container(0, AGUA.y, tigela).setVisible(false);
  }

  private esperar(duracao: number): Promise<void> {
    return new Promise(resolver => this.time.delayedCall(duracao, resolver));
  }
}
