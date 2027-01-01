import { criarElemento } from '../../../game/src/interface/elementos';
import { criarAcao, criarCampo, criarEstado, criarSegredo, criarTexto } from './componentes';
import { abrirDialogo, confirmar } from './dialogos';
import type { Acesso } from './equipe';
import type { AoSalvar } from './formulario';

const ENDERECO_DAS_CHAVES = 'https://github.com/settings/personal-access-tokens';
const PASSOS_PARA_TROCAR_A_CHAVE = [
  'No GitHub, abra a chave deste projeto e escolha "Regenerate token". A antiga para de valer na hora.',
  'Saia daqui e entre de novo com a chave nova.',
  'Remova e crie de novo o login de quem continua na equipe, porque todos guardam a chave antiga.'
];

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

export const confirmarRemocaoDeAcesso = (login: string): Promise<boolean> => confirmar({
  pergunta: `Remover o acesso de ${login}?`,
  corpo: criarElemento('div', { classe: 'grade' }, [
    criarElemento('p', { classe: 'largo', texto: `${login} sai da lista e a senha deixa de funcionar nesta tela. Dá para criar de novo depois.` }),
    criarAvisoDaChave()
  ]),
  verbo: 'Remover'
});

function criarAvisoDaChave(): HTMLElement {
  const abrirChaves = Object.assign(criarElemento('a', { texto: 'Abrir as chaves no GitHub' }), { href: ENDERECO_DAS_CHAVES, target: '_blank', rel: 'noopener' });
  return criarElemento('div', { classe: 'aviso-da-chave largo' }, [
    criarElemento('strong', { texto: 'Remover não troca a chave do GitHub' }),
    criarElemento('p', { texto: 'Quem já teve acesso ainda pode ter como usar a chave e mudar o site. Se a pessoa saiu da equipe, troque a chave:' }),
    criarElemento('ol', {}, PASSOS_PARA_TROCAR_A_CHAVE.map(texto => criarElemento('li', { texto }))),
    abrirChaves
  ]);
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
  const { fechar } = abrirDialogo('Criar um acesso', formulario, [cancelar, salvar], { estreito: true });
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
