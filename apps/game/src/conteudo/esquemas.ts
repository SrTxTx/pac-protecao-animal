import { z } from 'zod';
import { idDaZona } from './esquema-da-zona';

const nomeDoCenario = z.enum(['centro', 'bairro', 'trilha', 'ponte', 'galpao', 'trilhos', 'patio']);

const quemPassa = z.enum(['familia0', 'familia1', 'familia2', 'trabalhador']);
const idDoSinal = z.enum(['encolhido', 'orelhasBaixas', 'recuando', 'lambendoLabios', 'farejando', 'relaxado', 'rosnando', 'acuado']);

const identificacaoDoCaso = {
  id: z.string(),
  zonaId: idDaZona,
  cenario: nomeDoCenario,
  oa: z.number().int().min(1).max(6),
  titulo: z.string(),
  animalId: z.string(),
  convite: z.string(),
  lembrete: z.string().min(1).max(42),
  abertura: z.string(),
  conclusao: z.string(),
  objetos: z.array(z.object({ tipo: z.enum(['casinha', 'tigelaSeca', 'carro', 'corrente', 'placaDeProcura', 'ninhada', 'tigelaCheia', 'camaDePapelao']), x: z.number(), base: z.number() })).default([])
};

const decisaoFinal = {
  pergunta: z.string(),
  decisoes: z
    .array(z.object({ id: z.string(), rotulo: z.string(), certa: z.boolean(), mensagem: z.string() }))
    .refine(decisoes => decisoes.filter(({ certa }) => certa).length === 1, 'Cada caso precisa de exatamente uma decisão certa')
};

const porcentagem = z.number().int().min(0).max(100);
const ponto = z.object({ x: z.number(), y: z.number() });

const tipoDeDesafio = z.enum(['respiracao', 'voz', 'agua', 'descida', 'esquiva', 'ritmo', 'melodia', 'escudo', 'equilibrio', 'folhas']);

export const esquemaAcoes = z.array(
  z.object({
    id: z.string(),
    rotulo: z.string(),
    segura: z.boolean(),
    medo: z.number().int().min(-100).max(100),
    confianca: z.number().int().min(-100).max(100),
    usoUnico: z.boolean(),
    gesto: z.enum(['parado', 'andando', 'falando', 'gritando', 'abaixando', 'agachado', 'oferecendo', 'alcancando']),
    desafios: z.array(tipoDeDesafio).default([]),
    desafiosSobTensao: z.array(tipoDeDesafio).default([]),
    mensagem: z.string()
  })
);

const limitesDeDistancia = z.object({ contato: z.number().positive(), perto: z.number().positive(), longe: z.number().positive() });
const pistasDoCorpo = z.object({ orelhas: z.string(), boca: z.string(), rabo: z.string(), corpo: z.string() });

export const esquemaSinais = z.object({
  sinalAposErro: z.string(),
  sinalAposBeber: z.string(),
  distancias: limitesDeDistancia,
  intensidades: z.record(z.enum(['acertou', 'ajudouPouco', 'semObservar', 'longeDemais', 'pertoDemais', 'repetiu', 'insegura']), z.number().min(0)),
  efeitoDasPatinhas: z.object({ 1: z.number().positive(), 2: z.number().positive(), 3: z.number().positive() }),
  sinais: z.array(
    z.object({
      id: idDoSinal,
      sentimento: z.enum(['medo', 'ameaca', 'desconforto', 'calma']),
      rotulo: z.string(),
      medoMinimo: porcentagem,
      medoMaximo: porcentagem,
      melhoresAcoes: z.array(z.string()).min(1),
      dica: z.string(),
      pistas: pistasDoCorpo,
      pistasDoGato: pistasDoCorpo.partial().optional()
    })
  )
});

export const esquemaPerfis = z.record(
  z.string(),
  z.object({
    medoInicial: porcentagem,
    multiplicadores: z.record(z.string(), z.number().positive()),
    noLimite: z.enum(['fugiu', 'avancou']),
    distancias: limitesDeDistancia.optional(),
    sinalAposErro: idDoSinal.optional(),
    mensagens: z.record(z.string(), z.string()).default({})
  })
);

