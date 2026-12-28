import type { Sinal } from '../conteudo/esquemas';
import type { AndamentoDoDesafio } from '../dominio/animo';
import type { MomentoDoCarinho } from '../dominio/carinho';
import type { Sentido } from '../dominio/comando';
import { VETORES } from '../dominio/comando';
import { DesafioDeAgua, DesafioDeRespiracao } from '../dominio/desafios';
import type { Desafio, Patinhas } from '../dominio/desafios';
import type { Ponto } from '../dominio/deslocamento';
import { ARENA } from '../dominio/esquiva';
import { QUINTAL } from '../dominio/folhas';
import { prenderEntreZeroEUm } from '../dominio/suavidade';
import { lerCenaDoDesafio } from './palco/acontecimentos-da-cena';
import type { CenaDoDesafio } from './palco/acontecimentos-da-cena';
import type { GestoEmCena } from './pessoa-poses';

export interface CorpoEmJogo {
  readonly folego?: number;
  readonly descida?: number;
  readonly balanco?: number;
  readonly desvio?: Ponto;
  readonly braco?: Sentido;
  readonly cabeca?: number;
  readonly soprando?: boolean;
  readonly batida?: number;
  readonly avanco?: number;
  readonly objeto?: ObjetoNasMaos;
}

export interface ObjetoNasMaos {
  readonly tipo: 'jarra' | 'tigela';
  readonly nivel: number;
  readonly despejando: boolean;
  readonly entrega: number;
}

interface PlacarAnterior {
  readonly acertos: number;
  readonly erros: number;
}

interface PosturaNoDesafio {
  readonly gesto: GestoEmCena;
  readonly bem?: boolean;
  readonly sinal?: Sinal['id'];
  readonly olhar?: Ponto;
  readonly corpo?: CorpoEmJogo;
  readonly carinho?: MomentoDoCarinho;
}

export interface ReacaoAoDesafio extends PosturaNoDesafio {
  readonly andamento: AndamentoDoDesafio;
  readonly susto: boolean;
  readonly cena?: CenaDoDesafio | undefined;
  readonly patinhas?: Patinhas;
}

type Leitores = { readonly [Tipo in Desafio['tipo']]?: (desafio: Extract<Desafio, { tipo: Tipo }>, segurando: boolean) => PosturaNoDesafio };

const NIVEL_DE_ENTREGA = 0.78;
const BALANCO_DA_TIGELA = 0.55;
const FIM_DA_BATIDA = 260;
const CAMINHO_ATE_O_ANIMAL = 34;
const CABECA_DE_CADA_NOTA: Readonly<Record<Sentido, number>> = { cima: -1, direita: -0.4, esquerda: 0.4, baixo: 1 };

