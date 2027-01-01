import type Phaser from 'phaser';
import { aceitaCarinho, aproximarDe, sabeBrincar } from '../conteudo/convidados';
import type { Zona } from '../conteudo/esquema-da-zona';
import type { Morador } from '../conteudo/esquemas';
import type { Ponto, Terreno } from '../dominio/deslocamento';
import { buscarSituacaoReal } from '../conteudo/vida-real';
import { criarFichaDoMorador } from '../interface/ficha-do-morador';
import { perguntar } from '../interface/painel-de-perguntas';
import { TEXTOS } from '../textos';
import { acenarNaDespedida, anunciarFamilia, comemorarConfianca, despedirDaRua, dicaDoMorador, liberarCarinho, ROTULO_DA_APROXIMACAO, TEXTOS_DOS_MORADORES } from '../textos-dos-moradores';
import { Brincadeira } from './brincadeira';
import { ConduzirAnimal } from './conduzir-animal';
import type { Lado } from './conduzir-animal';
import type { ContextoDoJogo } from './contexto';
import { FeiraDeAdocao } from './feira-de-adocao';
import { MoradoresDoMapa } from './moradores-do-mapa';
import type { MoradorNoMapa } from './moradores-do-mapa';
import type { PessoaNoMapa } from './pessoa-no-mapa';
import type { PontoInterativo } from './ponto-interativo';
import type { PreparoDaZona } from './preparo-da-zona';
import { emPixels } from './terreno-do-mapa';
import { TEXTURA, TEXTURAS_DAS_FAMILIAS } from './texturas';

export type EtapaDoCuidado = 'aproximacao' | 'carinho';

export interface PecasDoConvivio {
  readonly preparo: PreparoDaZona;
  readonly zona: Zona;
  readonly terreno: Terreno;
  readonly jogador: PessoaNoMapa;
  aoCuidar(moradorId: string, etapa: EtapaDoCuidado): void;
}

const SUBIDA_DO_CORACAO = 40;

export class ConvivioNoMapa {
  private readonly moradores: MoradoresDoMapa;
  private readonly feira: FeiraDeAdocao | undefined;
  private readonly conducao: ConduzirAnimal;
  private brincadeira: Brincadeira | undefined;
  private conduzindo = false;

  constructor(private readonly cena: Phaser.Scene, private readonly contexto: ContextoDoJogo, private readonly pecas: PecasDoConvivio) {
    const { preparo, zona, terreno, jogador } = pecas;
    const { progresso } = contexto;
    this.moradores = new MoradoresDoMapa(cena, { preparo, zona, progresso, visitante: () => jogador.posicao });
    this.feira = zona.feira && new FeiraDeAdocao(cena, zona.feira, { preparo, progresso, terreno });
    this.conducao = new ConduzirAnimal(cena);
  }

  get ocupado(): boolean {
    return this.conduzindo;
  }

  get brincando(): boolean {
    return this.brincadeira !== undefined;
  }

  get dica(): string | undefined {
    return this.brincadeira?.dica;
  }

  get interativos(): readonly PontoInterativo[] {
    if (this.brincadeira) return [];
    const { feira } = this.pecas.zona;
    const entrada = feira ? [{ posicao: emPixels(feira.entrada), dica: TEXTOS_DOS_MORADORES.dicaDaFeira, interagir: () => void this.explicarFeira() }] : [];
    const perdidos = this.moradores.presentes.map(presente => this.criarPonto(presente, () => this.conhecer(presente)));
    const acolhidos = this.feira?.presentes.map(presente => this.criarPonto(presente, () => this.visitar(presente))) ?? [];
    return [...entrada, ...perdidos, ...acolhidos];
  }

  confirmar(): boolean {
    if (this.brincadeira?.lancar()) this.contexto.som.tocar('bola');
    return this.brincadeira !== undefined;
  }

  atualizar(tempo: number, intervalo: number): void {
    this.moradores.atualizar(tempo, intervalo);
    this.feira?.atualizar(tempo, intervalo, this.pecas.jogador.posicao);
    this.brincadeira?.atualizar();
    this.conducao.atualizar(tempo);
  }

  async atenderChamado(): Promise<void> {
    const chamado = this.contexto.progresso.atenderChamado();
    if (!chamado) return;
    this.conduzindo = true;
    const presente = await this.moradores.esperar(chamado);
    if (presente) {
      await this.conducao.chegar({ textura: TEXTURA.equipe, animal: presente.animal, lado: this.ladoDaEquipe(presente), jaEstavaPerto: true });
      await this.levarParaAFeira(presente);
    }
    this.conduzindo = false;
  }

  private criarPonto({ morador, animal }: MoradorNoMapa, interagir: () => Promise<void>): PontoInterativo {
    return { posicao: animal.posicao, dica: dicaDoMorador(morador, this.contexto.progresso), interagir: () => void interagir() };
  }

  private async explicarFeira(): Promise<void> {
    const { painel, progresso } = this.contexto;
    const { feira, comoAdotarNaFeira, comoFuncionaAFeira, esperandoNaSede } = TEXTOS_DOS_MORADORES;
    const falas = progresso.listarNaFeira().length ? comoAdotarNaFeira : comoFuncionaAFeira;
    await painel.conversar(feira, this.feira?.temEspera ? [...falas, esperandoNaSede] : falas);
  }

