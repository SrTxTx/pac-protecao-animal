import { z } from 'zod';
import { codigoDoCuidado } from '../../../game/src/conteudo/esquemas';

const data = z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/);

export const esquemaNovoAnimal = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  nome: z.string().trim().min(1, { error: 'Escreva o nome do animal' }),
  especie: z.enum(['Cão', 'Gato'], { error: 'Escolha a espécie' }),
  sexo: z.enum(['fêmea', 'macho'], { error: 'Escolha o sexo' }),
  idade: z.string().trim().regex(/^\d+ (ano|anos|mes|meses)$/, { error: 'Escreva a idade como "2 meses" ou "3 anos"' }),
  peso: z.number({ error: 'Escreva o peso em quilos, como 4,5' }).positive({ error: 'O peso precisa ser maior que zero' }),
  porte: z.enum(['pequeno', 'médio', 'grande'], { error: 'Escolha o porte' }),
  temperamento: z.string().trim().min(1, { error: 'Descreva o jeito do animal' }),
  cuidados: z.array(codigoDoCuidado).default([]),
  foto: z.string().regex(/^[a-z0-9-]+\.jpg$/, { error: 'Escolha uma foto' }),
  cadastradoEm: data
});

export const esquemaCadastro = z.object({
  retirados: z.array(z.object({ id: z.string(), em: data })).default([]),
  novos: z.array(esquemaNovoAnimal).default([])
});

export type NovoAnimal = z.infer<typeof esquemaNovoAnimal>;
export type Retirada = Cadastro['retirados'][number];
export type Cadastro = z.infer<typeof esquemaCadastro>;

export const CADASTRO_VAZIO: Cadastro = { retirados: [], novos: [] };
export const lerCadastro = (texto: string): Cadastro => esquemaCadastro.parse(JSON.parse(texto));
export const escreverCadastro = (cadastro: Cadastro): string => `${JSON.stringify(cadastro, null, 2)}\n`;
