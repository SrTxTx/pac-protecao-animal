import './cadastro.css';
import { listarCuidados } from '../../../game/src/conteudo/cuidados-de-saude';
import type { Morador } from '../../../game/src/conteudo/esquemas';
import { criarElemento, obterElemento } from '../../../game/src/interface/elementos';
import { moradoresDaFujama } from '../acervo';
import { buscarFoto } from '../fotos';
import { acrescentar, buscarRetirada, devolver, formatarData, montarNovo, retirar } from './alteracoes';
import { codificarTexto } from './base64';
import { criarAcao, criarAlerta, criarEstado } from './componentes';
import { confirmar } from './dialogos';
import { CADASTRO_VAZIO, escreverCadastro, lerCadastro } from './esquema';
import type { Cadastro } from './esquema';
import { abrirFormularioDeNovo } from './formulario';
import { prepararFoto } from './foto';
import { ClienteDoGitHub, REPOSITORIO } from './github';
import { criarTabela } from './tabela';
import type { AnimalListado } from './tabela';
import { criarEntrada, criarTopo } from './telas';

const CHAVE_DO_TOKEN = 'chave-do-cadastro';
const CAMINHO_DO_CADASTRO = 'apps/site/cadastro.json';
const PASTA_DAS_FOTOS = 'apps/site/fotos';
const AVISO_DE_ENVIO = 'Enviado. O site atualiza em cerca de dois minutos.';

interface Estado {
  cliente: ClienteDoGitHub;
  cadastro: Cadastro;
  sha?: string;
}

const pagina = obterElemento('pagina');
const avisos = criarElemento('div');

const avisar = (texto: string, tom: 'info' | 'sucesso' | 'perigo'): void => avisos.replaceChildren(criarAlerta(texto, tom));
const descreverErro = (erro: unknown): string => (erro instanceof Error ? erro.message : 'Não deu para falar com o GitHub');

function mostrarEntrada(erro?: string): void {
  pagina.replaceChildren(criarEntrada(token => void entrar(token)));
  if (erro) pagina.querySelector('form')?.append(criarAlerta(erro, 'perigo'));
}

async function entrar(token: string): Promise<void> {
  const cliente = new ClienteDoGitHub(token);
  if (!token || !(await cliente.conferirAcesso().catch(() => false))) return mostrarEntrada('O GitHub não aceitou essa chave. Confira se ela vale para este repositório.');
  sessionStorage.setItem(CHAVE_DO_TOKEN, token);
  await carregar(cliente);
}

async function carregar(cliente: ClienteDoGitHub): Promise<void> {
  montarPagina(criarElemento('section', { classe: 'cartao' }, [criarEstado('Lendo o cadastro…', 'Buscando no GitHub a lista atual.')]));
  try {
    const arquivo = await cliente.ler(CAMINHO_DO_CADASTRO);
    mostrar({ cliente, cadastro: arquivo ? lerCadastro(arquivo.texto) : CADASTRO_VAZIO, sha: arquivo?.sha });
  } catch (erro) {
    const tentar = criarAcao('Tentar de novo', { variante: 'contorno' }, () => void carregar(cliente));
    montarPagina(criarElemento('section', { classe: 'cartao' }, [criarEstado('Não deu para ler o cadastro', descreverErro(erro), tentar)]));
  }
}

function montarPagina(...conteudo: readonly HTMLElement[]): void {
  const sair = (): void => { sessionStorage.removeItem(CHAVE_DO_TOKEN); mostrarEntrada(); };
  pagina.replaceChildren(criarTopo(sair), criarElemento('main', {}, [avisos, ...conteudo]));
}

function mostrar(estado: Estado): void {
  const listados = listarTodos(estado.cadastro);
  const acoes = { retirar: (animal: AnimalListado) => void retirarComConfirmacao(estado, animal), devolver: (animal: AnimalListado) => void gravar(estado, devolver(estado.cadastro, animal.id), `Devolve ${animal.nome} ao site`) };
  const cadastrar = criarAcao('Cadastrar animal', { pequeno: true }, () => abrirFormularioDeNovo((campos, concluir) => void cadastrarAnimal(estado, campos, concluir)));
  montarPagina(
    criarTabela({ titulo: 'No site', animais: listados.filter(({ retirada }) => !retirada), acoes, ferramentas: [cadastrar], vazio: 'Nenhum animal no site' }),
    criarTabela({ titulo: 'Retirados', animais: listados.filter(({ retirada }) => retirada), acoes, vazio: 'Ninguém foi retirado ainda' })
  );
}

