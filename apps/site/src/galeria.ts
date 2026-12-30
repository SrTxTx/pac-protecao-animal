import { listarCuidados } from '../../game/src/conteudo/cuidados-de-saude';
import { criarElemento, obterElemento } from '../../game/src/interface/elementos';
import { ordenarParaODia, passaNoFiltro, SEM_FILTRO } from './acervo';
import type { AnimalParaAdocao, Filtro } from './acervo';
import { criarFoto } from './fotos';
import { pulsar } from './movimento';

const PRIMEIRAS_FOTOS = 4;

export function montarGaleria(): void {
  const itens = ordenarParaODia(new Date()).map((animal, posicao) => ({ animal, elemento: criarItem(animal, posicao < PRIMEIRAS_FOTOS ? 'eager' : 'lazy') }));
  const formulario = document.querySelector<HTMLFormElement>('#filtros');
  if (!formulario) throw new Error('O formulário #filtros não existe em index.html');
  const mostrar = (): void => {
    const filtro = lerFiltro(new FormData(formulario));
    itens.forEach(({ animal, elemento }) => { elemento.hidden = !passaNoFiltro(animal, filtro); });
    const quantos = itens.filter(({ elemento }) => !elemento.hidden).length;
    const contagem = obterElemento('contagem');
    if (contagem.textContent !== contarAnimais(quantos)) pulsar(contagem);
    contagem.textContent = contarAnimais(quantos);
    obterElemento('ninguem').hidden = quantos > 0;
  };
  obterElemento('galeria').append(...itens.map(({ elemento }) => elemento));
  formulario.addEventListener('change', mostrar);
  formulario.addEventListener('submit', evento => evento.preventDefault());
  formulario.addEventListener('reset', () => window.setTimeout(mostrar));
  mostrar();
}

export const contarAnimais = (quantos: number): string => (quantos === 1 ? '1 animal' : `${quantos} animais`);

export function lerFiltro(campos: FormData): Filtro {
  const ler = (nome: string): string => String(campos.get(nome) ?? '');
  return {
    especie: escolher(ler('especie'), ['Cão', 'Gato'], SEM_FILTRO.especie),
    porte: escolher(ler('porte'), ['pequeno', 'médio', 'grande'], SEM_FILTRO.porte),
    fase: escolher(ler('fase'), ['filhote', 'adulto', 'idoso'], SEM_FILTRO.fase),
    soCuidados: campos.has('cuidados')
  };
}

const escolher = <Valor extends string>(lido: string, aceitos: readonly Valor[], padrao: Valor): Valor => aceitos.find(aceito => aceito === lido) ?? padrao;

function criarItem(animal: AnimalParaAdocao, carregamento: 'lazy' | 'eager'): HTMLElement {
  const { nome, especie, sexo, idade, porte } = animal;
  const cuidados = listarCuidados(animal);
  const ligacao = criarElemento('a', {}, [
    criarElemento('span', { classe: 'foto' }, [criarFoto(animal, carregamento), criarElemento('span', { classe: 'especie', texto: especie })]),
    criarElemento('strong', { classe: 'nome', texto: nome }),
    criarElemento('span', { classe: 'resumo', texto: `${sexo}, ${idade}, porte ${porte}` }),
    ...(cuidados.length ? [criarElemento('em', { classe: 'alerta', texto: cuidados.map(({ rotulo }) => rotulo).join(', ') })] : [])
  ]);
  ligacao.href = `#animal/${animal.id}`;
  return criarElemento('li', {}, [ligacao]);
}