const metasDoCuidado = {
  confiancaAlvo: porcentagem,
  apoioCedo: z.string(),
  prontoParaApoio: z.string(),
  avancou: z.string().optional(),
  agua: z.object({ confiancaMinima: porcentagem, medoMaximo: porcentagem, medo: z.number().int().max(0), confianca: porcentagem })
};

const esquemaDeCuidado = z.object({ ...identificacaoDoCaso, ...metasDoCuidado, tipo: z.literal(1) });

const esquemaDeMausTratos = z.object({
  ...identificacaoDoCaso,
  ...decisaoFinal,
  tipo: z.literal(2),
  visita: z.object({ quem: quemPassa, autor: z.string(), fala: z.string() }).optional(),
  pontos: z.array(ponto.extend({ id: z.string(), rotulo: z.string(), observacao: z.string(), respostaCerta: z.enum(['sinal', 'comum']), motivo: z.string() }))
});

const esquemaDeRegistro = z.object({
  ...identificacaoDoCaso,
  ...decisaoFinal,
  tipo: z.literal(4),
  primeiroContato: z.object({ ...metasDoCuidado, abertura: z.string(), conclusao: z.string() }).optional(),
  cartoes: z.array(z.object({ id: z.string(), texto: z.string(), respostaCerta: z.enum(['anotar', 'proteger']), motivo: z.string() })),
  quemBusca: quemPassa.optional()
});

const esquemaDeRisco = z.object({
  ...identificacaoDoCaso,
  ...decisaoFinal,
  tipo: z.literal(3),
  reacao: z.object(decisaoFinal),
  leituras: z.array(idDoSinal).min(1).default(['rosnando']),
  mudouDeSinal: z.string().optional(),
  posturas: z.object({ encarando: idDoSinal, distraido: idDoSinal }).default({ encarando: 'rosnando', distraido: 'farejando' }),
  saidaDoCanto: z.number().positive().optional(),
  provocou: z.string(),
  chegada: z.string(),
  pistas: pistasDoCorpo.partial().default({}),
  raboBalancando: z.boolean().default(false),
  distracoes: z.array(z.number().int().positive()).min(1).optional(),
  quemPassa: quemPassa.optional()
});

export const esquemaCasos = z.object({
  versaoConteudo: z.string(),
  totalPrevisto: z.number().int().positive(),
  casos: z.array(z.discriminatedUnion('tipo', [esquemaDeCuidado, esquemaDeMausTratos, esquemaDeRisco, esquemaDeRegistro]))
});

const corDoPelo = z.enum(['caramelo', 'dourado', 'ruivo', 'marrom', 'preto', 'cinza', 'tigre', 'creme', 'branco', 'laranja']);
const marcaDoPelo = z.enum(['peito', 'focinho', 'patas', 'pontaDoRabo', 'barriga', 'listraNaTesta', 'manto', 'manchas', 'tigrado', 'mascara', 'pontas', 'olhoManchado']);

const visualDoAnimal = z.object({
  pelo: corDoPelo,
  marca: corDoPelo.default('creme'),
  mancha: corDoPelo.default('preto'),
  marcas: z.array(marcaDoPelo).default([]),
  olhos: z.enum(['castanhos', 'amarelos', 'verdes', 'azuis']).default('castanhos'),
  nariz: z.enum(['escuro', 'rosado']).default('escuro'),
  orelhas: z.enum(['em pé', 'caídas']).default('em pé'),
  pelagem: z.enum(['curta', 'longa']).default('curta'),
  filhote: z.boolean().default(false),
  tresPatas: z.boolean().default(false),
  umOlho: z.boolean().default(false),
  pataErguida: z.boolean().default(false),
  curativo: z.boolean().default(false),
  roupa: z.enum(['lenço vermelho', 'lenço amarelo', 'lenço rosa', 'lenço azul', 'lenço roxo', 'lenço verde', 'roupinha vermelha', 'roupinha cinza']).optional()
});

