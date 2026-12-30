import './cadastro.css';
import { listarCuidados } from '../../../game/src/conteudo/cuidados-de-saude';
import type { Morador } from '../../../game/src/conteudo/esquemas';
import { criarElemento, obterElemento } from '../../../game/src/interface/elementos';
import { moradoresDaFujama } from '../acervo';
import { buscarFoto } from '../fotos';
import { acrescentar, buscarRetirada, devolver, editar, formatarData, montarEdicao, montarNovo, retirar, trouxeFoto } from './alteracoes';
import { codificarTexto } from './base64';
import { abrirFormularioDeAcesso, criarCartaoDeAcessos } from './acessos';
import { criarAcao, criarAlerta, criarEstado } from './componentes';
import { destrancar, trancar } from './cofre';
import { confirmar, perguntarRetirada } from './dialogos';
import { EQUIPE_VAZIA, buscarAcesso, escreverEquipe, incluirAcesso, lerEquipe, removerAcesso, validarNovoAcesso } from './equipe';
import type { Acesso, Equipe } from './equipe';
import { CADASTRO_VAZIO, escreverCadastro, lerCadastro } from './esquema';
import { criarIndicadores } from './indicadores';
import type { Cadastro, Ficha } from './esquema';
import { abrirFormulario } from './formulario';
import { prepararFoto } from './foto';
import { ClienteDoGitHub, REPOSITORIO, lerArquivoPublico } from './github';
import { criarTabela } from './tabela';
import type { AnimalListado } from './tabela';
import { criarEntrada, criarTopo } from './telas';
import type { ModoDeEntrada } from './telas';

type Concluir = (deuCerto: boolean) => void;

const CHAVE_DO_TOKEN = 'chave-do-cadastro';
const CHAVE_DO_USUARIO = 'usuario-do-cadastro';
const CAMINHO_DO_CADASTRO = 'apps/site/cadastro.json';
const CAMINHO_DA_EQUIPE = 'apps/site/equipe.json';
const PASTA_DAS_FOTOS = 'apps/site/fotos';
const AVISO_DE_ENVIO = 'Enviado. O site atualiza em cerca de dois minutos.';

interface Estado {
  token: string;
  usuario?: string;
  cliente: ClienteDoGitHub;
  cadastro: Cadastro;
  sha?: string;
  equipe: Equipe;
  shaDaEquipe?: string;
}

const pagina = obterElemento('pagina');
const avisos = criarElemento('div');

const avisar = (texto: string, tom: 'info' | 'sucesso' | 'perigo'): void => avisos.replaceChildren(criarAlerta(texto, tom));
const descreverErro = (erro: unknown): string => (erro instanceof Error ? erro.message : 'Não deu para falar com o GitHub');

function mostrarEntrada(erro?: string, modo: ModoDeEntrada = 'senha'): void {
  pagina.replaceChildren(criarEntrada({ modo, erro, aoEntrarComSenha: entrarComSenha, aoEntrarComChave: entrarComChave }));
}

async function entrarComSenha(login: string, senha: string): Promise<void> {
  try {
    const arquivo = await lerArquivoPublico(CAMINHO_DA_EQUIPE);
    const acesso = buscarAcesso(arquivo ? lerEquipe(arquivo.texto) : EQUIPE_VAZIA, login);
    const token = acesso && (await destrancar(acesso.cofre, senha));
    if (!token) return mostrarEntrada('Usuário ou senha não conferem.');
    if (!(await conferirChave(token))) return mostrarEntrada('Esse login guarda uma chave do GitHub que não vale mais. Peça para alguém da equipe recriar seu acesso.');
    await guardarEEntrar(token, acesso.login);
  } catch (erro) {
    mostrarEntrada(descreverErro(erro));
  }
}

async function entrarComChave(token: string): Promise<void> {
  if (!(await conferirChave(token))) return mostrarEntrada('O GitHub não aceitou essa chave. Confira se ela vale para este repositório.', 'chave');
  await guardarEEntrar(token);
}

const conferirChave = (token: string): Promise<boolean> => (token ? new ClienteDoGitHub(token).conferirAcesso().catch(() => false) : Promise.resolve(false));

async function guardarEEntrar(token: string, usuario?: string): Promise<void> {
  sessionStorage.setItem(CHAVE_DO_TOKEN, token);
  if (usuario) sessionStorage.setItem(CHAVE_DO_USUARIO, usuario);
  await carregar(token, usuario);
}

