import { desenharAnimal, TAMANHO_DO_ANIMAL } from '../arte/animal';
import type { Movimento } from '../arte/animal';
import type { CorpoDoAnimal } from '../arte/animal-fisico';
import { POSES } from '../arte/animal-poses';
import { montarPelagem } from '../arte/pelagens';
import { TelaIndexada } from '../arte/tela-indexada';
import { criarElemento } from './elementos';
import { pedeMenosMovimento } from './movimento';

interface Retrato {
  readonly elemento: HTMLCanvasElement;
  desenhar(movimento: Movimento): void;
}

const PISCADA = { ciclo: 2900, duracao: 130 };

export function criarRetrato(animal: CorpoDoAnimal): HTMLCanvasElement {
  const { elemento, desenhar } = montarRetrato(animal);
  desenhar({});
  return elemento;
}

export function criarRetratoVivo(animal: CorpoDoAnimal): HTMLCanvasElement {
  const { elemento, desenhar } = montarRetrato(animal);
  desenhar({});
  if (pedeMenosMovimento()) return elemento;
  const animar = (tempo: number): void => {
    if (!elemento.isConnected) return;
    desenhar(respirarEAbanar(tempo));
    requestAnimationFrame(animar);
  };
  requestAnimationFrame(animar);
  return elemento;
}

const respirarEAbanar = (tempo: number): Movimento => ({
  respiro: (Math.sin(tempo / 420) + 1) * 0.9,
  abano: Math.sin(tempo / 95) * 12,
  abanoDaPonta: Math.sin(tempo / 95 - 1) * 20,
  cabeca: { x: 0, y: Math.sin(tempo / 700) * 1.6 },
  piscando: tempo % PISCADA.ciclo < PISCADA.duracao
});

function montarRetrato(animal: CorpoDoAnimal): Retrato {
  const { largura, altura } = TAMANHO_DO_ANIMAL;
  const elemento = criarElemento('canvas', { classe: 'retrato' });
  Object.assign(elemento, { width: largura, height: altura });
  const contexto = elemento.getContext('2d');
  if (!contexto) throw new Error('Canvas 2D indisponível neste navegador');
  const tela = new TelaIndexada(largura, altura);
  const desenhar = (movimento: Movimento): void => {
    contexto.clearRect(0, 0, largura, altura);
    desenharAnimal(tela, POSES.calmo, 'calmo', movimento, animal);
    tela.desenharEm(contexto, montarPelagem(animal.visual));
  };
  return { elemento, desenhar };
}
