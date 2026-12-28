import type { AnimalVisivel } from '../arte/animal-fisico';
import type { TipoDeDesafio } from '../dominio/desafios';
import type { DesafioEscolhido } from '../dominio/rodizio-de-desafios';
import { convidarAAproximar, convidarAoCarinho, despedirDaAproximacao, despedirDoCarinho } from '../textos-dos-moradores';
import { buscarAnimal, buscarMorador, moradores } from './biblioteca';
import type { Convivio, Morador, Sinal } from './esquemas';

export type Aproximacao = Extract<TipoDeDesafio, 'voz' | 'respiracao' | 'agua' | 'escudo' | 'melodia' | 'folhas'>;

interface Momento {
  readonly convite: readonly string[];
  readonly despedida: string;
}

export interface Convidado {
  readonly id: string;
  readonly corpo: AnimalVisivel;
  readonly sinalInicial: Sinal['id'];
  readonly dorme: boolean;
  readonly aproximacao?: Momento & { readonly desafio: DesafioEscolhido };
  readonly carinho?: Momento;
  readonly morador?: Morador;
}

const VARIACOES = 3;
const APROXIMACOES: Readonly<Record<Convivio, readonly [Aproximacao, ...Aproximacao[]]>> = {
  carinho: ['agua', 'melodia', 'voz', 'folhas'], conhecendo: ['folhas', 'voz', 'agua'], desconfiado: ['voz', 'melodia'],
  assustado: ['respiracao', 'folhas'], temperamental: ['folhas', 'agua'], semContato: ['agua'], especial: ['agua'], dormindo: ['escudo']
};
const SINAIS_INICIAIS: Readonly<Partial<Record<Convivio, Sinal['id']>>> = { desconfiado: 'orelhasBaixas', assustado: 'encolhido', temperamental: 'orelhasBaixas' };
const DOCEIS: readonly Convivio[] = ['carinho', 'conhecendo'];
const BRINCAM: readonly Convivio[] = [...DOCEIS, 'temperamental', 'semContato'];

const vezDe = ({ id, convivio }: Morador): number => moradores.animais.filter(morador => morador.convivio === convivio).findIndex(morador => morador.id === id);

export function aproximarDe(morador: Morador): Aproximacao {
  const opcoes = APROXIMACOES[morador.convivio];
  return opcoes[vezDe(morador) % opcoes.length] ?? opcoes[0];
}

export const aceitaCarinho = ({ convivio }: Morador): boolean => DOCEIS.includes(convivio);
export const sabeBrincar = ({ convivio }: Morador): boolean => BRINCAM.includes(convivio);

export function buscarConvidado(id: string): Convidado {
  return moradores.animais.some(morador => morador.id === id) ? convidarMorador(buscarMorador(id)) : convidarAcolhido(id);
}

function convidarMorador(morador: Morador): Convidado {
  const { id, convivio } = morador;
  const tipo = aproximarDe(morador);
  return {
    id, corpo: morador, morador,
    sinalInicial: SINAIS_INICIAIS[convivio] ?? 'relaxado', dorme: convivio === 'dormindo',
    aproximacao: { desafio: { tipo, rodada: vezDe(morador) % VARIACOES }, convite: convidarAAproximar(morador, tipo), despedida: despedirDaAproximacao(morador, tipo) },
    ...(aceitaCarinho(morador) ? { carinho: { convite: convidarAoCarinho(morador), despedida: despedirDoCarinho(morador) } } : {})
  };
}

function convidarAcolhido(id: string): Convidado {
  const animal = buscarAnimal(id);
  if (!animal.carinho) throw new Error(`Animal "${id}" não aceita carinho`);
  return { id, corpo: animal, sinalInicial: 'relaxado', dorme: false, carinho: animal.carinho };
}
