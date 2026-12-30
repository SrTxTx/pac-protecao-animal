import { buscarAnimal, casosDisponiveis, listarCasosDaZona, listarTodosOsCasos, totalDeCasosPrevistos, zonas } from '../conteudo/biblioteca';
import type { TipoDeSelo } from '../arte/selo-da-zona';
import type { Progresso } from '../dominio/progresso';
import { contarFichas, nomearSelo, TEXTOS } from '../textos';
import { TEXTOS_DOS_MORADORES } from '../textos-dos-moradores';
import { criarElemento } from './elementos';
import { criarListaDeMoradores } from './ficha-do-morador';
import { criarItemDoCaso } from './fichas-dos-casos';
import { criarCabecalhoDaColecao, criarFaltantes } from './item-do-catalogo';
import type { AbrirFicha } from './item-do-catalogo';
import type { Caso } from '../conteudo/esquemas';
import { criarRetrato } from './retrato';
import { desenharSelo } from './selo';

export { criarFicha } from './fichas-dos-casos';

const ANIMAL_DA_CAPA = buscarAnimal('a_001');

interface ConteudoDaAbertura {
  readonly guardaPartida: boolean;
  readonly resumo?: string;
  readonly escolhaDeEstatisticas?: HTMLElement;
}

export function criarTelaDeAbertura({ guardaPartida, resumo, escolhaDeEstatisticas }: ConteudoDaAbertura): HTMLElement {
  return criarElemento('div', { classe: 'abertura' }, [
    criarRetrato(ANIMAL_DA_CAPA),
    criarElemento('h1', { texto: TEXTOS.titulo }),
    criarElemento('p', { classe: 'subtitulo', texto: TEXTOS.subtitulo }),
    ...(resumo ? [criarElemento('p', { classe: 'partida', texto: resumo })] : []),
    ...(escolhaDeEstatisticas ? [escolhaDeEstatisticas] : []),
    criarElemento('p', { texto: TEXTOS.avisoConteudo }),
    criarElemento('p', { texto: guardaPartida ? TEXTOS.avisoPrivacidade : TEXTOS.avisoSemGuarda }),
    ...(escolhaDeEstatisticas ? [] : [criarElemento('p', { texto: TEXTOS.nadaEnviado })]),
    criarElemento('p', { texto: TEXTOS.avisoFiccao })
  ]);
}

export function criarAvisoDeRecomeco(): HTMLElement {
  return criarElemento('div', { classe: 'abertura' }, [
    criarElemento('h2', { texto: TEXTOS.comecarDeNovo }),
    criarElemento('p', { texto: TEXTOS.avisoDeRecomeco })
  ]);
}

export function criarCatalogo(progresso: Progresso, abrirFicha: AbrirFicha): HTMLElement {
  const encontrados = casosDisponiveis.filter(({ id }) => progresso.estadoDaFicha(id) !== 'desconhecida');
  const temFicha = encontrados.length + progresso.contarConhecidos() > 0;
  return criarElemento('div', { classe: 'catalogo' }, [
    criarElemento('h2', { texto: TEXTOS.catalogo }),
    ...(temFicha ? [criarElemento('p', { classe: 'subtitulo', texto: TEXTOS_DOS_MORADORES.comoAbrir })] : []),
    ...criarSelosGanhos(progresso),
    criarColecaoDeCasos(encontrados, progresso, abrirFicha),
    criarListaDeMoradores(progresso, abrirFicha)
  ]);
}

function criarColecaoDeCasos(encontrados: readonly Caso[], progresso: Progresso, abrirFicha: AbrirFicha): HTMLElement {
  const completas = progresso.contarCompletas();
  return criarElemento('section', { classe: 'colecao' }, [
    criarCabecalhoDaColecao(TEXTOS.casos, contarFichas(completas, totalDeCasosPrevistos), completas / totalDeCasosPrevistos),
    criarElemento('ul', {}, encontrados.map(caso => criarItemDoCaso(caso, progresso, abrirFicha))),
    ...criarFaltantes(totalDeCasosPrevistos - encontrados.length, TEXTOS_DOS_MORADORES.comoDescobrirCaso)
  ]);
}

export function criarTelaDoSelo(zona: string, proximaZona: string): HTMLElement {
  return criarElemento('div', { classe: 'selo' }, [
    desenharSelo('zona'),
    criarElemento('h2', { texto: nomearSelo(zona) }),
    criarElemento('p', { texto: TEXTOS.seloGanho }),
    criarElemento('p', { classe: 'subtitulo', texto: proximaZona })
  ]);
}

function criarSelosGanhos(progresso: Progresso): HTMLElement[] {
  const ganhou = (casos: readonly string[]): boolean => casos.length > 0 && progresso.completouTodos(casos);
  const daCidade = ganhou(listarTodosOsCasos()) ? [criarLinhaDoSelo('final', TEXTOS.seloFinal)] : [];
  return [...daCidade, ...zonas.filter(({ id }) => ganhou(listarCasosDaZona(id))).map(({ nome }) => criarLinhaDoSelo('zona', nomearSelo(nome)))];
}

function criarLinhaDoSelo(tipo: TipoDeSelo, nome: string): HTMLElement {
  return criarElemento('p', { classe: 'selos' }, [desenharSelo(tipo), criarElemento('span', { texto: nome })]);
}
