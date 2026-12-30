import '@fontsource/vt323/latin-400.css';
import '@fontsource/pixelify-sans/latin-600.css';
import '@fontsource/pixelify-sans/latin-700.css';
import '../estilos.css';
import './cadastro.css';
import { criarBotao, criarElemento, obterElemento } from '../../../game/src/interface/elementos';
import { moradoresDaFujama } from '../acervo';
import { buscarFoto } from '../fotos';
import { acrescentar, buscarRetirada, devolver, formatarData, montarNovo, retirar } from './alteracoes';
import { CADASTRO_VAZIO, escreverCadastro, lerCadastro } from './esquema';
import type { Cadastro } from './esquema';
import { codificarTexto } from './base64';
import { prepararFoto } from './foto';
import { ClienteDoGitHub, REPOSITORIO } from './github';
import { criarEntrada, criarFormularioDeNovo, criarLista } from './telas';
import type { AnimalListado } from './telas';

const CHAVE_DO_TOKEN = 'chave-do-cadastro';
const CAMINHO_DO_CADASTRO = 'apps/site/cadastro.json';
const PASTA_DAS_FOTOS = 'apps/site/fotos';
const AVISO_DE_ENVIO = 'Enviado. O site atualiza em cerca de dois minutos.';

interface Estado {
  cliente: ClienteDoGitHub;
  cadastro: Cadastro;
  sha?: string;
}

const tela = obterElemento('cadastro');
const aviso = obterElemento('aviso');

function avisar(texto: string, erro = false): void {
  aviso.textContent = texto;
  aviso.classList.toggle('erro', erro);
}

async function entrar(token: string): Promise<void> {
  const cliente = new ClienteDoGitHub(token);
  if (!token || !(await cliente.conferirAcesso())) return avisar('O GitHub não aceitou essa chave. Confira se ela vale para este repositório.', true);
  sessionStorage.setItem(CHAVE_DO_TOKEN, token);
  await carregar(cliente);
}

async function carregar(cliente: ClienteDoGitHub): Promise<void> {
  avisar('Lendo o cadastro…');
  const arquivo = await cliente.ler(CAMINHO_DO_CADASTRO);
  const estado: Estado = { cliente, cadastro: arquivo ? lerCadastro(arquivo.texto) : CADASTRO_VAZIO, sha: arquivo?.sha };
  avisar('');
  mostrar(estado);
}

function mostrar(estado: Estado): void {
  const listados = listarTodos(estado.cadastro);
  const acoes = {
    retirar: (id: string) => void gravar(estado, retirar(estado.cadastro, id, formatarData(new Date())), `Retira ${nomear(listados, id)} do site`),
    devolver: (id: string) => void gravar(estado, devolver(estado.cadastro, id), `Devolve ${nomear(listados, id)} ao site`)
  };
  const sair = criarBotao('Sair', () => { sessionStorage.removeItem(CHAVE_DO_TOKEN); tela.replaceChildren(criarEntrada(token => void entrar(token))); });
  sair.className = 'botao claro sair';
  tela.replaceChildren(
    sair,
    criarFormularioDeNovo((campos, formulario) => void cadastrar(estado, campos, formulario)),
    criarLista('No site', listados.filter(({ retirada }) => !retirada), acoes),
    criarLista('Retirados', listados.filter(({ retirada }) => retirada), acoes)
  );
}

function listarTodos(cadastro: Cadastro): readonly AnimalListado[] {
  const daFujama = moradoresDaFujama.map(({ id, nome, especie, idade, foto }) => ({ id, nome, especie, idade, foto: buscarFoto(foto ?? '') ?? '', daEquipe: false }));
  const daEquipe = cadastro.novos.map(({ id, nome, especie, idade, foto }) => ({ id, nome, especie, idade, foto: buscarFoto(foto) ?? enderecoNoGitHub(foto), daEquipe: true }));
  return [...daFujama, ...daEquipe].map(animal => ({ ...animal, retirada: buscarRetirada(cadastro, animal.id) }));
}

const enderecoNoGitHub = (foto: string): string => `https://raw.githubusercontent.com/${REPOSITORIO}/main/${PASTA_DAS_FOTOS}/${foto}`;

const nomear = (listados: readonly AnimalListado[], id: string): string => listados.find(animal => animal.id === id)?.nome ?? id;

async function cadastrar(estado: Estado, campos: FormData, formulario: HTMLFormElement): Promise<void> {
  const usados = listarTodos(estado.cadastro).map(({ id }) => id);
  const resultado = montarNovo(campos, usados, formatarData(new Date()));
  if (!resultado.ok) return avisar(resultado.erro, true);
  const foto = campos.get('foto');
  if (!(foto instanceof File) || foto.size === 0) return avisar('Escolha uma foto', true);
  try {
    avisar(`Enviando a foto de ${resultado.animal.nome}…`);
    await estado.cliente.gravar(`${PASTA_DAS_FOTOS}/${resultado.animal.foto}`, await prepararFoto(foto), `Cadastra a foto de ${resultado.animal.nome}`);
    await gravar(estado, acrescentar(estado.cadastro, resultado.animal), `Cadastra ${resultado.animal.nome} no site`);
    formulario.reset();
  } catch (erro) {
    avisar(erro instanceof Error ? erro.message : 'Não deu para enviar', true);
  }
}

async function gravar(estado: Estado, cadastro: Cadastro, mensagem: string): Promise<void> {
  try {
    avisar('Enviando…');
    estado.sha = await estado.cliente.gravar(CAMINHO_DO_CADASTRO, codificarTexto(escreverCadastro(cadastro)), mensagem, estado.sha);
    estado.cadastro = cadastro;
    mostrar(estado);
    avisar(AVISO_DE_ENVIO);
  } catch (erro) {
    avisar(erro instanceof Error ? erro.message : 'Não deu para enviar', true);
  }
}

const chaveGuardada = sessionStorage.getItem(CHAVE_DO_TOKEN);
if (chaveGuardada) void carregar(new ClienteDoGitHub(chaveGuardada));
else tela.replaceChildren(criarEntrada(token => void entrar(token)));
tela.append(criarElemento('p', { classe: 'nota', texto: 'Cada mudança vira um envio no GitHub e o site é refeito sozinho em seguida.' }));
