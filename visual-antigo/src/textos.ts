import type { ParteDoCorpo, Sentimento } from './conteudo/esquemas';
import type { Desafio, Patinhas, TipoDeDesafio } from './dominio/desafios';
import { DesafioDeAgua } from './dominio/desafios';
import type { ZonaDeDistancia } from './dominio/distancia';

export const TEXTOS = {
  titulo: 'Proteção animal em Jaraguá do Sul',
  subtitulo: 'Título do jogo em votação',
  avisoConteudo: 'Este jogo fala de animais assustados e em perigo. Não há imagens de violência e nenhum animal morre.',
  avisoPrivacidade: 'Sem conta e sem cadastro. Esta versão não envia nem grava nenhum dado seu.',
  avisoFiccao: 'Os casos são fictícios e o conteúdo ainda será validado por especialistas.',
  comecar: 'Começar',
  continuar: 'Continuar',
  fechar: 'Fechar',
  tentarDeNovo: 'Tentar de novo',
  verFicha: 'Ver a ficha',
  voltarAoMapa: 'Voltar ao mapa',
  chamarApoio: 'Chamar apoio',
  medo: 'Medo',
  confianca: 'Confiança',
  ajudouPouco: 'Ajudou pouco.',
  repetiu: 'Repetir não mudou nada. Observe o que ele mostra agora.',
  semObservar: 'Você agiu sem observar, e quase nada mudou. Veja primeiro o que ele sente.',
  longeDemais: 'De tão longe ele mal percebeu. Chegue até a distância boa.',
  pertoDemais: 'Você está perto demais. Recue até a distância boa.',
  observar: 'Observar',
  aproximar: '◀ Aproximar',
  recuar: 'Recuar ▶',
  observeOAnimal: 'O que ele sente? Observe',
  chegueNaDistanciaBoa: 'Isso mesmo. Agora chegue até a faixa verde, sem passar dela, e escolha como agir.',
  comoAgir: 'Como você age?',
  examine: 'Examine pelo menos dois pontos do cão.',
  oQueSente: 'O que ele está sentindo?',
  olheDeNovo: 'Ainda não. Medo encolhe o corpo, ameaça mostra os dentes, desconforto se afasta ou desvia o olhar.',
  voltar: 'Voltar à cena',
  catalogo: 'Catálogo',
  controles: 'Ande com as setas ou WASD. Use Z ou Enter para interagir e C para abrir o catálogo.',
  controlesDeToque: 'Ande com as setas da tela. Use A para interagir e o botão Catálogo para ver as fichas.',
  dicaCoordenadora: 'Z ou A: falar com a coordenadora',
  dicaPlaca: 'Z ou A: ler a placa',
  dicaCaso: 'Z ou A: observar o que está acontecendo',
  coordenadora: 'Coordenadora',
  placa: 'Placa',
  oQueAconteceu: 'O que aconteceu',
  equipe: 'Equipe',
  apresentacao: [
    'Que bom que você veio! Este é o seu caderno de campo. Cada animal que você ajudar ganha uma ficha nele.',
    'Leve também este rádio. Lembre: você não resolve sozinho. Você decide com segurança e chama quem sabe.',
    'Avisaram que há um cão assustado atrás de um muro, à direita da praça. Vá até lá, mas mantenha distância.'
  ],
  lembreteDoCaso: ['O cão está atrás do muro, à direita da praça. Dê tempo a ele e use o rádio na hora certa.'],
  casoResolvido: ['Você manteve a calma e chamou apoio. Foi isso que deixou o resgate seguro.'],
  textoDaPlaca: ['Ponte para a Beira do rio. Esta zona ainda está em construção.'],
  fichaDesconhecida: 'Ainda não encontrado',
  fichaDescoberta: 'Descoberta',
  fichaCompleta: 'Completa'
} as const;

export const SENTIMENTOS: Readonly<Record<Sentimento, string>> = { medo: 'Medo', ameaca: 'Ameaça', desconforto: 'Desconforto', calma: 'Calma ou curiosidade' };
export const PARTES: Readonly<Record<ParteDoCorpo, string>> = { orelhas: 'Orelhas', boca: 'Boca', rabo: 'Rabo', corpo: 'Corpo' };
export const DISTANCIAS: Readonly<Record<ZonaDeDistancia, string>> = {
  contato: 'Distância: em cima dele', perto: 'Distância: perto demais', boa: 'Distância: boa', longe: 'Distância: longe'
};

export function descreverMedo(medo: number): string {
  if (medo >= 60) return 'alto';
  return medo >= 30 ? 'médio' : 'baixo';
}

export const contarFichas = (completas: number, total: number): string => `Fichas ${completas}/${total}`;
export const descreverPatinhas = (quantidade: number): string => `Patinhas ${quantidade}`;
export const descreverGanho = (pontos: number): string => `+${pontos} de Confiança.`;
export const resumirPatinhas = (quantidade: number, maximo: number): string => `Você ganhou ${quantidade} de ${maximo} patinhas de confiança com ele.`;

export const DESAFIOS: Readonly<Record<TipoDeDesafio, { titulo: string; instrucao: string }>> = {
  respiracao: { titulo: 'Respire com calma', instrucao: 'Segure enquanto o círculo cresce. Solte enquanto ele diminui.' },
  voz: { titulo: 'Voz calma', instrucao: 'Segure para falar e solte para baixar a voz. Fique na faixa verde.' },
  agua: { titulo: 'Encha a tigela', instrucao: 'Segure para despejar. Solte quando a água ficar entre as linhas.' },
  esquiva: { titulo: 'Mantenha a calma', instrucao: 'Mova o coração com as setas ou o dedo. Desvie dos barulhos da rua.' },
  descida: { titulo: 'Abaixe-se devagar', instrucao: 'Segure para se abaixar. Solte quando o olho dele abrir.' }
};

export const RESULTADOS_DO_DESAFIO: Readonly<Record<Patinhas, { titulo: string; mensagem: string }>> = {
  1: { titulo: '1 patinha', mensagem: 'Ajudou um pouco. Da próxima vez, tente com mais calma.' },
  2: { titulo: '2 patinhas', mensagem: 'Muito bem! Ele confia mais em você.' },
  3: { titulo: '3 patinhas', mensagem: 'Perfeito! Ele confia muito mais em você.' }
};

export function orientarDesafio(desafio: Desafio): string {
  const segurar = 'Segure';
  const soltar = 'Solte';
  if (desafio.tipo === 'respiracao') return desafio.inspirando ? segurar : soltar;
  if (desafio.tipo === 'voz') return { baixa: segurar, calma: 'Voz calma', alta: soltar }[desafio.situacao];
  if (desafio.tipo === 'esquiva') return desafio.esperandoComecar ? '◀ ▲ ▼ ▶ Mova para começar' : '◀ ▲ ▼ ▶ Desvie';
  if (desafio.tipo === 'agua') return desafio.nivel >= DesafioDeAgua.FAIXA.inicio ? soltar : segurar;
  return { distraido: segurar, virando: 'Prepare-se', olhando: soltar }[desafio.atencao];
}
