import { desenharCachorro, TAMANHO_DO_CACHORRO } from '../arte/cachorro';
import { POSES } from '../arte/cachorro-poses';
import { PELAGENS } from '../arte/pelagens';
import { TelaIndexada } from '../arte/tela-indexada';
import { buscarAnimal, casosDisponiveis, totalDeCasosPrevistos } from '../conteudo/biblioteca';
import type { Animal, Caso } from '../conteudo/esquemas';
import type { Progresso } from '../dominio/progresso';
import { contarFichas, TEXTOS } from '../textos';
import { criarElemento } from './elementos';

export function criarTelaDeAbertura(): HTMLElement {
  return criarElemento('div', { classe: 'abertura' }, [
    criarRetrato('caramelo'),
    criarElemento('h1', { texto: TEXTOS.titulo }),
    criarElemento('p', { classe: 'subtitulo', texto: TEXTOS.subtitulo }),
    criarElemento('p', { texto: TEXTOS.avisoConteudo }),
    criarElemento('p', { texto: TEXTOS.avisoPrivacidade }),
    criarElemento('p', { texto: TEXTOS.avisoFiccao })
  ]);
}

export function criarFicha({ id, animalId, titulo }: Caso): HTMLElement {
  const animal = buscarAnimal(animalId);
  return criarElemento('div', { classe: 'ficha' }, [
    criarElemento('h2', { texto: animal.nome }),
    criarElemento('p', { classe: 'subtitulo', texto: `${animal.especie} · porte ${animal.porte} · ${id}: ${titulo}` }),
    criarRetrato(animal.pelagem),
    criarElemento('dl', {}, [
      ...criarCampo('Sinais', animal.sinais.join(' · ')),
      ...criarCampo('Decisão segura', animal.decisaoSegura),
      ...criarCampo('História', animal.historia),
      ...criarCampo('O que isso evitou', animal.evitou),
      ...criarCampo('Fonte', animal.fonteCaso)
    ])
  ]);
}

export function criarCatalogo(progresso: Progresso): HTMLElement {
  const encontrados = casosDisponiveis.filter(({ id }) => progresso.estadoDaFicha(id) !== 'desconhecida');
  const ocultos = Array.from({ length: totalDeCasosPrevistos - encontrados.length }, () => criarFichaOculta());
  return criarElemento('div', { classe: 'catalogo' }, [
    criarElemento('h2', { texto: TEXTOS.catalogo }),
    criarElemento('p', { classe: 'subtitulo', texto: contarFichas(progresso.contarCompletas(), totalDeCasosPrevistos) }),
    criarElemento('ul', {}, [...encontrados.map(caso => criarResumo(caso, progresso)), ...ocultos])
  ]);
}

function criarResumo({ id, animalId }: Caso, progresso: Progresso): HTMLElement {
  const { nome, pelagem } = buscarAnimal(animalId);
  const completa = progresso.estadoDaFicha(id) === 'completa';
  return criarElemento('li', {}, [
    criarRetrato(pelagem),
    criarElemento('strong', { texto: nome }),
    criarElemento('span', { texto: completa ? TEXTOS.fichaCompleta : TEXTOS.fichaDescoberta })
  ]);
}

function criarFichaOculta(): HTMLElement {
  return criarElemento('li', { classe: 'oculta' }, [
    criarElemento('strong', { texto: '?' }),
    criarElemento('span', { texto: TEXTOS.fichaDesconhecida })
  ]);
}

function criarCampo(termo: string, descricao: string): HTMLElement[] {
  return [criarElemento('dt', { texto: termo }), criarElemento('dd', { texto: descricao })];
}

function criarRetrato(pelagem: Animal['pelagem']): HTMLCanvasElement {
  const { largura, altura } = TAMANHO_DO_CACHORRO;
  const retrato = criarElemento('canvas', { classe: 'retrato' });
  Object.assign(retrato, { width: largura, height: altura });
  const contexto = retrato.getContext('2d');
  if (!contexto) throw new Error('Canvas 2D indisponível neste navegador');
  const tela = new TelaIndexada(largura, altura);
  desenharCachorro(tela, POSES.calmo, 'calmo', {});
  tela.desenharEm(contexto, PELAGENS[pelagem]);
  return retrato;
}
