import { z } from 'zod';

const ponto = z.object({ x: z.number(), y: z.number() });
const area = ponto.extend({ colunas: z.number().positive(), linhas: z.number().positive() });

const cercado = area.extend({ especie: z.enum(['Cão', 'Gato']), entrada: z.array(ponto).min(2) });
const cuidador = ponto.extend({ ate: z.number(), aparencia: z.enum(['equipe', 'colega', 'tratadora']) });

const TIPOS_DE_CHAO = ['grama', 'mata', 'campo', 'agua', 'areia', 'terra', 'calcada', 'praca', 'concreto', 'madeira', 'brita', 'asfalto'] as const;
const TIPOS_DE_OBJETO = [
  'igreja', 'museu', 'marcoZero', 'pilar', 'palmeira', 'sede', 'casaAzul', 'casaRosa', 'casaVerde', 'casaAmarela', 'muro', 'coreto', 'chafariz',
  'lojaAmarela', 'lojaAzul', 'lojaRosa', 'pontoDeOnibus', 'arvore', 'ipe', 'araucaria', 'pedra', 'taboa', 'tronco', 'banco', 'canteiro', 'poste', 'placa', 'arbusto', 'lixeira',
  'galpao', 'fabrica', 'conteinerVermelho', 'conteinerAzul', 'conteinerVerde', 'caixaDagua', 'tambores', 'paletes', 'vagao', 'alambrado', 'caminhao', 'carroVermelho', 'carroAzul',
  'escorregador', 'balanco', 'gol', 'quiosque', 'mesa', 'barco', 'varal', 'horta', 'cerca', 'cercaLateral', 'tendaDaAdocao'
] as const;

export const idDaZona = z.enum(['beira', 'centro', 'industrial', 'bairro']);

export const esquemaZona = z.object({
  id: idDaZona,
  nome: z.string(),
  descricao: z.string(),
  colunas: z.number().int().positive(),
  linhas: z.number().int().positive(),
  inicio: ponto,
  chao: z.array(area.extend({ tipo: z.enum(TIPOS_DE_CHAO) })),
  bloqueios: z.array(area),
  objetos: z.array(ponto.extend({ tipo: z.enum(TIPOS_DE_OBJETO), repetir: z.number().int().positive().default(1) })),
  guia: ponto.extend({ aparencia: z.enum(['coordenadora', 'tratadora']), textos: z.array(z.string()) }),
  feira: z.object({ entrada: ponto, cercados: z.array(cercado).min(1), cuidadores: z.array(cuidador).min(1) }).optional(),
  lugares: z.array(ponto.extend({ nome: z.string(), textos: z.array(z.string()).min(1) })),
  faixasDePedestre: z.array(area),
  passagens: z.array(area.extend({ destino: idDaZona, chegada: ponto })),
  moradores: z.array(ponto.extend({ id: z.string() })),
  pombos: ponto.optional(),
  chamines: z.array(ponto).default([]),
  pontosDeCaso: z.array(ponto.extend({ casoId: z.string() })).default([]),
  acolhidos: z.array(ponto.extend({ casoId: z.string() })).default([])
});

export type Zona = z.infer<typeof esquemaZona>;
export type IdDaZona = Zona['id'];
export type TipoDeChao = Zona['chao'][number]['tipo'];
export type TipoDeObjeto = Zona['objetos'][number]['tipo'];
export type AreaDaZona = z.infer<typeof area>;
export type FeiraDaZona = NonNullable<Zona['feira']>;
export type Cercado = z.infer<typeof cercado>;
