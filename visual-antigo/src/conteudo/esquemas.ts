import { z } from 'zod';

const porcentagem = z.number().int().min(0).max(100);
const ponto = z.object({ x: z.number(), y: z.number() });
const area = ponto.extend({ colunas: z.number().positive(), linhas: z.number().positive() });

export const esquemaAcoes = z.array(
  z.object({
    id: z.string(),
    rotulo: z.string(),
    segura: z.boolean(),
    medo: z.number().int().min(-100).max(100),
    confianca: z.number().int().min(-100).max(100),
    usoUnico: z.boolean(),
    gesto: z.enum(['parado', 'andando', 'falando', 'gritando', 'abaixando', 'agachado', 'oferecendo', 'alcancando']),
    desafio: z.enum(['respiracao', 'voz', 'agua', 'descida']).optional(),
    desafioSobTensao: z.enum(['esquiva']).optional(),
    mensagem: z.string()
  })
);

export const esquemaSinais = z.object({
  sinalAposErro: z.string(),
  distancias: z.object({ contato: z.number().positive(), perto: z.number().positive(), longe: z.number().positive() }),
  intensidades: z.record(z.enum(['acertou', 'ajudouPouco', 'semObservar', 'longeDemais', 'pertoDemais', 'repetiu', 'insegura']), z.number().min(0)),
  efeitoDasPatinhas: z.object({ 1: z.number().positive(), 2: z.number().positive(), 3: z.number().positive() }),
  sinais: z.array(
    z.object({
      id: z.enum(['encolhido', 'orelhasBaixas', 'recuando', 'lambendoLabios', 'farejando', 'relaxado', 'rosnando']),
      sentimento: z.enum(['medo', 'ameaca', 'desconforto', 'calma']),
      rotulo: z.string(),
      medoMinimo: porcentagem,
      medoMaximo: porcentagem,
      melhoresAcoes: z.array(z.string()).min(1),
      dica: z.string(),
      pistas: z.object({ orelhas: z.string(), boca: z.string(), rabo: z.string(), corpo: z.string() })
    })
  )
});

export const esquemaPerfis = z.record(
  z.string(),
  z.object({ medoInicial: porcentagem, multiplicadores: z.record(z.string(), z.number().positive()) })
);

export const esquemaCasos = z.object({
  versaoConteudo: z.string(),
  totalPrevisto: z.number().int().positive(),
  casos: z.array(
    z.object({
      id: z.string(),
      zonaId: z.string(),
      tipo: z.number().int().min(1).max(4),
      oa: z.number().int().min(1).max(6),
      titulo: z.string(),
      animalId: z.string(),
      confiancaAlvo: porcentagem,
      abertura: z.string(),
      apoioCedo: z.string(),
      prontoParaApoio: z.string(),
      conclusao: z.string()
    })
  )
});

export const esquemaAnimais = z.array(
  z.object({
    id: z.string(),
    nome: z.string(),
    especie: z.string(),
    porte: z.enum(['pequeno', 'médio', 'grande']),
    comportamento: z.string(),
    pelagem: z.enum(['caramelo', 'preto', 'claro']),
    resumo: z.string(),
    sinais: z.array(z.string()).min(1),
    decisaoSegura: z.string(),
    historia: z.string(),
    evitou: z.string(),
    fonteCaso: z.string().min(1)
  })
);

export const esquemaZona = z.object({
  id: z.string(),
  nome: z.string(),
  colunas: z.number().int().positive(),
  linhas: z.number().int().positive(),
  inicio: ponto,
  chao: z.array(area.extend({ tipo: z.enum(['grama', 'agua', 'terra', 'calcada', 'praca', 'asfalto']) })),
  bloqueios: z.array(area),
  objetos: z.array(
    ponto.extend({
      tipo: z.enum(['igreja', 'sede', 'casaAzul', 'casaRosa', 'muro', 'coreto', 'arvore', 'banco', 'canteiro', 'poste', 'placa', 'arbusto']),
      repetir: z.number().int().positive().default(1)
    })
  ),
  coordenadora: ponto,
  placa: ponto,
  pontosDeCaso: z.array(ponto.extend({ casoId: z.string() }))
});

export type Acao = z.infer<typeof esquemaAcoes>[number];
export type Gesto = Acao['gesto'];
export type Sinal = z.infer<typeof esquemaSinais>['sinais'][number];
export type Sentimento = Sinal['sentimento'];
export type ParteDoCorpo = keyof Sinal['pistas'];
export type Caso = z.infer<typeof esquemaCasos>['casos'][number];
export type Animal = z.infer<typeof esquemaAnimais>[number];
export type Zona = z.infer<typeof esquemaZona>;
export type TipoDeChao = Zona['chao'][number]['tipo'];
export type TipoDeObjeto = Zona['objetos'][number]['tipo'];
