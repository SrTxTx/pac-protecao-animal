import { codigoDoCuidado } from '../../../game/src/conteudo/esquemas';
import { listarCuidados } from '../../../game/src/conteudo/cuidados-de-saude';
import { criarElemento } from '../../../game/src/interface/elementos';
import { criarAcao, criarCaixas, criarCampo, criarSelecao, criarTexto } from './componentes';
import { abrirDialogo } from './dialogos';
import type { Ficha } from './esquema';

export type AoSalvar = (campos: FormData, concluir: (deuCerto: boolean) => void) => void;

export interface OpcoesDoFormulario {
  readonly titulo: string;
  readonly verbo: string;
  readonly valores?: Ficha;
  readonly fotoAtual?: string;
}

export function abrirFormulario({ titulo, verbo, valores, fotoAtual }: OpcoesDoFormulario, aoSalvar: AoSalvar): void {
  const formulario = criarElemento('form', { classe: 'grade' }, [
    criarCampo('Nome', criarTexto('nome', 'Como ele se chama'), true),
    criarCampo('Espécie', criarSelecao('especie', ['Cão', 'Gato'])),
    criarCampo('Sexo', criarSelecao('sexo', ['fêmea', 'macho'])),
    criarCampo('Idade', criarTexto('idade', '2 meses ou 3 anos')),
    criarCampo('Peso em quilos', criarTexto('peso', '4,5')),
    criarCampo('Porte', criarSelecao('porte', ['pequeno', 'médio', 'grande'])),
    criarCampo('Jeito do animal', criarTexto('temperamento', 'Dócil e brincalhão')),
    criarCaixas('Cuidados de saúde', 'cuidados', codigoDoCuidado.options.map(codigo => ({ valor: codigo, rotulo: listarCuidados({ cuidados: [codigo] })[0]?.rotulo ?? codigo }))),
    criarEscolhaDeFoto(fotoAtual)
  ]);
  if (valores) preencher(formulario, valores);
  const salvar = criarAcao(verbo, { tipo: 'submit' });
  const cancelar = criarAcao('Cancelar', { variante: 'contorno' });
  const { fechar } = abrirDialogo(titulo, formulario, [cancelar, salvar]);
  cancelar.addEventListener('click', fechar);
  salvar.addEventListener('click', () => formulario.requestSubmit());
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    salvar.disabled = true;
    salvar.textContent = 'Enviando…';
    aoSalvar(new FormData(formulario), deuCerto => { if (deuCerto) return fechar(); salvar.disabled = false; salvar.textContent = verbo; });
  });
}

function preencher(formulario: HTMLFormElement, { nome, especie, sexo, idade, peso, porte, temperamento, cuidados }: Ficha): void {
  const campos = { nome, especie, sexo, idade, peso: peso.toLocaleString('pt-BR'), porte, temperamento };
  Object.entries(campos).forEach(([campo, valor]) => { const controle = formulario.elements.namedItem(campo); if (controle instanceof HTMLInputElement || controle instanceof HTMLSelectElement) controle.value = valor; });
  formulario.querySelectorAll<HTMLInputElement>('input[name="cuidados"]').forEach(caixa => { caixa.checked = cuidados.some(codigo => codigo === caixa.value); });
}

function criarEscolhaDeFoto(fotoAtual?: string): HTMLElement {
  const entrada = Object.assign(criarElemento('input'), { type: 'file', name: 'foto', accept: 'image/*', required: !fotoAtual });
  const previa = Object.assign(criarElemento('img'), { alt: '', src: fotoAtual ?? '' });
  const nomeDoArquivo = criarElemento('span', { classe: 'nome-do-arquivo', texto: fotoAtual ? 'Foto atual. Escolha outra para trocar.' : 'Nenhuma foto escolhida' });
  const escolher = criarElemento('span', { classe: 'botao contorno pequeno', texto: fotoAtual ? 'Trocar foto' : 'Escolher foto' });
  entrada.addEventListener('change', () => {
    const arquivo = entrada.files?.[0];
    nomeDoArquivo.textContent = arquivo ? arquivo.name : 'Nenhuma foto escolhida';
    previa.src = arquivo ? URL.createObjectURL(arquivo) : (fotoAtual ?? '');
  });
  const rotulo = criarElemento('label', { classe: 'foto-escolhida' }, [previa, entrada, escolher, nomeDoArquivo]);
  return criarElemento('div', { classe: 'campo largo' }, [criarElemento('span', { texto: 'Foto' }), rotulo]);
}
