import { criarElemento } from '../../../game/src/interface/elementos';
import type { Retirada } from './esquema';
import { criarAcao, criarBusca, criarChips, criarEstado, criarSelecao, criarSelo } from './componentes';

export interface AnimalListado {
  readonly id: string;
  readonly nome: string;
  readonly especie: string;
  readonly sexo: string;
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
  readonly animais: readonly AnimalListado[];
  readonly acoes: AcoesDaTabela;
  readonly ferramentas?: readonly HTMLElement[];
}

type Aba = 'site' | 'adotados' | 'retirados' | 'todos';

interface DefinicaoDaAba {
  readonly chave: Aba;
  readonly rotulo: string;
  readonly vazio: string;
  readonly inclui: (animal: AnimalListado) => boolean;
}

const ABAS: readonly DefinicaoDaAba[] = [
  { chave: 'site', rotulo: 'No site', vazio: 'Nenhum animal no site', inclui: ({ retirada }) => !retirada },
  { chave: 'adotados', rotulo: 'Adotados', vazio: 'Nenhuma adoção registrada ainda', inclui: ({ retirada }) => retirada?.motivo === 'adotado' },
  { chave: 'retirados', rotulo: 'Retirados', vazio: 'Nenhum animal retirado por outro motivo', inclui: ({ retirada }) => retirada?.motivo === 'outro' },
  { chave: 'todos', rotulo: 'Todos', vazio: 'Nenhum animal cadastrado', inclui: () => true }
];

const ESPECIES = ['Todas as espécies', 'Cão', 'Gato'] as const;
const COLUNAS = ['', 'Animal', 'Cuidados', 'Situação', 'Ações'] as const;

export function criarTabela({ animais, acoes, ferramentas = [] }: OpcoesDaTabela): HTMLElement {
  const corpo = criarElemento('div', { classe: 'rolagem' });
  const filtro = { aba: ABAS[0] as DefinicaoDaAba, especie: ESPECIES[0] as string, termo: '' };
  const abas = ABAS.map(aba => criarAba(aba, animais.filter(aba.inclui).length, () => { filtro.aba = aba; mostrar(); }));
  const mostrar = (): void => {
    abas.forEach((botao, indice) => botao.setAttribute('aria-selected', String(ABAS[indice] === filtro.aba)));
    const visiveis = animais.filter(filtro.aba.inclui).filter(({ especie }) => filtro.especie === ESPECIES[0] || especie === filtro.especie).filter(({ nome }) => normalizar(nome).includes(normalizar(filtro.termo)));
    const filtrando = filtro.termo || filtro.especie !== ESPECIES[0];
    corpo.replaceChildren(visiveis.length ? criarGrade(visiveis, acoes) : criarEstado(filtrando ? 'Nenhum animal com esse filtro' : filtro.aba.vazio, filtrando ? 'Tente outro nome ou outra espécie.' : ''));
  };
  const especie = criarSelecao('especie', ESPECIES);
  especie.required = false;
  especie.addEventListener('change', () => { filtro.especie = especie.value; mostrar(); });
  mostrar();
  const cabecalho = criarElemento('header', {}, [criarElemento('h2', { texto: 'Animais' }), ...ferramentas]);
  const filtros = criarElemento('div', { classe: 'filtros' }, [comPapel(criarElemento('div', { classe: 'abas' }, abas), 'tablist'), especie, criarBusca(termo => { filtro.termo = termo; mostrar(); })]);
  return criarElemento('section', { classe: 'cartao' }, [cabecalho, filtros, corpo]);
}

function criarAba({ rotulo }: DefinicaoDaAba, quantos: number, aoEscolher: () => void): HTMLButtonElement {
  const botao = Object.assign(comPapel(criarElemento('button', { classe: 'aba' }, [criarElemento('span', { texto: rotulo }), criarElemento('small', { texto: String(quantos) })]), 'tab'), { type: 'button' });
  botao.addEventListener('click', aoEscolher);
  return botao;
}

function comPapel<Elemento extends HTMLElement>(elemento: Elemento, papel: string): Elemento {
  elemento.setAttribute('role', papel);
  return elemento;
}

const normalizar = (texto: string): string => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function criarGrade(animais: readonly AnimalListado[], acoes: AcoesDaTabela): HTMLElement {
  const cabecalhos = COLUNAS.map(nome => Object.assign(criarElemento('th', { classe: nome === 'Cuidados' ? 'coluna-cuidados' : '', texto: nome }), { scope: 'col' }));
  return criarElemento('table', {}, [criarElemento('thead', {}, [criarElemento('tr', {}, cabecalhos)]), criarElemento('tbody', {}, animais.map(animal => criarLinha(animal, acoes)))]);
}

function criarLinha(animal: AnimalListado, acoes: AcoesDaTabela): HTMLElement {
  const foto = Object.assign(criarElemento('img'), { src: animal.foto, alt: '', loading: 'lazy' });
  const descricao = [animal.especie, animal.sexo, animal.idade, ...(animal.daEquipe ? ['cadastrado pela equipe'] : [])].join(' · ');
  return criarElemento('tr', {}, [
    criarElemento('td', { classe: 'foto' }, [foto]),
    criarElemento('td', { classe: 'animal' }, [criarElemento('strong', { texto: animal.nome }), criarElemento('span', { texto: descricao })]),
    criarElemento('td', { classe: 'coluna-cuidados' }, [animal.cuidados.length ? criarChips(animal.cuidados) : criarElemento('span', { classe: 'vazio', texto: '—' })]),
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
