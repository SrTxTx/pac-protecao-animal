import { buscarAnimal, buscarMorador, buscarZona } from '../conteudo/biblioteca';
import type { Animal, Caso } from '../conteudo/esquemas';
import { buscarSituacaoReal } from '../conteudo/vida-real';
import type { Progresso } from '../dominio/progresso';
import { TEXTOS } from '../textos';
import { apresentarAnimalDeVerdade, descreverMorador, ensinarGuardaResponsavel, TEXTOS_DOS_MORADORES } from '../textos-dos-moradores';
import { criarCuidados } from './cuidados-do-morador';
import { criarElemento } from './elementos';
import { criarImagensDoMorador } from './imagens-do-morador';
import { criarItemDoCatalogo } from './item-do-catalogo';
import type { AbrirFicha } from './item-do-catalogo';

export function criarFicha(caso: Caso): HTMLElement {
  const animal = buscarAnimal(caso.animalId);
  return montarFicha(caso, animal, listarAprendizados(animal));
}

export function criarItemDoCaso(caso: Caso, progresso: Progresso, abrirFicha: AbrirFicha): HTMLElement {
  const completa = progresso.estadoDaFicha(caso.id) === 'completa';
  const item = {
    animal: buscarAnimal(caso.animalId),
    situacao: completa ? TEXTOS.fichaCompleta : TEXTOS.fichaDescoberta,
    ...(completa ? { realce: 'completa' as const } : {}),
    criarFicha: () => (completa ? criarFichaConcluida(caso) : criarFichaEmAberto(caso))
  };
  return criarItemDoCatalogo(item, abrirFicha);
}

function criarFichaConcluida(caso: Caso): HTMLElement {
  const animal = buscarAnimal(caso.animalId);
  const ficha = montarFicha(caso, animal, [...criarCampo(TEXTOS_DOS_MORADORES.noticiaDaSede, animal.acolhimento), ...listarAprendizados(animal)]);
  ficha.append(criarElemento('p', { classe: 'guarda-responsavel', texto: ensinarGuardaResponsavel(buscarMorador(animal.moradorId)) }));
  return ficha;
}

function criarFichaEmAberto(caso: Caso): HTMLElement {
  const pedido = criarCampo(`${TEXTOS_DOS_MORADORES.pedidoDeAjuda} · ${buscarZona(caso.zonaId).nome}`, caso.convite);
  const ficha = montarFicha(caso, buscarAnimal(caso.animalId), pedido);
  ficha.append(criarElemento('p', { classe: 'proximo-passo', texto: TEXTOS_DOS_MORADORES.comoCompletar }));
  return ficha;
}

function montarFicha({ id, titulo }: Caso, animal: Animal, campos: readonly HTMLElement[]): HTMLElement {
  return criarElemento('div', { classe: 'ficha' }, [
    criarElemento('h2', { texto: animal.nome }),
    criarElemento('p', { classe: 'subtitulo', texto: `${id}: ${titulo}` }),
    ...apresentarAnimalReal(animal),
    criarElemento('dl', {}, campos)
  ]);
}

function apresentarAnimalReal(animal: Animal): HTMLElement[] {
  const morador = buscarMorador(animal.moradorId);
  return [
    criarImagensDoMorador(morador, { animal, legenda: TEXTOS_DOS_MORADORES.noJogo }),
    criarElemento('p', { classe: 'animal-de-verdade', texto: apresentarAnimalDeVerdade(morador, buscarSituacaoReal(morador.id)) }),
    criarElemento('p', { classe: 'subtitulo', texto: descreverMorador(morador) }),
    ...criarCuidados(morador)
  ];
}

function listarAprendizados(animal: Animal): HTMLElement[] {
  return [
    ...criarCampo('Sinais', animal.sinais.join(' · ')),
    ...criarCampo('Decisão segura', animal.decisaoSegura),
    ...criarCampo('O que aconteceu no jogo', animal.historia),
    ...criarCampo('O que isso evitou', animal.evitou),
    ...criarCampo('Fonte', animal.fonteCaso)
  ];
}

function criarCampo(termo: string, descricao: string): HTMLElement[] {
  return [criarElemento('dt', { texto: termo }), criarElemento('dd', { texto: descricao })];
}
