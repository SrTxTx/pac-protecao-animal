import type { Sentido } from '../dominio/comando';
import type { Desafio } from '../dominio/desafios';
import type { NomeDoEfeito } from './efeitos';

export interface PedidoDeSom {
  readonly efeito: NomeDoEfeito;
  readonly afinacao?: number;
}

const INTERVALOS = { gota: 130, silaba: 210, ronronar: 1050, arfar: 1120, suspiroFeliz: 1250 };
const SONS_DE_PRAZER = { Gato: ['ronronar'], Cão: ['arfar', 'arfar', 'suspiroFeliz'] } as const;
const NOTA_DE_CADA_SENTIDO: Readonly<Record<Sentido, number>> = { esquerda: 1, baixo: 1.125, direita: 1.5, cima: 2 };
const EFEITO_DO_ERRO: Readonly<Partial<Record<Desafio['tipo'], NomeDoEfeito>>> = { folhas: 'folha' };
const EFEITO_DO_ACERTO: Readonly<Partial<Record<Desafio['tipo'], NomeDoEfeito>>> = { escudo: 'escudo' };
const MUSICA_DURANTE: Readonly<Partial<Record<Desafio['tipo'], number>>> = { melodia: 0, ritmo: 0, respiracao: 0.25 };
const MUSICA_NOS_DEMAIS = 0.45;

export const volumeDaMusicaDurante = (tipo: Desafio['tipo']): number => MUSICA_DURANTE[tipo] ?? MUSICA_NOS_DEMAIS;

export class SonsDoDesafio {
  private acertos = 0;
  private erros = 0;
  private momento: string | undefined;
  private descanso = 0;
  private repeticoes = 0;

  ouvir(desafio: Desafio, segurando: boolean, intervalo: number): readonly PedidoDeSom[] {
    this.descanso -= intervalo;
    return [...this.ouvirPlacar(desafio), ...this.ouvirMomento(desafio), ...this.ouvirRepeticao(desafio, segurando)];
  }

  private ouvirPlacar(desafio: Desafio): readonly PedidoDeSom[] {
    const { tipo, acertos, erros } = desafio;
    const pedidos: PedidoDeSom[] = [];
    if (acertos > this.acertos && !aNotaJaResponde(desafio)) pedidos.push({ efeito: EFEITO_DO_ACERTO[tipo] ?? 'acerto' });
    if (erros > this.erros) pedidos.push({ efeito: EFEITO_DO_ERRO[tipo] ?? 'erro' });
    this.acertos = acertos;
    this.erros = erros;
    return pedidos;
  }

  private ouvirMomento(desafio: Desafio): readonly PedidoDeSom[] {
    const pedido = descreverMomento(desafio);
    const mudou = pedido?.momento !== this.momento;
    this.momento = pedido?.momento;
    return pedido && mudou ? [pedido] : [];
  }

  private ouvirRepeticao(desafio: Desafio, segurando: boolean): readonly PedidoDeSom[] {
    const pedido = descreverRepeticao(desafio, segurando, this.repeticoes);
    if (!pedido || this.descanso > 0) return [];
    this.descanso = INTERVALOS[pedido.efeito];
    this.repeticoes++;
    return [pedido];
  }
}

const aNotaJaResponde = (desafio: Desafio): boolean => desafio.tipo === 'melodia' && desafio.ultimaResposta !== undefined;

function descreverMomento(desafio: Desafio): (PedidoDeSom & { readonly momento: string }) | undefined {
  if (desafio.tipo === 'melodia') {
    const sentido = desafio.notaTocando ?? desafio.ultimaResposta;
    return sentido && { efeito: 'nota', afinacao: NOTA_DE_CADA_SENTIDO[sentido], momento: sentido };
  }
  if (desafio.tipo === 'ritmo') {
    const passadas = desafio.batidas.filter(({ instante }) => instante <= desafio.tempo).length;
    return passadas ? { efeito: 'batida', momento: String(passadas) } : undefined;
  }
  if (desafio.tipo === 'respiracao' && desafio.comecou && !desafio.concluido) {
    const efeito = desafio.inspirando ? 'inspirar' : 'expirar';
    return { efeito, momento: efeito };
  }
  if (desafio.tipo === 'descida' && desafio.atencao === 'virando') return { efeito: 'atencao', momento: desafio.atencao };
  return undefined;
}

function descreverRepeticao(desafio: Desafio, segurando: boolean, repeticoes: number): (PedidoDeSom & { readonly efeito: keyof typeof INTERVALOS }) | undefined {
  if (desafio.concluido) return undefined;
  if (desafio.tipo === 'agua' && desafio.despejando) return { efeito: 'gota', afinacao: 1 + desafio.nivel * 0.8 };
  if (desafio.tipo === 'voz' && segurando) return { efeito: 'silaba', afinacao: 0.85 + desafio.volume * 0.35 };
  if (desafio.tipo === 'carinho' && desafio.fazendoCarinho) return { efeito: escolherSomDePrazer(desafio.especie, repeticoes) };
  return undefined;
}

function escolherSomDePrazer(especie: keyof typeof SONS_DE_PRAZER, repeticoes: number): keyof typeof INTERVALOS {
  const sons = SONS_DE_PRAZER[especie];
  return sons[repeticoes % sons.length] ?? sons[0];
}
