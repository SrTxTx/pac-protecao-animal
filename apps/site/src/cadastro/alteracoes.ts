import { esquemaNovoAnimal } from './esquema';
import type { Cadastro, NovoAnimal, Retirada } from './esquema';

export type ResultadoDoNovo = { readonly ok: true; readonly animal: NovoAnimal } | { readonly ok: false; readonly erro: string };

export const formatarData = (dia: Date): string => dia.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export const lerPeso = (texto: string): number => Number.parseFloat(texto.trim().replace(',', '.'));

export function criarId(nome: string, usados: readonly string[]): string {
  const base = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'animal';
  let id = base;
  for (let vez = 2; usados.includes(id); vez += 1) id = `${base}-${vez}`;
  return id;
}

export const buscarRetirada = ({ retirados }: Cadastro, id: string): Retirada | undefined => retirados.find(retirada => retirada.id === id);

export const retirar = (cadastro: Cadastro, id: string, em: string): Cadastro => ({
  ...cadastro, retirados: [...cadastro.retirados.filter(retirada => retirada.id !== id), { id, em }]
});

export const devolver = (cadastro: Cadastro, id: string): Cadastro => ({ ...cadastro, retirados: cadastro.retirados.filter(retirada => retirada.id !== id) });

export const acrescentar = (cadastro: Cadastro, animal: NovoAnimal): Cadastro => ({ ...cadastro, novos: [...cadastro.novos, animal] });

export function montarNovo(campos: FormData, usados: readonly string[], cadastradoEm: string): ResultadoDoNovo {
  const ler = (nome: string): string => String(campos.get(nome) ?? '');
  const id = criarId(ler('nome'), usados);
  const lido = esquemaNovoAnimal.safeParse({
    id, nome: ler('nome'), especie: ler('especie'), sexo: ler('sexo'), idade: ler('idade'), peso: lerPeso(ler('peso')), porte: ler('porte'),
    temperamento: ler('temperamento'), cuidados: campos.getAll('cuidados').map(String), foto: ler('foto') ? `${id}.jpg` : '', cadastradoEm
  });
  return lido.success ? { ok: true, animal: lido.data } : { ok: false, erro: lido.error.issues[0]?.message ?? 'Confira os campos' };
}