async function carregar(token: string, usuario?: string): Promise<void> {
  const cliente = new ClienteDoGitHub(token);
  montarPagina(usuario, criarElemento('section', { classe: 'cartao' }, [criarEstado('Lendo o cadastro…', 'Buscando no GitHub a lista atual.')]));
  try {
    const [cadastro, equipe] = await Promise.all([cliente.ler(CAMINHO_DO_CADASTRO), cliente.ler(CAMINHO_DA_EQUIPE)]);
    mostrar({
      token, usuario, cliente,
      cadastro: cadastro ? lerCadastro(cadastro.texto) : CADASTRO_VAZIO, sha: cadastro?.sha,
      equipe: equipe ? lerEquipe(equipe.texto) : EQUIPE_VAZIA, shaDaEquipe: equipe?.sha
    });
  } catch (erro) {
    const tentar = criarAcao('Tentar de novo', { variante: 'contorno' }, () => void carregar(token, usuario));
    montarPagina(usuario, criarElemento('section', { classe: 'cartao' }, [criarEstado('Não deu para ler o cadastro', descreverErro(erro), tentar)]));
  }
}

function montarPagina(usuario: string | undefined, ...conteudo: readonly HTMLElement[]): void {
  const sair = (): void => { sessionStorage.removeItem(CHAVE_DO_TOKEN); sessionStorage.removeItem(CHAVE_DO_USUARIO); mostrarEntrada(); };
  pagina.replaceChildren(criarTopo(usuario, sair), criarElemento('main', {}, [avisos, ...conteudo]));
}

function mostrar(estado: Estado): void {
  const listados = listarTodos(estado.cadastro);
  const acoes = {
    editar: (animal: AnimalListado) => abrirEdicao(estado, animal),
    retirar: (animal: AnimalListado) => void retirarComMotivo(estado, animal),
    devolver: (animal: AnimalListado) => void gravar(estado, devolver(estado.cadastro, animal.id), `Devolve ${animal.nome} ao site`)
  };
  const cadastrar = criarAcao('Cadastrar animal', { pequeno: true }, () => abrirFormulario({ titulo: 'Cadastrar um animal', verbo: 'Cadastrar no site' }, (campos, concluir) => void cadastrarAnimal(estado, campos, concluir)));
  montarPagina(
    estado.usuario,
    criarIndicadores(listados),
    criarTabela({ animais: listados, acoes, ferramentas: [cadastrar] }),
    criarCartaoDeAcessos({
      acessos: estado.equipe.acessos,
      aoCriar: () => abrirFormularioDeAcesso((campos, concluir) => void criarAcesso(estado, campos, concluir)),
      aoRemover: acesso => void removerAcessoComConfirmacao(estado, acesso)
    })
  );
}

async function criarAcesso(estado: Estado, campos: FormData, concluir: Concluir): Promise<void> {
  const resultado = validarNovoAcesso(campos, estado.equipe);
  if (!resultado.ok) return avisarNoFormulario(resultado.erro, concluir);
  const { login, senha } = resultado.valor;
  const acesso: Acesso = { login, cofre: await trancar(estado.token, senha), criadoEm: formatarData(new Date()) };
  concluir(await gravarEquipe(estado, incluirAcesso(estado.equipe, acesso), `Cria o acesso de ${login} à Área da equipe`));
}

async function removerAcessoComConfirmacao(estado: Estado, { login }: Acesso): Promise<void> {
  const detalhe = `${login} deixa de conseguir entrar com a senha. Dá para criar de novo depois.`;
  if (!(await confirmar({ pergunta: `Remover o acesso de ${login}?`, detalhe, verbo: 'Remover' }))) return;
  await gravarEquipe(estado, removerAcesso(estado.equipe, login), `Remove o acesso de ${login} à Área da equipe`);
}

function listarTodos(cadastro: Cadastro): readonly AnimalListado[] {
  const daFujama = moradoresDaFujama.map(morador => ({ ...resumir({ ...morador, ...cadastro.edicoes[morador.id] }), foto: buscarFotoAtual(cadastro, morador.id, morador.foto ?? ''), daEquipe: false }));
  const daEquipe = cadastro.novos.map(novo => ({ ...resumir({ ...novo, ...cadastro.edicoes[novo.id] }), foto: buscarFotoAtual(cadastro, novo.id, novo.foto), daEquipe: true }));
  return [...daFujama, ...daEquipe].map(animal => ({ ...animal, retirada: buscarRetirada(cadastro, animal.id) }));
}

const resumir = ({ id, nome, especie, sexo, idade, cuidados }: Pick<Morador, 'id' | 'nome' | 'especie' | 'sexo' | 'idade' | 'cuidados'>): Pick<AnimalListado, 'id' | 'nome' | 'especie' | 'sexo' | 'idade' | 'cuidados'> =>
  ({ id, nome, especie, sexo, idade, cuidados: listarCuidados({ cuidados }).map(({ rotulo }) => rotulo) });

function buscarFotoAtual({ edicoes }: Cadastro, id: string, fotoDeOrigem: string): string {
  const arquivo = edicoes[id]?.foto ?? fotoDeOrigem;
  return buscarFoto(arquivo) ?? `https://raw.githubusercontent.com/${REPOSITORIO}/main/${PASTA_DAS_FOTOS}/${arquivo}`;
}

