import { esquemaFicha } from './esquema';
import type { Cadastro, Edicao, Ficha, MotivoDaRetirada, NovoAnimal, Retirada } from './esquema';

export type Resultado<Valor> = { readonly ok: true; readonly valor: Valor } | { readonly ok: false; readonly erro: string };

export type FotoEscolhida = string | File;

export interface FotoParaEnviar {
  readonly nome: string;
  readonly arquivo: File;
}

export interface EnvioDoFormulario {
  readonly campos: FormData;
  readonly fotos: readonly FotoEscolhida[];
}

interface FotosDaFicha {
  readonly foto: string;
  readonly outrasFotos: string[];
  readonly paraEnviar: readonly FotoParaEnviar[];
}

export const formatarData = (dia: Date): string => dia.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export const lerPeso = (texto: string): number => Number.parseFloat(texto.trim().replace(',', '.'));

export function criarId(nome: string, usados: readonly string[]): string {
  const base = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'animal';
  let id = base;
  for (let vez = 2; usados.includes(id); vez += 1) id = `${base}-${vez}`;
  return id;
}

export const buscarRetirada = ({ retirados }: Cadastro, id: string): Retirada | undefined => retirados.find(retirada => retirada.id === id);

export const retirar = (cadastro: Cadastro, id: string, em: string, motivo: MotivoDaRetirada = 'outro'): Cadastro => ({
  ...cadastro, retirados: [...cadastro.retirados.filter(retirada => retirada.id !== id), { id, em, motivo }]
});

export const devolver = (cadastro: Cadastro, id: string): Cadastro => ({ ...cadastro, retirados: cadastro.retirados.filter(retirada => retirada.id !== id) });

export const acrescentar = (cadastro: Cadastro, animal: NovoAnimal): Cadastro => ({ ...cadastro, novos: [...cadastro.novos, animal] });

export const editar = (cadastro: Cadastro, id: string, edicao: Edicao): Cadastro => ({ ...cadastro, edicoes: { ...cadastro.edicoes, [id]: edicao } });

export const contarAdotados = ({ retirados }: Cadastro): number => retirados.filter(({ motivo }) => motivo === 'adotado').length;

export function lerFicha(campos: FormData): Resultado<Ficha> {
  const ler = (nome: string): string => String(campos.get(nome) ?? '');
  const lido = esquemaFicha.safeParse({
    nome: ler('nome'), especie: ler('especie'), sexo: ler('sexo'), idade: ler('idade'), peso: lerPeso(ler('peso')), porte: ler('porte'),
    temperamento: ler('temperamento'), cuidados: campos.getAll('cuidados').map(String), descricao: ler('descricao')
  });
  return lido.success ? { ok: true, valor: lido.data } : { ok: false, erro: lido.error.issues[0]?.message ?? 'Confira os campos' };
}

function separarFotos(fotos: readonly FotoEscolhida[], id: string, agora: Date): Resultado<FotosDaFicha> {
  const envio = agora.getTime().toString(36);
  const nomeadas = fotos.map((foto, posicao) => (typeof foto === 'string' ? { nome: foto } : { nome: `${id}-${envio}-${posicao + 1}.jpg`, arquivo: foto }));
  const [capa, ...outras] = nomeadas.map(({ nome }) => nome);
  if (!capa) return { ok: false, erro: 'Escolha uma foto' };
  return { ok: true, valor: { foto: capa, outrasFotos: outras, paraEnviar: nomeadas.flatMap(({ nome, arquivo }) => (arquivo ? [{ nome, arquivo }] : [])) } };
}

export function montarNovo({ campos, fotos }: EnvioDoFormulario, usados: readonly string[], agora: Date): Resultado<{ animal: NovoAnimal; paraEnviar: readonly FotoParaEnviar[] }> {
  const ficha = lerFicha(campos);
  if (!ficha.ok) return ficha;
  const id = criarId(ficha.valor.nome, usados);
  const separadas = separarFotos(fotos, id, agora);
  if (!separadas.ok) return separadas;
  const { paraEnviar, ...nomes } = separadas.valor;
  return { ok: true, valor: { animal: { ...ficha.valor, id, ...nomes, cadastradoEm: formatarData(agora) }, paraEnviar } };
}

export function montarEdicao({ campos, fotos }: EnvioDoFormulario, id: string, agora: Date): Resultado<{ edicao: Edicao; paraEnviar: readonly FotoParaEnviar[] }> {
  const ficha = lerFicha(campos);
  if (!ficha.ok) return ficha;
  const separadas = separarFotos(fotos, id, agora);
  if (!separadas.ok) return separadas;
  const { paraEnviar, ...nomes } = separadas.valor;
  return { ok: true, valor: { edicao: { ...ficha.valor, ...nomes }, paraEnviar } };
}
