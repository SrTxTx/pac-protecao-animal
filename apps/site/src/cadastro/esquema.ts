import { z } from 'zod';
import { codigoDoCuidado } from '../../../game/src/conteudo/esquemas';

const data = z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/);
const nomeDaFoto = z.string().regex(/^[a-z0-9-]+\.jpg$/, { error: 'Escolha uma foto' });

export const LIMITE_DE_FOTOS = 6;
export const LIMITE_DA_DESCRICAO = 600;

const outrasFotos = z.array(nomeDaFoto).max(LIMITE_DE_FOTOS - 1).default([]);

export const esquemaFicha = z.object({
  nome: z.string().trim().min(1, { error: 'Escreva o nome do animal' }),
  especie: z.enum(['Cão', 'Gato'], { error: 'Escolha a espécie' }),
  sexo: z.enum(['fêmea', 'macho'], { error: 'Escolha o sexo' }),
  idade: z.string().trim().regex(/^\d+ (ano|anos|mes|meses)$/, { error: 'Escreva a idade como "2 meses" ou "3 anos"' }),
  peso: z.number({ error: 'Escreva o peso em quilos, como 4,5' }).positive({ error: 'O peso precisa ser maior que zero' }),
  porte: z.enum(['pequeno', 'médio', 'grande'], { error: 'Escolha o porte' }),
  temperamento: z.string().trim().min(1, { error: 'Descreva o jeito do animal' }),
  cuidados: z.array(codigoDoCuidado).default([]),
  descricao: z.string().trim().max(LIMITE_DA_DESCRICAO, { error: `A descrição pode ter até ${LIMITE_DA_DESCRICAO} letras` }).default('')
});

export const esquemaNovoAnimal = esquemaFicha.extend({ id: z.string().regex(/^[a-z0-9-]+$/), foto: nomeDaFoto, outrasFotos, cadastradoEm: data });
export const esquemaEdicao = esquemaFicha.extend({ foto: nomeDaFoto.optional(), outrasFotos });
export const motivoDaRetirada = z.enum(['adotado', 'outro']);

export const esquemaCadastro = z.object({
  retirados: z.array(z.object({ id: z.string(), em: data, motivo: motivoDaRetirada.default('outro') })).default([]),
  novos: z.array(esquemaNovoAnimal).default([]),
  edicoes: z.record(z.string(), esquemaEdicao).default({})
});

export type Ficha = z.infer<typeof esquemaFicha>;
export type Edicao = z.infer<typeof esquemaEdicao>;
export type NovoAnimal = z.infer<typeof esquemaNovoAnimal>;
export type MotivoDaRetirada = z.infer<typeof motivoDaRetirada>;
export type Cadastro = z.infer<typeof esquemaCadastro>;
export type Retirada = Cadastro['retirados'][number];

export const CADASTRO_VAZIO: Cadastro = { retirados: [], novos: [], edicoes: {} };
export const lerCadastro = (texto: string): Cadastro => esquemaCadastro.parse(JSON.parse(texto));
export const escreverCadastro = (cadastro: Cadastro): string => `${JSON.stringify(cadastro, null, 2)}\n`;