const especie = z.enum(['Cão', 'Gato']);
const porte = z.enum(['pequeno', 'médio', 'grande']);
const condicao = z.enum(['saudável', 'magro']);

const detalheNoCorpo = z.object({ pataErguida: z.boolean().optional(), curativo: z.boolean().optional() });

export const esquemaAnimais = z.array(
  z.object({
    id: z.string(),
    moradorId: z.string(),
    comportamento: z.string(),
    condicao,
    resumo: z.string(),
    sinais: z.array(z.string()).min(1),
    decisaoSegura: z.string(),
    historia: z.string(),
    evitou: z.string(),
    fonteCaso: z.string().min(1),
    acolhimento: z.string(),
    visualNoCaso: detalheNoCorpo.optional(),
    visualNoAcolhimento: detalheNoCorpo.optional(),
    carinho: z.object({ convite: z.array(z.string()).min(1), despedida: z.string() }).optional()
  })
);

export const codigoDoCuidado = z.enum(['felv', 'fiv', 'tresPatas', 'visao', 'umOlho', 'locomocao', 'especial']);

export const esquemaCuidadosDeSaude = z.record(codigoDoCuidado, z.object({ rotulo: z.string().min(1), texto: z.string().min(1) }));

export const esquemaMoradores = z.object({
  fonte: z.string(),
  consultadaEm: z.string(),
  animais: z.array(
    z.object({
      id: z.string(),
      nome: z.string(),
      especie,
      sexo: z.enum(['fêmea', 'macho']),
      idade: z.string(),
      peso: z.number().positive(),
      porte,
      condicao,
      temperamento: z.string(),
      convivio: z.enum(['carinho', 'desconfiado', 'assustado', 'temperamental', 'semContato', 'especial', 'dormindo', 'conhecendo']),
      cuidados: z.array(codigoDoCuidado).default([]),
      foto: z.string().regex(/^[a-z0-9-]+\.jpg$/).optional(),
      visual: visualDoAnimal
    })
  )
});

export type NomeDoCenario = z.infer<typeof nomeDoCenario>;
export type QuemPassa = z.infer<typeof quemPassa>;
export type Acao = z.infer<typeof esquemaAcoes>[number];
export type Gesto = Acao['gesto'];
export type Sinal = z.infer<typeof esquemaSinais>['sinais'][number];
export type Sentimento = Sinal['sentimento'];
export type ParteDoCorpo = keyof Sinal['pistas'];
export type Caso = z.infer<typeof esquemaCasos>['casos'][number];
export type CasoDeCuidado = Omit<Extract<Caso, { tipo: 1 }>, 'tipo'>;
export type CasoDeMausTratos = Extract<Caso, { tipo: 2 }>;
export type CasoDeRisco = Extract<Caso, { tipo: 3 }>;
export type CasoDeRegistro = Extract<Caso, { tipo: 4 }>;
export type CasoDeDecisao = CasoDeMausTratos | CasoDeRegistro;
export type ObjetoDoCaso = Caso['objetos'][number];
export type PontoDaCena = CasoDeMausTratos['pontos'][number];
export type Cartao = CasoDeRegistro['cartoes'][number];
export type Decisao = CasoDeDecisao['decisoes'][number];
export type Perfil = z.infer<typeof esquemaPerfis>[string];
export type PapelNoCaso = z.infer<typeof esquemaAnimais>[number];
export type Morador = z.infer<typeof esquemaMoradores>['animais'][number];
export type Animal = PapelNoCaso & Pick<Morador, 'nome' | 'especie' | 'porte' | 'visual'>;
export type Convivio = Morador['convivio'];
export type VisualDoAnimal = Animal['visual'];
export type CorDoPelo = VisualDoAnimal['pelo'];
export type MarcaDoPelo = VisualDoAnimal['marcas'][number];
