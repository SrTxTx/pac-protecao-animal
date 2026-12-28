import type { IdDaZona } from '../conteudo/esquema-da-zona';
import type { Ponto } from './deslocamento';
import { identificarResposta } from './relatorio';
import type { PrimeirasRespostas, Resposta } from './relatorio';

export type EstadoDaFicha = 'desconhecida' | 'descoberta' | 'completa';

export interface RegistroDoProgresso {
  readonly zonaAtual: IdDaZona;
  readonly posicaoNoMapa: Ponto | null;
  readonly apresentacaoVista: boolean;
  readonly conhecidos: readonly string[];
  readonly amigos: readonly string[];
  readonly resgatados: readonly string[];
  readonly comFamilia: readonly string[];
  readonly convites: readonly string[];
  readonly patinhas: Readonly<Record<string, number>>;
  readonly fichas: Readonly<Record<string, EstadoDaFicha>>;
  readonly respostas: PrimeirasRespostas;
}

const PARTIDA_NOVA: RegistroDoProgresso = {
  zonaAtual: 'centro', posicaoNoMapa: null, apresentacaoVista: false,
  conhecidos: [], amigos: [], resgatados: [], comFamilia: [], convites: [], patinhas: {}, fichas: {}, respostas: {}
};

export class Progresso {
  zonaAtual = PARTIDA_NOVA.zonaAtual;
  posicaoNoMapa = PARTIDA_NOVA.posicaoNoMapa;
  apresentacaoVista = PARTIDA_NOVA.apresentacaoVista;
  private chamado: string | undefined;
  private conhecidos = new Set<string>();
  private amigos = new Set<string>();
  private resgatados = new Set<string>();
  private comFamilia = new Set<string>();
  private convites = new Set<string>();
  private patinhas = new Map<string, number>();
  private fichas = new Map<string, EstadoDaFicha>();
  private respostas = new Map<string, boolean>();

  registrar(): RegistroDoProgresso {
    const { zonaAtual, posicaoNoMapa, apresentacaoVista } = this;
    return {
      zonaAtual, posicaoNoMapa, apresentacaoVista,
      conhecidos: [...this.conhecidos],
      amigos: [...this.amigos],
      resgatados: [...this.resgatados],
      comFamilia: [...this.comFamilia],
      convites: [...this.convites],
      patinhas: Object.fromEntries(this.patinhas),
      fichas: Object.fromEntries(this.fichas),
      respostas: Object.fromEntries(this.respostas)
    };
  }

  retomar({ zonaAtual, posicaoNoMapa, apresentacaoVista, ...registro }: RegistroDoProgresso): void {
    Object.assign(this, { zonaAtual, posicaoNoMapa, apresentacaoVista, chamado: undefined });
    this.conhecidos = new Set(registro.conhecidos);
    this.amigos = new Set(registro.amigos);
    this.resgatados = new Set(registro.resgatados);
    this.comFamilia = new Set(registro.comFamilia);
    this.convites = new Set(registro.convites);
    this.patinhas = new Map(Object.entries(registro.patinhas));
    this.fichas = new Map(Object.entries(registro.fichas));
    this.respostas = new Map(Object.entries(registro.respostas));
  }

  recomecar(): void {
    this.retomar(PARTIDA_NOVA);
  }

  estadoDaFicha(casoId: string): EstadoDaFicha {
    return this.fichas.get(casoId) ?? 'desconhecida';
  }

  descobrir(casoId: string): void {
    if (this.estadoDaFicha(casoId) === 'desconhecida') this.fichas.set(casoId, 'descoberta');
  }

  completar(casoId: string): void {
    this.fichas.set(casoId, 'completa');
  }

  jaRespondeu(resposta: Resposta): boolean {
    return this.respostas.has(identificarResposta(resposta));
  }

  registrarResposta(resposta: Resposta, acertou: boolean): void {
    const chave = identificarResposta(resposta);
    if (!this.respostas.has(chave)) this.respostas.set(chave, acertou);
  }

  listarPrimeirasRespostas(): PrimeirasRespostas {
    return Object.fromEntries(this.respostas);
  }

  completouTodos(casoIds: readonly string[]): boolean {
    return casoIds.every(casoId => this.estadoDaFicha(casoId) === 'completa');
  }

  conhecer(moradorId: string): void {
    this.conhecidos.add(moradorId);
  }

  conhece(moradorId: string): boolean {
    return this.conhecidos.has(moradorId);
  }

  contarConhecidos(): number {
    return this.conhecidos.size;
  }

  fazerAmizade(moradorId: string): void {
    this.amigos.add(moradorId);
  }

  ehAmigo(moradorId: string): boolean {
    return this.amigos.has(moradorId);
  }

  chamarEquipe(moradorId: string): void {
    if (this.ehAmigo(moradorId) && !this.foiResgatado(moradorId)) this.chamado = moradorId;
  }

  atenderChamado(): string | undefined {
    const { chamado } = this;
    this.chamado = undefined;
    return chamado;
  }

  resgatar(moradorId: string): void {
    if (this.ehAmigo(moradorId)) this.resgatados.add(moradorId);
  }

  foiResgatado(moradorId: string): boolean {
    return this.resgatados.has(moradorId);
  }

  listarNaFeira(): readonly string[] {
    return [...this.resgatados].filter(id => !this.temFamilia(id));
  }

  contarResgatados(): number {
    return this.resgatados.size;
  }

  encontrarFamilia(moradorId: string): void {
    if (this.foiResgatado(moradorId)) this.comFamilia.add(moradorId);
  }

  temFamilia(moradorId: string): boolean {
    return this.comFamilia.has(moradorId);
  }

  contarAdotados(): number {
    return this.comFamilia.size;
  }

  receberConvite(casoId: string): boolean {
    const novo = !this.convites.has(casoId);
    this.convites.add(casoId);
    return novo;
  }

  registrarPatinhas(casoId: string, quantidade: number): void {
    this.patinhas.set(casoId, Math.max(quantidade, this.patinhas.get(casoId) ?? 0));
  }

  contarPatinhas(): number {
    return [...this.patinhas.values()].reduce((total, quantidade) => total + quantidade, 0);
  }

  contarCompletas(): number {
    return [...this.fichas.values()].filter(estado => estado === 'completa').length;
  }

  contarDescobertas(): number {
    return this.fichas.size;
  }
}
