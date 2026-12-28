import { FAIXAS_ETARIAS } from '../../../packages/shared/src/evento-de-aprendizagem.ts';
import type { EventoDeAprendizagem, FaixaEtaria, Tema } from '../../../packages/shared/src/evento-de-aprendizagem.ts';

interface PerguntaDeExemplo {
  readonly casoId: string;
  readonly oa: number;
  readonly tema: Tema;
  readonly item: string;
  readonly certa: string;
  readonly erradas: readonly [string, ...string[]];
  readonly chanceDeAcerto: number;
}

const PERGUNTAS: readonly PerguntaDeExemplo[] = [
  { casoId: 'C01', oa: 1, tema: 'sinais', item: 'encolhido', certa: 'medo', erradas: ['calma', 'desconforto'], chanceDeAcerto: 0.78 },
  { casoId: 'C01', oa: 1, tema: 'calma', item: 'cuidado', certa: 'chamarApoio', erradas: ['aproximarRapido', 'tentarPegar'], chanceDeAcerto: 0.62 },
  { casoId: 'C02', oa: 4, tema: 'registro', item: 'telefone', certa: 'proteger', erradas: ['anotar'], chanceDeAcerto: 0.44 },
  { casoId: 'C02', oa: 4, tema: 'registro', item: 'bairro', certa: 'anotar', erradas: ['proteger'], chanceDeAcerto: 0.81 },
  { casoId: 'C02', oa: 4, tema: 'decisao', item: 'final', certa: 'adulto', erradas: ['redes', 'sozinho'], chanceDeAcerto: 0.58 },
  { casoId: 'C03', oa: 2, tema: 'mausTratos', item: 'tigela', certa: 'sinal', erradas: ['comum'], chanceDeAcerto: 0.86 },
  { casoId: 'C03', oa: 2, tema: 'decisao', item: 'final', certa: 'canal', erradas: ['confrontar', 'redes'], chanceDeAcerto: 0.55 },
  { casoId: 'C06', oa: 3, tema: 'sinais', item: 'rosnando', certa: 'ameaca', erradas: ['medo'], chanceDeAcerto: 0.72 },
  { casoId: 'C06', oa: 3, tema: 'calma', item: 'recuo', certa: 'recuou', erradas: ['provocou'], chanceDeAcerto: 0.49 },
  { casoId: 'C08', oa: 3, tema: 'sinais', item: 'rosnando', certa: 'ameaca', erradas: ['calma'], chanceDeAcerto: 0.41 },
  { casoId: 'C12', oa: 3, tema: 'decisao', item: 'final', certa: 'avisar', erradas: ['cercar', 'barulho'], chanceDeAcerto: 0.69 }
];
const PARTIDAS = 48;
const INICIO = Date.UTC(2026, 11, 1, 13);
const INTERVALO_ENTRE_PARTIDAS_MS = 7 * 3_600_000;
const TEMPO_DE_DECISAO = { minimo: 3000, variacao: 21_000 };

export function criarPartidasDeExemplo(sortear: () => number = criarSorteio(2026)): readonly EventoDeAprendizagem[] {
  return Array.from({ length: PARTIDAS }, (_, partida) => jogarPartida(partida, sortear)).flat();
}

function jogarPartida(partida: number, sortear: () => number): readonly EventoDeAprendizagem[] {
  const sessaoId = criarId(sortear);
  const faixa = escolherFaixa(sortear);
  const ondeParou = Math.ceil(sortear() * PERGUNTAS.length * 1.6);
  return PERGUNTAS.slice(0, Math.max(2, ondeParou)).flatMap((pergunta, ordem) => {
    const quando = INICIO + partida * INTERVALO_ENTRE_PARTIDAS_MS + ordem * 60_000;
    return responderAteAcertar(pergunta, sortear).map((resposta, indice) => ({ id: criarId(sortear), sessaoId, faixa, versaoConteudo: '0.7.0', ocorridoEm: new Date(quando + indice * 1000).toISOString(), ...resposta }));
  });
}

function responderAteAcertar({ casoId, oa, tema, item, certa, erradas, chanceDeAcerto }: PerguntaDeExemplo, sortear: () => number) {
  const responder = (acaoEscolhida: string, tentativa: number) => ({
    casoId, oa, tema, item, acaoEscolhida, correta: acaoEscolhida === certa, tentativa,
    tempoDecisaoMs: Math.round(TEMPO_DE_DECISAO.minimo + sortear() * TEMPO_DE_DECISAO.variacao)
  });
  if (sortear() < chanceDeAcerto) return [responder(certa, 1)];
  return [responder(erradas[Math.floor(sortear() ** 2 * erradas.length)] ?? erradas[0], 1), responder(certa, 2)];
}

const escolherFaixa = (sortear: () => number): FaixaEtaria | null => FAIXAS_ETARIAS[Math.floor(sortear() * 4)] ?? null;

function criarSorteio(semente: number): () => number {
  let estado = semente;
  return () => {
    estado = (Math.imul(estado, 1_664_525) + 1_013_904_223) >>> 0;
    return estado / 2 ** 32;
  };
}

function criarId(sortear: () => number): string {
  const digitos = Array.from({ length: 32 }, () => Math.floor(sortear() * 16).toString(16)).join('');
  return `${digitos.slice(0, 8)}-${digitos.slice(8, 12)}-4${digitos.slice(13, 16)}-8${digitos.slice(17, 20)}-${digitos.slice(20)}`;
}
