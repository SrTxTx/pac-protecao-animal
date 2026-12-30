import { criarElemento } from '../../../game/src/interface/elementos';
import type { Retirada } from './esquema';
import { criarAcao, criarBusca, criarChips, criarEstado, criarSelo } from './componentes';

export interface AnimalListado {
  readonly id: string;
  readonly nome: string;
  readonly especie: string;
  readonly idade: string;
  readonly foto: string;
  readonly cuidados: readonly string[];
  readonly retirada?: Retirada;
  readonly daEquipe: boolean;
}

export interface AcoesDaTabela {
  readonly editar: (animal: AnimalListado) => void;
  readonly retirar: (animal: AnimalListado) => void;
  readonly devolver: (animal: AnimalListado) => void;
}

export interface OpcoesDaTabela {
  readonly titulo: string;
  readonly animais: readonly AnimalListado[];
  readonly acoes: AcoesDaTabela;
  readonly ferramentas?: readonly HTMLElement[];
  readonly vazio: string;
}

const COLUNAS = ['', 'Animal', 'Cuidados', 'Situação', 'Ações'] as const;

export function criarTabela({ titulo, animais, acoes, ferramentas = [], vazio }: OpcoesDaTabela): HTMLElement {
  const corpo = criarElemento('tbody');
  const rolagem = criarElemento('div', { classe: 'rolagem' });
  const mostrar = (termo: string): void => {
    const visiveis = animais.filter(({ nome }) => normalizar(nome).includes(normalizar(termo)));
    corpo.replaceChildren(...visiveis.map(animal => criarLinha(animal, acoes)));
    rolagem.replaceChildren(visiveis.length ? criarGrade(corpo) : criarEstado(termo ? 'Ninguém com esse nome' : vazio, termo ? 'Tente outra parte do nome.' : ''));
  };
  mostrar('');
  const cabecalho = criarCabecalhoDoCartao(`${titulo} (${animais.length})`, animais.length ? [criarBusca(mostrar), ...ferramentas] : ferramentas);
  return criarElemento('section', { classe: 'cartao' }, [cabecalho, rolagem]);
}

const criarCabecalhoDoCartao = (titulo: string, ferramentas: readonly HTMLElement[]): HTMLElement => criarElemento('header', {}, [criarElemento('h2', { texto: titulo }), ...ferramentas]);

const normalizar = (texto: string): string => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function criarGrade(corpo: HTMLElement): HTMLElement {
  const cabecalhos = COLUNAS.map(nome => Object.assign(criarElemento('th', { classe: nome === 'Cuidados' ? 'coluna-cuidados' : '', texto: nome }), { scope: 'col' }));
  return criarElemento('table', {}, [criarElemento('thead', {}, [criarElemento('tr', {}, cabecalhos)]), corpo]);
}

function criarLinha(animal: AnimalListado, acoes: AcoesDaTabela): HTMLElement {
  const foto = Object.assign(criarElemento('img'), { src: animal.foto, alt: '', loading: 'lazy' });
  const descricao = `${animal.especie} · ${animal.idade}${animal.daEquipe ? ' · cadastrado pela equipe' : ''}`;
  return criarElemento('tr', {}, [
    criarElemento('td', { classe: 'foto' }, [foto]),
    criarElemento('td', { classe: 'animal' }, [criarElemento('strong', { texto: animal.nome }), criarElemento('span', { texto: descricao })]),
    criarElemento('td', { classe: 'coluna-cuidados' }, [animal.cuidados.length ? criarChips(animal.cuidados) : criarElemento('span', { classe: 'chip', texto: 'Nenhum' })]),
    criarElemento('td', {}, [criarSituacao(animal)]),
    criarElemento('td', { classe: 'acoes' }, criarAcoes(animal, acoes))
  ]);
}

function criarAcoes(animal: AnimalListado, { editar, retirar, devolver }: AcoesDaTabela): readonly HTMLElement[] {
  if (animal.retirada) return [criarAcao('Devolver ao site', { variante: 'contorno', pequeno: true }, () => devolver(animal))];
  return [
    criarAcao('Editar', { variante: 'contorno', pequeno: true }, () => editar(animal)),
    criarAcao('Retirar', { variante: 'contorno', pequeno: true, perigo: true }, () => retirar(animal))
  ];
}

function criarSituacao({ retirada, daEquipe }: AnimalListado): HTMLElement {
  if (retirada?.motivo === 'adotado') return criarSelo(`Adotado em ${retirada.em}`, 'sucesso');
  if (retirada) return criarSelo(`Retirado em ${retirada.em}`);
  return daEquipe ? criarSelo('No site · equipe', 'destaque') : criarSelo('No site', 'sucesso');
}