  private async conhecer(presente: MoradorNoMapa): Promise<void> {
    const { morador } = presente;
    const { janela, progresso } = this.contexto;
    progresso.conhecer(morador.id);
    const aproximar = ROTULO_DA_APROXIMACAO[aproximarDe(morador)];
    const { brincar, chamarEquipe, ateLogo } = TEXTOS_DOS_MORADORES;
    const opcoes = progresso.ehAmigo(morador.id) ? [chamarEquipe] : [aproximar, ...(sabeBrincar(morador) ? [brincar] : [])];
    const escolha = await janela.escolher(criarFichaDoMorador(morador, progresso), [...opcoes, ateLogo]);
    if (escolha === chamarEquipe) await this.resgatar(presente);
    else if (escolha === brincar) this.brincar(presente);
    else if (escolha === aproximar) this.pecas.aoCuidar(morador.id, 'aproximacao');
  }

  private async visitar({ morador, animal }: MoradorNoMapa): Promise<void> {
    const { janela, progresso } = this.contexto;
    const { fazerCarinho, apresentar, ateLogo } = TEXTOS_DOS_MORADORES;
    const escolha = await janela.escolher(criarFichaDoMorador(morador, progresso), [apresentar, ...(aceitaCarinho(morador) ? [fazerCarinho] : []), ateLogo]);
    if (escolha === fazerCarinho) this.pecas.aoCuidar(morador.id, 'carinho');
    if (escolha === apresentar) await this.receberFamilia({ morador, animal });
  }

  private brincar(presente: MoradorNoMapa): void {
    this.brincadeira = new Brincadeira(this.cena, presente.animal, this.pecas.jogador, this.pecas.terreno, lugar => this.soltarCoracao(lugar), () => void this.terminarBrincadeira(presente));
  }

  private async terminarBrincadeira(presente: MoradorNoMapa): Promise<void> {
    this.brincadeira = undefined;
    this.contexto.progresso.fazerAmizade(presente.morador.id);
    await this.contexto.painel.conversar(TEXTOS.radio, [comemorarConfianca(presente.morador)], TEXTOS_DOS_MORADORES.chamarEquipe);
    await this.resgatar(presente);
  }

  private async resgatar(presente: MoradorNoMapa): Promise<void> {
    const { morador, animal } = presente;
    this.conduzindo = true;
    await this.conducao.chegar({ textura: TEXTURA.equipe, animal, lado: this.ladoDaEquipe(presente) });
    if (aceitaCarinho(morador) && (await this.perguntarDoCarinho(morador))) return this.pecas.aoCuidar(morador.id, 'carinho');
    await this.contexto.painel.conversar(TEXTOS.equipe, [despedirDaRua(morador)]);
    await this.levarParaAFeira(presente);
    this.conduzindo = false;
  }

  private async perguntarDoCarinho(morador: Morador): Promise<boolean> {
    const { fazerCarinho, seguirParaAFeira } = TEXTOS_DOS_MORADORES;
    const opcoes = [{ id: 'carinho', rotulo: fazerCarinho }, { id: 'feira', rotulo: seguirParaAFeira }] as const;
    return (await perguntar(this.contexto.painel, { titulo: TEXTOS.equipe, mensagem: liberarCarinho(morador), opcoes })) === 'carinho';
  }

  private async levarParaAFeira({ morador, animal }: MoradorNoMapa): Promise<void> {
    const { painel, progresso } = this.contexto;
    painel.mostrarDica(acenarNaDespedida(morador, 'feira'));
    await this.conducao.partir(animal, morador.especie);
    progresso.resgatar(morador.id);
    this.contexto.som.tocar('resgate');
    this.moradores.retirar(morador.id);
    this.feira?.receberQuemEspera();
    this.contexto.atualizarTopo(this.pecas.zona.nome);
  }

  private async receberFamilia({ morador, animal }: MoradorNoMapa): Promise<void> {
    const { painel, progresso } = this.contexto;
    const ordem = progresso.contarAdotados();
    this.conduzindo = true;
    const textura = TEXTURAS_DAS_FAMILIAS[ordem % TEXTURAS_DAS_FAMILIAS.length] ?? TEXTURAS_DAS_FAMILIAS[0];
    await this.conducao.chegar({ textura, animal, lado: this.ladoDaEquipe({ morador, animal }), entrada: this.feira?.entradaPara(morador.especie) });
    animal.saltar();
    this.contexto.som.tocar('familia');
    this.soltarCoracao(animal.posicao);
    await painel.conversar(TEXTOS_DOS_MORADORES.feira, anunciarFamilia(morador, ordem, buscarSituacaoReal(morador.id)));
    painel.mostrarDica(acenarNaDespedida(morador, 'casa'));
    await this.conducao.partir(animal, morador.especie);
    progresso.encontrarFamilia(morador.id);
    this.feira?.retirar(morador.id);
    this.contexto.atualizarTopo(this.pecas.zona.nome);
    this.conduzindo = false;
  }

  private ladoDaEquipe({ animal }: MoradorNoMapa): Lado {
    return animal.posicao.x >= this.pecas.jogador.posicao.x ? 1 : -1;
  }

  private soltarCoracao({ x, y }: Ponto): void {
    this.contexto.som.tocar('coracao');
    [-10, 2, 12].forEach((desvio, indice) => {
      const coracao = this.cena.add.image(x + desvio, y - 30, TEXTURA.coracao).setDepth(Number.MAX_SAFE_INTEGER);
      this.cena.tweens.add({ targets: coracao, y: y - 30 - SUBIDA_DO_CORACAO, alpha: 0, delay: indice * 140, duration: 1100, ease: 'Sine.easeOut', onComplete: () => coracao.destroy() });
    });
  }
}
