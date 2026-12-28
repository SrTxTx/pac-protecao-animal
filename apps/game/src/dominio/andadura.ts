import type { MarchaDoAnimal } from './atitudes-do-animal';

export const VELOCIDADE_DA_MARCHA: Readonly<Record<MarchaDoAnimal, number>> = { recuando: 24, andando: 32, trotando: 84, correndo: 158 };

const ACELERACAO = 420;
const FREIO = 520;
const VELOCIDADE_DE_CHEGADA = 10;
const TROCA = { trotar: 52, correr: 122, folga: 12 };

export function ajustarVelocidade(atual: number, desejada: number, intervalo: number): number {
  const limite = ((desejada > atual ? ACELERACAO : FREIO) * intervalo) / 1000;
  return atual + Math.max(-limite, Math.min(limite, desejada - atual));
}

export function frearAteParar(cruzeiro: number, distancia: number): number {
  return Math.min(cruzeiro, Math.max(VELOCIDADE_DE_CHEGADA, Math.sqrt(FREIO * Math.max(0, distancia))));
}

export function escolherMarcha(velocidade: number, atual: MarchaDoAnimal): MarchaDoAnimal {
  const folgaDoTrote = atual === 'andando' ? 0 : TROCA.folga;
  const folgaDaCorrida = atual === 'correndo' ? TROCA.folga : 0;
  if (velocidade >= TROCA.correr - folgaDaCorrida) return 'correndo';
  return velocidade >= TROCA.trotar - folgaDoTrote ? 'trotando' : 'andando';
}

export function percorrerComEmbalo(avanco: number, rampa: number): number {
  const trecho = Math.max(0.001, Math.min(0.5, rampa));
  const distanciaDaRampa = (tempo: number): number => (tempo * tempo) / (2 * trecho * (1 - trecho));
  if (avanco < trecho) return distanciaDaRampa(avanco);
  if (avanco > 1 - trecho) return 1 - distanciaDaRampa(1 - avanco);
  return (avanco - trecho / 2) / (1 - trecho);
}
