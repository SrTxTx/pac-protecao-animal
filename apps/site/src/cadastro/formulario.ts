import { codigoDoCuidado } from '../../../game/src/conteudo/esquemas';
import { listarCuidados } from '../../../game/src/conteudo/cuidados-de-saude';
import { criarElemento } from '../../../game/src/interface/elementos';
import { criarAcao, criarCaixas, criarCampo, criarSelecao, criarTexto } from './componentes';
import { abrirDialogo } from './dialogos';

export type AoCadastrar = (campos: FormData, concluir: (deuCerto: boolean) => void) => void;

export function abrirFormularioDeNovo(aoCadastrar: AoCadastrar): void {
  const formulario = criarElemento('form', { classe: 'grade' }, [
    criarCampo('Nome', criarTexto('nome', 'Como ele se chama'), true),
    criarCampo('Espécie', criarSelecao('especie', ['Cão', 'Gato'])),
    criarCampo('Sexo', criarSelecao('sexo', ['fêmea', 'macho'])),
    criarCampo('Idade', criarTexto('idade', '2 meses ou 3 anos')),
    criarCampo('Peso em quilos', criarTexto('peso', '4,5')),
    criarCampo('Porte', criarSelecao('porte', ['pequeno', 'médio', 'grande'])),
    criarCampo('Jeito do animal', criarTexto('temperamento', 'Dócil e brincalhão')),
    criarCaixas('Cuidados de saúde', 'cuidados', codigoDoCuidado.options.map(codigo => ({ valor: codigo, rotulo: listarCuidados({ cuidados: [codigo] })[0]?.rotulo ?? codigo }))),
    criarEscolhaDeFoto()
  ]);
  const salvar = criarAcao('Cadastrar no site', { tipo: 'submit' });
  const cancelar = criarAcao('Cancelar', { variante: 'contorno' });
  const { fechar } = abrirDialogo('Cadastrar um animal', formulario, [cancelar, salvar]);
  cancelar.addEventListener('click', fechar);
  salvar.addEventListener('click', () => formulario.requestSubmit());
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    salvar.disabled = true;
    salvar.textContent = 'Enviando…';
    aoCadastrar(new FormData(formulario), deuCerto => { if (deuCerto) return fechar(); salvar.disabled = false; salvar.textContent = 'Cadastrar no site'; });
  });
}

function criarEscolhaDeFoto(): HTMLElement {
  const entrada = Object.assign(criarElemento('input'), { type: 'file', name: 'foto', accept: 'image/*', required: true });
  const previa = Object.assign(criarElemento('img'), { alt: '' });
  const nomeDoArquivo = criarElemento('span', { classe: 'nome-do-arquivo', texto: 'Nenhuma foto escolhida' });
  const escolher = criarElemento('span', { classe: 'botao contorno pequeno', texto: 'Escolher foto' });
  entrada.addEventListener('change', () => {
    const arquivo = entrada.files?.[0];
    nomeDoArquivo.textContent = arquivo ? arquivo.name : 'Nenhuma foto escolhida';
    previa.src = arquivo ? URL.createObjectURL(arquivo) : '';
  });
  const rotulo = criarElemento('label', { classe: 'foto-escolhida' }, [previa, entrada, escolher, nomeDoArquivo]);
  return criarElemento('div', { classe: 'campo largo' }, [criarElemento('span', { texto: 'Foto' }), rotulo]);
}
