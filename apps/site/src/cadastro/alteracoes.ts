import { esquemaFicha } from './esquema';
import type { Cadastro, Edicao, Ficha, MotivoDaRetirada, NovoAnimal, Retirada } from './esquema';

export type Resultado<Valor> = { readonly ok: true; readonly valor: Valor } | { readonly ok: false; readonly erro: string };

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
    temperamento: ler('temperamento'), cuidados: campos.getAll('cuidados').map(String)
  });
  return lido.success ? { ok: true, valor: lido.data } : { ok: false, erro: lido.error.issues[0]?.message ?? 'Confira os campos' };
}

export const trouxeFoto = (campos: FormData): boolean => {
  const foto = campos.get('foto');
  return foto instanceof File && foto.size > 0;
};

export function montarNovo(campos: FormData, usados: readonly string[], cadastradoEm: string): Resultado<NovoAnimal> {
  const ficha = lerFicha(campos);
  if (!ficha.ok) return ficha;
  if (!trouxeFoto(campos)) return { ok: false, erro: 'Escolha uma foto' };
  const id = criarId(ficha.valor.nome, usados);
  return { ok: true, valor: { ...ficha.valor, id, foto: `${id}.jpg`, cadastradoEm } };
}

export function montarEdicao(campos: FormData, id: string): Resultado<Edicao> {
  const ficha = lerFicha(campos);
  if (!ficha.ok) return ficha;
  return { ok: true, valor: trouxeFoto(campos) ? { ...ficha.valor, foto: `${id}.jpg` } : ficha.valor };
}
