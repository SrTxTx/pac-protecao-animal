import { codigoDoCuidado } from '../../../game/src/conteudo/esquemas';
import { listarCuidados } from '../../../game/src/conteudo/cuidados-de-saude';
import { criarElemento } from '../../../game/src/interface/elementos';
import type { EnvioDoFormulario } from './alteracoes';
import { criarAcao, criarCaixas, criarCampo, criarSelecao, criarTexto, criarTextoLongo } from './componentes';
import { abrirDialogo, confirmar } from './dialogos';
import { criarEscolhaDeFotos } from './escolha-de-fotos';
import type { EscolhaDeFotos, FotoGuardada } from './escolha-de-fotos';
import { LIMITE_DA_DESCRICAO } from './esquema';
import type { Ficha } from './esquema';

export type AoSalvar = (campos: FormData, concluir: (deuCerto: boolean) => void) => void;

export type AoSalvarAnimal = (envio: EnvioDoFormulario, concluir: (deuCerto: boolean) => void) => void;

export interface OpcoesDoFormulario {
  readonly titulo: string;
  readonly verbo: string;
  readonly valores?: Ficha;
  readonly fotos?: readonly FotoGuardada[];
}

export function abrirFormulario({ titulo, verbo, valores, fotos = [] }: OpcoesDoFormulario, aoSalvar: AoSalvarAnimal): void {
  const escolhaDeFotos = criarEscolhaDeFotos(fotos);
  const formulario = criarElemento('form', { classe: 'grade' }, [escolhaDeFotos.elemento, ...criarCamposDaFicha()]);
  if (valores) preencher(formulario, valores);
  const mudou = vigiarMudancas(formulario, escolhaDeFotos);
  const salvar = criarAcao(verbo, { tipo: 'submit' });
  const cancelar = criarAcao('Cancelar', { variante: 'contorno' });
  const { fechar, tentarFechar } = abrirDialogo(titulo, formulario, [cancelar, salvar], { podeFechar: () => !mudou() || confirmarSaida() });
  cancelar.addEventListener('click', () => void tentarFechar());
  salvar.addEventListener('click', () => formulario.requestSubmit());
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    salvar.disabled = true;
    salvar.textContent = 'Enviando…';
    aoSalvar({ campos: new FormData(formulario), fotos: escolhaDeFotos.listar() }, deuCerto => { if (deuCerto) return fechar(); salvar.disabled = false; salvar.textContent = verbo; });
  });
}

function criarCamposDaFicha(): readonly HTMLElement[] {
  return [
    criarCampo('Nome', criarTexto('nome', 'Como ele se chama'), true),
    criarCampo('Espécie', criarSelecao('especie', ['Cão', 'Gato'])),
    criarCampo('Sexo', criarSelecao('sexo', ['fêmea', 'macho'])),
    criarCampo('Idade', criarTexto('idade', '2 meses ou 3 anos')),
    criarCampo('Peso em quilos', criarTexto('peso', '4,5')),
    criarCampo('Porte', criarSelecao('porte', ['pequeno', 'médio', 'grande'])),
    criarCampo('Jeito do animal', criarTexto('temperamento', 'Dócil e brincalhão')),
    criarCaixas('Cuidados de saúde', 'cuidados', codigoDoCuidado.options.map(codigo => ({ valor: codigo, rotulo: listarCuidados({ cuidados: [codigo] })[0]?.rotulo ?? codigo }))),
    criarCampo('Descrição (opcional)', criarTextoLongo('descricao', 'Conte a história dele, do que gosta e como se dá com crianças e outros animais', LIMITE_DA_DESCRICAO), true)
  ];
}

function vigiarMudancas(formulario: HTMLFormElement, { listar }: EscolhaDeFotos): () => boolean {
  const lerCampos = (): string => JSON.stringify([...new FormData(formulario)]);
  const camposDeInicio = lerCampos();
  const fotosDeInicio = listar();
  return () => lerCampos() !== camposDeInicio || listar().length !== fotosDeInicio.length || listar().some((foto, posicao) => foto !== fotosDeInicio[posicao]);
}

const confirmarSaida = (): Promise<boolean> => confirmar({
  pergunta: 'Sair sem salvar?',
  corpo: criarElemento('p', { texto: 'O que você mudou nesta ficha vai se perder.' }),
  verbo: 'Sair sem salvar',
  recuo: 'Continuar editando'
});

function preencher(formulario: HTMLFormElement, { nome, especie, sexo, idade, peso, porte, temperamento, cuidados, descricao }: Ficha): void {
  const campos = { nome, especie, sexo, idade, peso: peso.toLocaleString('pt-BR'), porte, temperamento, descricao };
  Object.entries(campos).forEach(([campo, valor]) => { const controle = formulario.elements.namedItem(campo); if (controle instanceof HTMLInputElement || controle instanceof HTMLSelectElement || controle instanceof HTMLTextAreaElement) controle.value = valor; });
  formulario.querySelectorAll<HTMLInputElement>('input[name="cuidados"]').forEach(caixa => { caixa.checked = cuidados.some(codigo => codigo === caixa.value); });
}
