import { criarElemento } from '../../../game/src/interface/elementos';
import { criarAcao, criarCampo, criarEstado, criarSegredo, criarTexto } from './componentes';
import { abrirDialogo } from './dialogos';
import type { Acesso } from './equipe';
import type { AoSalvar } from './formulario';

export interface OpcoesDosAcessos {
  readonly acessos: readonly Acesso[];
  readonly aoCriar: () => void;
  readonly aoRemover: (acesso: Acesso) => void;
}

export function criarCartaoDeAcessos({ acessos, aoCriar, aoRemover }: OpcoesDosAcessos): HTMLElement {
  const criar = criarAcao('Criar acesso', { variante: 'contorno', pequeno: true }, aoCriar);
  const cabecalho = criarElemento('header', {}, [criarElemento('h2', { texto: `Acessos da equipe (${acessos.length})` }), criar]);
  const corpo = acessos.length
    ? criarElemento('div', { classe: 'rolagem' }, [criarListaDeAcessos(acessos, aoRemover)])
    : criarEstado('Nenhum login criado ainda', 'Crie um login e senha para cada pessoa da equipe. Assim ninguém precisa da chave do GitHub.');
  return criarElemento('section', { classe: 'cartao' }, [cabecalho, corpo]);
}

function criarListaDeAcessos(acessos: readonly Acesso[], aoRemover: (acesso: Acesso) => void): HTMLElement {
  const cabecalho = criarElemento('thead', {}, [criarElemento('tr', {}, ['Login', 'Criado em', 'Ações'].map(texto => criarElemento('th', { texto })))]);
  const linhas = acessos.map(acesso => criarElemento('tr', {}, [
    criarElemento('td', { classe: 'animal' }, [criarElemento('strong', { texto: acesso.login })]),
    criarElemento('td', { texto: acesso.criadoEm }),
    criarElemento('td', { classe: 'acoes' }, [criarAcao('Remover', { variante: 'contorno', pequeno: true, perigo: true }, () => aoRemover(acesso))])
  ]));
  return criarElemento('table', {}, [cabecalho, criarElemento('tbody', {}, linhas)]);
}

export function abrirFormularioDeAcesso(aoSalvar: AoSalvar): void {
  const login = Object.assign(criarTexto('login', 'nome.sobrenome'), { autocomplete: 'off', autocapitalize: 'none' });
  const senha = Object.assign(criarSegredo('senha', 'Senha'), { autocomplete: 'new-password', minLength: 12 });
  const confirmacao = Object.assign(criarSegredo('confirmacao', 'Repita a senha'), { autocomplete: 'new-password', minLength: 12 });
  const formulario = criarElemento('form', { classe: 'grade' }, [
    criarCampo('Login', login, true),
    criarCampo('Senha', senha, true),
    criarCampo('Repita a senha', confirmacao, true),
    criarElemento('p', { classe: 'ajuda largo', texto: 'Pelo menos 12 caracteres. A senha protege a chave do GitHub, então prefira uma frase que só a pessoa saiba.' })
  ]);
  const salvar = criarAcao('Criar acesso', { tipo: 'submit' });
  const cancelar = criarAcao('Cancelar', { variante: 'contorno' });
  const { fechar } = abrirDialogo('Criar um acesso', formulario, [cancelar, salvar], true);
  cancelar.addEventListener('click', fechar);
  salvar.addEventListener('click', () => formulario.requestSubmit());
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    salvar.disabled = true;
    salvar.textContent = 'Criando…';
    aoSalvar(new FormData(formulario), deuCerto => { if (deuCerto) return fechar(); salvar.disabled = false; salvar.textContent = 'Criar acesso'; });
  });
  login.focus();
}