const LEITORES: Leitores = {
  respiracao: ({ comecou, abertura, inspirando }, segurando) => ({ gesto: 'parado', bem: comecou && segurando === inspirando, corpo: { folego: comecou ? abertura : 0, soprando: comecou && !inspirando } }),
  voz: ({ situacao, volume }, segurando) => ({ gesto: segurando ? 'falando' : 'parado', bem: situacao === 'calma', ...(situacao === 'alta' ? { sinal: 'recuando' as const } : {}), corpo: { cabeca: 0.5 - volume } }),
  agua: ({ nivel, despejando, passouDaLinha }) => ({ gesto: 'servindo', bem: despejando && !passouDaLinha, olhar: { x: 0.6, y: nivel * 0.5 }, corpo: { objeto: { tipo: 'jarra', nivel, despejando, entrega: 1 } } }),
  descida: ({ atencao, progresso }, segurando) => ({
    gesto: 'parado', bem: segurando && atencao !== 'olhando', sinal: atencao === 'olhando' ? 'orelhasBaixas' : 'farejando',
    corpo: { descida: progresso }, ...(atencao === 'virando' ? { olhar: { x: -1, y: -3 } } : {})
  }),
  esquiva: ({ coracao, esperandoComecar, protegido }) => {
    const desvio = { x: (coracao.x / ARENA.largura) * 2 - 1, y: (coracao.y / ARENA.altura) * 2 - 1 };
    return { gesto: 'parado', bem: !esperandoComecar && !protegido, corpo: esperandoComecar ? {} : { desvio, braco: 'baixo' } };
  },
  ritmo: ({ batidas, tempo }) => {
    const ultima = batidas.filter(({ instante }) => instante <= tempo).at(-1);
    return { gesto: 'sentindoOCoracao', corpo: { batida: ultima ? prenderEntreZeroEUm(1 - (tempo - ultima.instante) / FIM_DA_BATIDA) : 0 } };
  },
  melodia: ({ notaTocando, ultimaResposta }) => {
    const nota = ultimaResposta ?? notaTocando;
    const cabeca = nota ? CABECA_DE_CADA_NOTA[nota] : 0;
    return { gesto: ultimaResposta ? 'assobiando' : 'parado', sinal: 'orelhasBaixas', olhar: { x: nota ? 0.5 : 0, y: cabeca * 0.8 }, corpo: { cabeca, soprando: ultimaResposta !== undefined } };
  },
  escudo: ({ escudo, esperandoComecar }) => ({ gesto: 'protegendo', olhar: { x: VETORES[escudo].x * 0.4, y: VETORES[escudo].y * 0.7 }, corpo: esperandoComecar ? {} : { braco: escudo } }),
  equilibrio: ({ inclinacao, firme, esperandoComecar }) => ({ gesto: 'agachado', bem: firme && !esperandoComecar, olhar: { x: 0, y: inclinacao * 0.6 }, corpo: { balanco: inclinacao } }),
  folhas: ({ tigela, progresso, esperandoComecar }) => {
    const entrega = prenderEntreZeroEUm((progresso - NIVEL_DE_ENTREGA) / (1 - NIVEL_DE_ENTREGA));
    const caminhado = Math.min(1, progresso / NIVEL_DE_ENTREGA);
    const altura = ((tigela.y / QUINTAL.altura) * 2 - 1) * (1 - entrega) * BALANCO_DA_TIGELA;
    return {
      gesto: 'carregando', bem: !esperandoComecar, olhar: { x: progresso, y: progresso * 0.6 },
      corpo: { avanco: caminhado * CAMINHO_ATE_O_ANIMAL, desvio: { x: 0, y: altura }, objeto: { tipo: 'tigela', nivel: 1, despejando: false, entrega } }
    };
  },
  carinho: desafio => ({ gesto: 'agachado', sinal: desafio.humor === 'pausa' || desafio.reacao === 'incomoda' ? 'lambendoLabios' : 'relaxado', carinho: desafio })
};

function lerPostura<Tipo extends Desafio['tipo']>(desafio: Extract<Desafio, { tipo: Tipo }>, segurando: boolean): PosturaNoDesafio {
  const ler: Leitores[Tipo] = LEITORES[desafio.tipo as Tipo];
  return ler ? ler(desafio, segurando) : { gesto: 'parado' };
}

function medirProgresso(desafio: Desafio): number {
  if (desafio.tipo === 'respiracao') return desafio.ciclosCompletos / DesafioDeRespiracao.CICLOS;
  if (desafio.tipo === 'agua') return prenderEntreZeroEUm(desafio.nivel / DesafioDeAgua.FAIXA.inicio);
  return 'progresso' in desafio ? desafio.progresso : 0;
}

export function reagirAoDesafio(desafio: Desafio, segurando: boolean, anterior: PlacarAnterior): ReacaoAoDesafio {
  const postura = lerPostura(desafio, segurando);
  const errou = desafio.erros > anterior.erros;
  const andamento = { progresso: medirProgresso(desafio), nota: desafio.nota, acertou: desafio.acertos > anterior.acertos, errou, bem: postura.bem ?? false };
  return { ...postura, andamento, susto: errou, cena: lerCenaDoDesafio(desafio) };
}