async function retirarComMotivo(estado: Estado, animal: AnimalListado): Promise<void> {
  const motivo = await perguntarRetirada(animal.nome);
  if (!motivo) return;
  const mensagem = motivo === 'adotado' ? `Registra a adoção de ${animal.nome}` : `Retira ${animal.nome} do site`;
  await gravar(estado, retirar(estado.cadastro, animal.id, formatarData(new Date()), motivo), mensagem);
}

function abrirEdicao(estado: Estado, animal: AnimalListado): void {
  const valores = buscarFicha(estado.cadastro, animal.id);
  if (!valores) return;
  abrirFormulario({ titulo: `Editar ${animal.nome}`, verbo: 'Salvar', valores, fotoAtual: animal.foto }, (campos, concluir) => void salvarEdicao(estado, animal, campos, concluir));
}

function buscarFicha({ novos, edicoes }: Cadastro, id: string): Ficha | undefined {
  const base = edicoes[id] ?? novos.find(novo => novo.id === id) ?? moradoresDaFujama.find(morador => morador.id === id);
  if (!base) return undefined;
  const { nome, especie, sexo, idade, peso, porte, temperamento, cuidados } = base;
  return { nome, especie, sexo, idade, peso, porte, temperamento, cuidados };
}

async function salvarEdicao(estado: Estado, animal: AnimalListado, campos: FormData, concluir: Concluir): Promise<void> {
  const resultado = montarEdicao(campos, animal.id);
  if (!resultado.ok) return avisarNoFormulario(resultado.erro, concluir);
  try {
    if (trouxeFoto(campos)) await enviarFoto(estado, campos, animal.id, resultado.valor.nome);
    concluir(await gravar(estado, editar(estado.cadastro, animal.id, resultado.valor), `Edita a ficha de ${resultado.valor.nome}`));
  } catch (erro) {
    avisarNoFormulario(descreverErro(erro), concluir);
  }
}

async function cadastrarAnimal(estado: Estado, campos: FormData, concluir: Concluir): Promise<void> {
  const resultado = montarNovo(campos, listarTodos(estado.cadastro).map(({ id }) => id), formatarData(new Date()));
  if (!resultado.ok) return avisarNoFormulario(resultado.erro, concluir);
  try {
    await enviarFoto(estado, campos, resultado.valor.id, resultado.valor.nome);
    concluir(await gravar(estado, acrescentar(estado.cadastro, resultado.valor), `Cadastra ${resultado.valor.nome} no site`));
  } catch (erro) {
    avisarNoFormulario(descreverErro(erro), concluir);
  }
}

async function enviarFoto(estado: Estado, campos: FormData, id: string, nome: string): Promise<void> {
  const foto = campos.get('foto');
  if (!(foto instanceof File)) throw new Error('Escolha uma foto');
  const caminho = `${PASTA_DAS_FOTOS}/${id}.jpg`;
  const atual = await estado.cliente.ler(caminho);
  await estado.cliente.gravar(caminho, await prepararFoto(foto), `Envia a foto de ${nome}`, atual?.sha);
}

function avisarNoFormulario(erro: string, concluir: Concluir): void {
  const corpo = document.querySelector('dialog[open] > .corpo');
  corpo?.querySelector('.alerta')?.remove();
  corpo?.prepend(criarAlerta(erro, 'perigo'));
  concluir(false);
}

async function gravar(estado: Estado, cadastro: Cadastro, mensagem: string): Promise<boolean> {
  return enviar(estado, async () => {
    estado.sha = await estado.cliente.gravar(CAMINHO_DO_CADASTRO, codificarTexto(escreverCadastro(cadastro)), mensagem, estado.sha);
    estado.cadastro = cadastro;
  }, AVISO_DE_ENVIO);
}

async function gravarEquipe(estado: Estado, equipe: Equipe, mensagem: string): Promise<boolean> {
  return enviar(estado, async () => {
    estado.shaDaEquipe = await estado.cliente.gravar(CAMINHO_DA_EQUIPE, codificarTexto(escreverEquipe(equipe)), mensagem, estado.shaDaEquipe);
    estado.equipe = equipe;
  }, 'Acesso salvo. Já dá para entrar com ele.');
}

async function enviar(estado: Estado, aplicar: () => Promise<void>, aviso: string): Promise<boolean> {
  try {
    await aplicar();
    mostrar(estado);
    avisar(aviso, 'sucesso');
    return true;
  } catch (erro) {
    avisar(descreverErro(erro), 'perigo');
    return false;
  }
}

const chaveGuardada = sessionStorage.getItem(CHAVE_DO_TOKEN);
if (chaveGuardada) void carregar(chaveGuardada, sessionStorage.getItem(CHAVE_DO_USUARIO) ?? undefined);
else mostrarEntrada();
