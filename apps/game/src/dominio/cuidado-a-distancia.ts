import type { Patinhas } from './desafios';
import type { LimitesDeDistancia, ZonaDeDistancia } from './distancia';
import { escolherSinal, estaCalmo, respondeAoSinal, sentimentoDoSinal } from './sinais';
import type { RegrasDosSinais } from './sinais';

export interface EfeitoDeAcao {
  readonly id: string;
  readonly segura: boolean;
  readonly medo: number;
  readonly confianca: number;
  readonly usoUnico: boolean;
}

export interface RegrasDaAgua {
  readonly confiancaMinima: number;
  readonly medoMaximo: number;
  readonly medo: number;
  readonly confianca: number;
}

export interface RegrasDoCaso extends RegrasDosSinais {
  readonly medoInicial: number;
  readonly noLimite: Extract<SituacaoDoCaso, 'fugiu' | 'avancou'>;
  readonly confiancaAlvo: number;
  readonly agua: RegrasDaAgua;
  readonly multiplicadores: Readonly<Record<string, number>>;
  readonly intensidades: Readonly<Record<ResultadoDaAcao, number>>;
  readonly efeitoDasPatinhas: Readonly<Record<Patinhas, number>>;
  readonly distancias: LimitesDeDistancia;
  readonly acoes: readonly EfeitoDeAcao[];
}

export type SituacaoDoCaso = 'emAndamento' | 'fugiu' | 'avancou' | 'concluido';
export type ResultadoDaAcao = 'acertou' | 'ajudouPouco' | 'semObservar' | 'longeDemais' | 'pertoDemais' | 'repetiu' | 'insegura';

export interface EstadoDoCaso {
  readonly medo: number;
  readonly confianca: number;
  readonly tentativa: number;
  readonly rodada: number;
  readonly sinal: string;
  readonly sinalLido: boolean;
  readonly bebeuAgua: boolean;
  readonly acoesUsadas: readonly string[];
  readonly patinhas: Readonly<Record<string, number>>;
  readonly situacao: SituacaoDoCaso;
}

const MEDO_MAXIMO = 100;
const ACAO_DA_AGUA = 'oferecerAgua';
const PATINHAS_SEM_DESAFIO: Patinhas = 2;

const limitar = (valor: number): number => Math.max(0, Math.min(MEDO_MAXIMO, Math.round(valor)));

export function iniciarCaso(regras: RegrasDoCaso, tentativa = 1): EstadoDoCaso {
  const { medoInicial: medo } = regras;
  return { medo, confianca: 0, tentativa, rodada: 0, sinal: escolherSinal(regras, medo, tentativa - 1), sinalLido: false, bebeuAgua: false, acoesUsadas: [], patinhas: {}, situacao: 'emAndamento' };
}

export function acaoDisponivel(regras: RegrasDoCaso, estado: EstadoDoCaso, acaoId: string): boolean {
  const { usoUnico } = buscarAcao(regras, acaoId);
  return estado.situacao === 'emAndamento' && !(usoUnico && estado.acoesUsadas.includes(acaoId));
}

export function identificarSentimento(regras: RegrasDoCaso, estado: EstadoDoCaso, sentimento: string): EstadoDoCaso {
  const acertou = sentimentoDoSinal(regras, estado.sinal) === sentimento;
  return acertou ? { ...estado, sinalLido: true } : { ...estado, tentativa: estado.tentativa + 1 };
}

export function avaliarAcao(regras: RegrasDoCaso, estado: EstadoDoCaso, acaoId: string, zona: ZonaDeDistancia): ResultadoDaAcao {
  if (!buscarAcao(regras, acaoId).segura) return 'insegura';
  if (zona === 'perto' || zona === 'contato') return 'pertoDemais';
  const combina = estado.sinalLido && zona === 'boa' && respondeAoSinal(regras, estado.sinal, acaoId);
  if (combina) return 'acertou';
  if (estado.acoesUsadas.at(-1) === acaoId) return 'repetiu';
  if (!estado.sinalLido) return 'semObservar';
  return zona === 'longe' ? 'longeDemais' : 'ajudouPouco';
}

