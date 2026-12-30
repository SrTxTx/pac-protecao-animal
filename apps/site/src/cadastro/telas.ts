import { codigoDoCuidado } from '../../../game/src/conteudo/esquemas';
import { listarCuidados } from '../../../game/src/conteudo/cuidados-de-saude';
import { criarBotao, criarElemento } from '../../../game/src/interface/elementos';
import type { Retirada } from './esquema';

export interface AnimalListado {
  readonly id: string;
  readonly nome: string;
  readonly especie: string;
  readonly idade: string;
  readonly foto: string;
  readonly retirada?: Retirada;
  readonly daEquipe: boolean;
}

export interface AcoesDaLista {
  readonly retirar: (id: string) => void;
  readonly devolver: (id: string) => void;
}

const ENDERECO_DOS_TOKENS = 'https://github.com/settings/personal-access-tokens/new';

export function criarEntrada(aoEntrar: (token: string) => void): HTMLElement {
  const campo = Object.assign(criarElemento('input'), { type: 'password', name: 'token', required: true, autocomplete: 'off', placeholder: 'github_pat_…' });
  const formulario = criarElemento('form', { classe: 'entrada' }, [
    criarElemento('label', { texto: 'Chave de acesso do GitHub' }, [campo]),
    criarElemento('p', { classe: 'nota' }, [
      criarElemento('span', { texto: 'Crie uma chave em ' }),
      Object.assign(criarElemento('a', { texto: 'github.com/settings/personal-access-tokens' }), { href: ENDERECO_DOS_TOKENS, target: '_blank', rel: 'noopener' }),
      criarElemento('span', { texto: ' só para este repositório, com permissão "Contents" de leitura e escrita. A chave fica só nesta aba e some ao fechar.' })
    ]),
    Object.assign(criarElemento('button', { classe: 'botao', texto: 'Entrar' }), { type: 'submit' })
  ]);
  formulario.addEventListener('submit', evento => { evento.preventDefault(); aoEntrar(campo.value.trim()); });
  return formulario;
}

export function criarLista(titulo: string, animais: readonly AnimalListado[], acoes: AcoesDaLista): HTMLElement {
  const itens = animais.map(animal => criarLinha(animal, acoes));
  return criarElemento('section', { classe: 'grupo' }, [
    criarElemento('h2', { texto: `${titulo} (${animais.length})` }),
    itens.length ? criarElemento('ul', { classe: 'lista' }, itens) : criarElemento('p', { classe: 'nota', texto: 'Ninguém aqui.' })
  ]);
}

function criarLinha(animal: AnimalListado, { retirar, devolver }: AcoesDaLista): HTMLElement {
  const foto = Object.assign(criarElemento('img'), { src: animal.foto, alt: '', loading: 'lazy' });
  const situacao = animal.retirada ? `Retirado em ${animal.retirada.em}` : `${animal.especie}, ${animal.idade}${animal.daEquipe ? ' · cadastrado pela equipe' : ''}`;
  const botao = animal.retirada ? criarBotao('Devolver ao site', () => devolver(animal.id)) : criarBotao('Retirar do site', () => retirar(animal.id));
  botao.className = animal.retirada ? 'botao claro' : 'botao urgente';
  return criarElemento('li', {}, [foto, criarElemento('div', {}, [criarElemento('strong', { texto: animal.nome }), criarElemento('span', { texto: situacao })]), botao]);
}

export function criarFormularioDeNovo(aoEnviar: (campos: FormData, formulario: HTMLFormElement) => void): HTMLFormElement {
  const formulario = criarElemento('form', { classe: 'novo' }, [
    criarElemento('h2', { texto: 'Cadastrar um animal' }),
    criarCampo('Nome', criarTexto('nome', 'Como ele se chama')),
    criarEscolha('Espécie', 'especie', ['Cão', 'Gato']),
    criarEscolha('Sexo', 'sexo', ['fêmea', 'macho']),
    criarCampo('Idade', criarTexto('idade', '2 meses ou 3 anos')),
    criarCampo('Peso em quilos', criarTexto('peso', '4,5')),
    criarCampo('Porte', criarSelecao('porte', ['pequeno', 'médio', 'grande'])),
    criarCampo('Jeito do animal', criarTexto('temperamento', 'Dócil e brincalhão')),
    criarCuidados(),
    criarCampo('Foto', Object.assign(criarElemento('input'), { type: 'file', name: 'foto', accept: 'image/*', required: true })),
    Object.assign(criarElemento('button', { classe: 'botao', texto: 'Cadastrar no site' }), { type: 'submit' })
  ]);
  formulario.addEventListener('submit', evento => { evento.preventDefault(); aoEnviar(new FormData(formulario), formulario); });
  return formulario;
}

const criarCampo = (rotulo: string, campo: HTMLElement): HTMLElement => criarElemento('label', {}, [criarElemento('span', { texto: rotulo }), campo]);

const criarTexto = (nome: string, exemplo: string): HTMLInputElement => Object.assign(criarElemento('input'), { type: 'text', name: nome, placeholder: exemplo, required: true });

function criarSelecao(nome: string, opcoes: readonly string[]): HTMLSelectElement {
  const selecao = Object.assign(criarElemento('select'), { name: nome, required: true });
  selecao.append(...opcoes.map(opcao => Object.assign(criarElemento('option', { texto: opcao }), { value: opcao })));
  return selecao;
}

function criarEscolha(rotulo: string, nome: string, opcoes: readonly string[]): HTMLElement {
  const botoes = opcoes.map((opcao, posicao) => criarElemento('label', { classe: 'opcao' }, [
    Object.assign(criarElemento('input'), { type: 'radio', name: nome, value: opcao, required: true, checked: posicao === 0 }), criarElemento('span', { texto: opcao })
  ]));
  return criarElemento('fieldset', {}, [criarElemento('legend', { texto: rotulo }), ...botoes]);
}

function criarCuidados(): HTMLElement {
  const caixas = codigoDoCuidado.options.map(codigo => criarElemento('label', { classe: 'opcao' }, [
    Object.assign(criarElemento('input'), { type: 'checkbox', name: 'cuidados', value: codigo }), criarElemento('span', { texto: listarCuidados({ cuidados: [codigo] })[0]?.rotulo ?? codigo })
  ]));
  return criarElemento('fieldset', {}, [criarElemento('legend', { texto: 'Cuidados de saúde' }), ...caixas]);
}