async function retirarComConfirmacao(estado: Estado, animal: AnimalListado): Promise<void> {
  const detalhe = `${animal.nome} some da lista pública em cerca de dois minutos. Dá para devolver depois, nesta mesma tela.`;
  if (!(await confirmar({ pergunta: `Retirar ${animal.nome} do site?`, detalhe, verbo: 'Retirar' }))) return;
  await gravar(estado, retirar(estado.cadastro, animal.id, formatarData(new Date())), `Retira ${animal.nome} do site`);
}

function listarTodos(cadastro: Cadastro): readonly AnimalListado[] {
  const daFujama = moradoresDaFujama.map(morador => ({ ...resumir(morador), foto: buscarFoto(morador.foto ?? '') ?? '', daEquipe: false }));
  const daEquipe = cadastro.novos.map(novo => ({ ...resumir(novo), foto: buscarFoto(novo.foto) ?? enderecoNoGitHub(novo.foto), daEquipe: true }));
  return [...daFujama, ...daEquipe].map(animal => ({ ...animal, retirada: buscarRetirada(cadastro, animal.id) }));
}

const resumir = ({ id, nome, especie, idade, cuidados }: Pick<Morador, 'id' | 'nome' | 'especie' | 'idade' | 'cuidados'>): Pick<AnimalListado, 'id' | 'nome' | 'especie' | 'idade' | 'cuidados'> =>
  ({ id, nome, especie, idade, cuidados: listarCuidados({ cuidados }).map(({ rotulo }) => rotulo) });

const enderecoNoGitHub = (foto: string): string => `https://raw.githubusercontent.com/${REPOSITORIO}/main/${PASTA_DAS_FOTOS}/${foto}`;

async function cadastrarAnimal(estado: Estado, campos: FormData, concluir: (deuCerto: boolean) => void): Promise<void> {
  const resultado = montarNovo(campos, listarTodos(estado.cadastro).map(({ id }) => id), formatarData(new Date()));
  const foto = campos.get('foto');
  if (!resultado.ok) return avisarNoFormulario(resultado.erro, concluir);
  if (!(foto instanceof File) || foto.size === 0) return avisarNoFormulario('Escolha uma foto', concluir);
  try {
    await estado.cliente.gravar(`${PASTA_DAS_FOTOS}/${resultado.animal.foto}`, await prepararFoto(foto), `Cadastra a foto de ${resultado.animal.nome}`);
    concluir(await gravar(estado, acrescentar(estado.cadastro, resultado.animal), `Cadastra ${resultado.animal.nome} no site`));
  } catch (erro) {
    avisarNoFormulario(descreverErro(erro), concluir);
  }
}

function avisarNoFormulario(erro: string, concluir: (deuCerto: boolean) => void): void {
  const corpo = document.querySelector('dialog[open] > .corpo');
  corpo?.querySelector('.alerta')?.remove();
  corpo?.prepend(criarAlerta(erro, 'perigo'));
  concluir(false);
}

async function gravar(estado: Estado, cadastro: Cadastro, mensagem: string): Promise<boolean> {
  try {
    estado.sha = await estado.cliente.gravar(CAMINHO_DO_CADASTRO, codificarTexto(escreverCadastro(cadastro)), mensagem, estado.sha);
    estado.cadastro = cadastro;
    mostrar(estado);
    avisar(AVISO_DE_ENVIO, 'sucesso');
    return true;
  } catch (erro) {
    avisar(descreverErro(erro), 'perigo');
    return false;
  }
}

const chaveGuardada = sessionStorage.getItem(CHAVE_DO_TOKEN);
if (chaveGuardada) void carregar(new ClienteDoGitHub(chaveGuardada));
else mostrarEntrada();