export function executarAcao(regras: RegrasDoCaso, estado: EstadoDoCaso, acaoId: string, zona: ZonaDeDistancia, patinhas?: Patinhas): EstadoDoCaso {
  if (!acaoDisponivel(regras, estado, acaoId)) return estado;
  const acao = buscarAcao(regras, acaoId);
  const resultado = avaliarAcao(regras, estado, acaoId, zona);
  const intensidade = regras.intensidades[resultado] * (regras.multiplicadores[acaoId] ?? 1) * regras.efeitoDasPatinhas[patinhas ?? PATINHAS_SEM_DESAFIO];
  const medo = limitar(estado.medo + acao.medo * intensidade);
  return {
    ...estado,
    medo,
    confianca: limitar(estado.confianca + acao.confianca * intensidade),
    tentativa: acao.segura ? estado.tentativa : estado.tentativa + 1,
    acoesUsadas: [...estado.acoesUsadas, acaoId],
    patinhas: patinhas ? { ...estado.patinhas, [acaoId]: Math.max(patinhas, estado.patinhas[acaoId] ?? 0) } : estado.patinhas,
    situacao: medo === MEDO_MAXIMO ? regras.noLimite : 'emAndamento',
    ...reagir(regras, { ...estado, medo }, resultado)
  };
}

export function mereceDesafio(resultado: ResultadoDaAcao): boolean {
  return resultado === 'acertou' || resultado === 'ajudouPouco';
}

export function vaiBeberAgua({ agua }: RegrasDoCaso, { situacao, acoesUsadas, bebeuAgua, confianca, medo }: EstadoDoCaso, zona: ZonaDeDistancia): boolean {
  const temEspaco = zona === 'boa' || zona === 'longe';
  const temAgua = acoesUsadas.includes(ACAO_DA_AGUA) && !bebeuAgua;
  return situacao === 'emAndamento' && temEspaco && temAgua && confianca >= agua.confiancaMinima && medo <= agua.medoMaximo;
}

export function beberAgua(regras: RegrasDoCaso, estado: EstadoDoCaso): EstadoDoCaso {
  const { agua, sinalAposBeber } = regras;
  const satisfeito = { ...estado, bebeuAgua: true, medo: limitar(estado.medo + agua.medo), confianca: limitar(estado.confianca + agua.confianca) };
  return estaCalmo(regras, estado.sinal) ? satisfeito : { ...satisfeito, sinal: sinalAposBeber, sinalLido: false };
}

export const contarPatinhas = ({ patinhas }: EstadoDoCaso): number => Object.values(patinhas).reduce((total, valor) => total + valor, 0);

export function podeReceberApoio(regras: RegrasDoCaso, estado: EstadoDoCaso): boolean {
  return estado.situacao === 'emAndamento' && estado.confianca >= regras.confiancaAlvo;
}

export function chamarApoio(regras: RegrasDoCaso, estado: EstadoDoCaso): EstadoDoCaso {
  if (estado.situacao !== 'emAndamento') return estado;
  if (podeReceberApoio(regras, estado)) return { ...estado, situacao: 'concluido' };
  return { ...estado, tentativa: estado.tentativa + 1 };
}

function reagir(regras: RegrasDoCaso, { medo, rodada, sinal }: EstadoDoCaso, resultado: ResultadoDaAcao): Partial<EstadoDoCaso> {
  if (resultado === 'insegura') return { rodada: rodada + 1, sinal: regras.sinalAposErro, sinalLido: false };
  if (resultado !== 'acertou') return {};
  return { rodada: rodada + 1, sinal: escolherSinal(regras, medo, rodada + 1, sinal), sinalLido: false };
}

function buscarAcao(regras: RegrasDoCaso, acaoId: string): EfeitoDeAcao {
  const acao = regras.acoes.find(({ id }) => id === acaoId);
  if (!acao) throw new Error(`Ação "${acaoId}" não existe nas regras do caso`);
  return acao;
}
