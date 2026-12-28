import type { VisualDoAnimal } from '../conteudo/esquemas';
import { desenharAnimal, TAMANHO_DO_ANIMAL } from './animal';
import { POSES } from './animal-poses';
import { iluminar } from './iluminacao';
import { montarPelagem } from './pelagens';
import { ruidoEmCamadas } from './ruido-suave';
import { criarRampa, escolherNaRampa, TelaColorida } from './tela-colorida';
import type { Cor } from './tela-colorida';
import { TelaIndexada } from './tela-indexada';

interface Filhote {
  readonly x: number;
  readonly y: number;
  readonly visual: VisualDoAnimal;
}

const PANO = criarRampa('#33284a', '#4d3f68', '#6f6190', '#9a8cb4', '#d3bfc9', '#ffe9c8');
const ESCALA = 0.44;
const LUZ = { x: 0.7, y: -0.72, contorno: 1 };
const SOLA_DEITADA = 91 * ESCALA;
const DOBRA = { altura: 13, largura: 9 };
const aparencia = { mancha: 'preto', olhos: 'castanhos', nariz: 'escuro', orelhas: 'caídas', pelagem: 'curta', filhote: true, tresPatas: false, umOlho: false, pataErguida: false, curativo: false } as const;
const FILHOTES: readonly Filhote[] = [
  { x: 2, y: 44, visual: { ...aparencia, pelo: 'ruivo', marca: 'branco', marcas: ['peito', 'patas'] } },
  { x: 38, y: 43, visual: { ...aparencia, pelo: 'creme', marca: 'branco', marcas: ['peito'] } },
  { x: 20, y: 50, visual: { ...aparencia, pelo: 'marrom', marca: 'branco', marcas: ['peito', 'patas', 'focinho'] } }
];

export const NINHADA = { largura: 98, altura: 56, quadros: 4 };

export function pintarNinhada(): TelaColorida {
  const quadros = new TelaColorida(NINHADA.largura * NINHADA.quadros, NINHADA.altura);
  for (let quadro = 0; quadro < NINHADA.quadros; quadro++) quadros.colar(pintarQuadro(quadro), quadro * NINHADA.largura);
  return quadros;
}

function pintarQuadro(quadro: number): TelaColorida {
  const tela = new TelaColorida(NINHADA.largura, NINHADA.altura);
  tela.preencher(escolherCorDoPano);
  FILHOTES.forEach((filhote, indice) => pintarFilhote(tela, filhote, Math.sin(((quadro + indice) / NINHADA.quadros) * Math.PI * 2)));
  return tela;
}

function escolherCorDoPano(x: number, y: number): Cor | undefined {
  const centro = { x: NINHADA.largura / 2, y: NINHADA.altura - DOBRA.altura / 2 - 1 };
  const distancia = Math.hypot((x - centro.x) / (NINHADA.largura / 2 - 1), (y - centro.y) / (DOBRA.altura / 2));
  if (distancia > 1) return undefined;
  const borda = distancia > 0.8 ? 0.22 : 0;
  return escolherNaRampa(PANO, 0.36 + borda + (x / NINHADA.largura) * 0.2 + (ruidoEmCamadas(x / DOBRA.largura, y / 3, 3) - 0.5) * 0.5, x, y);
}

function pintarFilhote(tela: TelaColorida, { x, y, visual }: Filhote, respiro: number): void {
  const desenho = new TelaIndexada(TAMANHO_DO_ANIMAL.largura, TAMANHO_DO_ANIMAL.altura, ESCALA);
  const iluminado = new TelaColorida(desenho.largura, desenho.altura);
  desenharAnimal(desenho, POSES.deitado, 'atento', { respiro: (respiro + 1) * 1.1, piscando: true }, { especie: 'Cão', condicao: 'saudável', visual });
  iluminar(desenho, montarPelagem(visual), LUZ, iluminado);
  tela.preencher((coluna, linha) => iluminado.lerCor(coluna - x, linha - Math.round(y - SOLA_DEITADA)));
}
