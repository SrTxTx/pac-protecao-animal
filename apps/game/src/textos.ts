import type { ParteDoCorpo, Sentimento } from './conteudo/esquemas';
import type { Desafio, Patinhas, TipoDeDesafio } from './dominio/desafios';
import { DesafioDeAgua } from './dominio/desafios';
import type { DesafioDeCarinho, EspecieAcariciada } from './dominio/carinho';
import type { Sentido } from './dominio/comando';
import type { ZonaDeDistancia } from './dominio/distancia';
import type { Preferencias } from './dominio/preferencias';
import type { AtencaoDoAnimal } from './dominio/recuo-seguro';
import type { FaixaEtaria } from '../../../packages/shared/src/evento-de-aprendizagem';
import type { ResumoDoTema, Tema } from './dominio/relatorio';

export const TEXTOS = {
  titulo: 'Guardiões de Quatro Patas',
  subtitulo: 'Um jogo sobre proteção animal em Jaraguá do Sul',
  avisoConteudo: 'Este jogo fala de animais assustados e em perigo. Não há imagens de violência e nenhum animal morre.',
  avisoPrivacidade: 'Sem conta e sem cadastro. A partida fica guardada só neste navegador, sem nenhum dado seu.',
  nadaEnviado: 'Nada do que você faz aqui é enviado.',
  avisoEstatisticas: 'O jogo pode enviar as suas respostas, sem dizer quem você é, para mostrar o que as pessoas mais erram.',
  oQueVai: 'Vão só a resposta, o tempo que você levou e a idade, se você contar. Nome e e-mail o jogo nem pergunta.',
  suaIdade: 'Sua idade (só se quiser)',
  avisoSemGuarda: 'Sem conta e sem cadastro. Este navegador não deixa guardar a partida: ao fechar a página, ela se perde.',
  avisoDeRecomeco: 'A partida guardada neste navegador será apagada: fichas, patinhas, resgates, famílias e relatório. Não dá para desfazer.',
  comecarDeNovo: 'Começar de novo',
  manterPartida: 'Manter a partida',
  apagarPartida: 'Apagar e começar',
  avisoFiccao: 'Os animais do jogo existem de verdade. Eles já foram resgatados, estão em segurança, e muitos ainda procuram uma família na FUJAMA. Os casos que você vai viver foram criados para o jogo.',
  comecar: 'Começar',
  continuar: 'Continuar',
  fechar: 'Fechar',
  tentarDeNovo: 'Tentar de novo',
  foiBeber: 'O animal veio beber por conta própria. Você não foi até lá: a escolha de chegar foi dele.',
  verFicha: 'Ver a ficha',
  voltarAoMapa: 'Voltar ao mapa',
  chamarApoio: 'Chamar apoio',
  medo: 'Medo',
  confianca: 'Confiança',
  ajudouPouco: 'Ajudou pouco.',
  repetiu: 'Repetir não mudou nada. Observe o que o animal mostra agora.',
  semObservar: 'Você agiu sem observar, e quase nada mudou. Veja primeiro o que o animal sente.',
  longeDemais: 'De tão longe o animal mal percebeu. Chegue até a distância boa.',
  pertoDemais: 'Você está perto demais. Recue até a distância boa.',
  observar: 'Observar',
  aproximar: '◀ Aproximar',
  recuar: 'Recuar ▶',
  observeOAnimal: 'O que o animal sente? Observe',
  chegueNaDistanciaBoa: 'Isso mesmo. Agora chegue até a faixa verde, sem passar dela, e escolha como agir.',
  comoAgir: 'Como você age?',
  examine: 'Examine pelo menos dois pontos do animal.',
  oQueSente: 'O que o animal está sentindo?',
  olheDeNovo: 'Ainda não. Medo encolhe o corpo, ameaça mostra os dentes, desconforto se afasta ou desvia o olhar.',
  alerta: 'Alerta',
  afastamento: 'Distância',
  comoRecuar: 'Recue só quando o cão desviar o olhar. Se o cão encarar, pare e espere. Não corra.',
  voltar: 'Voltar à cena',
  anotar: '◀ Anotar',
  proteger: 'Não expor ▶',
  arrasteOCartao: 'Arraste o cartão, use as setas ou toque em um dos lados.',
  cadernoPronto: 'Caderno completo',
  examineACena: 'Toque nos pontos da cena. O que mostra que o animal precisa de ajuda?',
  ehSinalOuNao: 'Isso mostra que o animal está sendo malcuidado?',
  ehSinal: 'É um sinal',
  naoEhSinal: 'Não é um sinal',
  penseDeNovo: 'Pense de novo.',
  cenaExaminada: 'Cena examinada',
  escolhaOQueFazer: 'Escolha o que é mais seguro para as pessoas e para o animal.',
  seloGanho: 'Você concluiu os três casos desta zona com a decisão segura.',
  proximaZona: 'Você concluiu os 12 casos da cidade! Veja como os animais estão agora.',
  seloFinal: 'Selo final da cidade',
  seloFinalGanho: 'Você concluiu os 12 casos com a decisão segura. Nenhum deles foi resolvido sozinho: você observou, manteve distância e chamou quem sabe.',
  aindaHaPerdidos: 'Ainda há animais perdidos pela cidade. Volte ao mapa quando quiser.',
  todosResgatados: 'Todos os animais perdidos já foram resgatados!',
  relatorio: 'O que você aprendeu',
  comoLerORelatorio: 'Aqui aparece quantas vezes você acertou de primeira. Errar também ensina: você tentou de novo até achar a resposta segura.',
  semRespostas: 'Ainda sem respostas',
  casos: 'Casos',
  comoAjudar: 'Como ajudar de verdade',
  animaisDeVerdade: 'Os 12 animais dos casos existem de verdade. Eles estão em segurança com a FUJAMA e podem estar esperando uma família. O que você viu aqui só aconteceu no jogo.',
  avisoDoCanal: 'O jogo não recebe denúncias. Peça a um adulto para fazer o contato.',
  apontarACamera: 'Aponte a câmera do celular ou toque no link:',
  outrasFormas: 'Outras formas de ajudar',
  verRelatorio: 'Ver o relatório',
  verComoAjudar: 'Como ajudar',
  reverEncerramento: 'Rever o encerramento',
  agoraNao: 'Agora não',
  convidarParaRever: 'Você concluiu os 12 casos! Quer rever como os animais estão, o seu relatório e as formas de ajudar?',
  mapa: 'Mapa da cidade',
  comoMudarDeArea: 'Siga pelas avenidas até a borda para mudar de área. Os pontos rosa, no Centro, são a feira de adoção.',
  voceEstaAqui: 'Você está aqui',
  marcaDoProximoCaso: 'A marca amarela mostra o próximo caso.',
  proximoCasoAqui: 'Próximo caso aqui',
  preparandoArea: 'Chegando...',
  tratadora: 'Equipe de resgate',
  radio: 'Rádio',
  catalogo: 'Catálogo',
  pausa: 'Pausa',
  voltarAoJogo: 'Voltar ao jogo',
  opcoes: 'Opções',
  sobreAsOpcoes: 'A mudança vale na hora e fica guardada neste navegador.',
  pronto: 'Pronto',
  voltarAoMenu: 'Voltar',
  sairAgora: 'Sair desta cena?',
  avisoDeSaida: 'Esta cena volta ao começo na próxima vez. As fichas, as patinhas e os resgates que você já tem continuam guardados.',
  ficarAqui: 'Ficar aqui',
  correr: 'Correr',
  controles: 'Ande com as setas ou WASD e segure Shift para correr. Use Z ou Enter para interagir, P para pausar e M para o mapa.',
  controlesDeToque: 'Ande com as setas da tela e toque em Correr para ir mais rápido. Use A para interagir e os botões Mapa e Pausa no alto.',
  dicaCoordenadora: 'Z ou A: falar com a equipe',
  dicaLugar: 'Z ou A: ver o lugar',
  dicaAcolhido: 'Z ou A: ver como está',
  dicaCaso: 'Z ou A: observar o que está acontecendo',
  coordenadora: 'Coordenadora',
  oQueAconteceu: 'O que aconteceu',
  equipe: 'Equipe',
  apresentacao: [
    'Que bom que você veio! Este é o seu caderno de campo. Cada animal que você ajudar ganha uma ficha nele.',
    'Leve também este rádio. Lembre: você não resolve sozinho. Você decide com segurança e chama quem sabe.',
    'Há 51 animais perdidos pela cidade, mansos ou não, e todos precisam de resgate. Ganhe a confiança de cada um de longe e chame a equipe. Nós levamos todos para a feira de adoção, aqui do lado.',
    'Mas primeiro: há um cão assustado atrás de um muro, do outro lado da avenida, depois das casas. Vá até lá, mas mantenha distância.'
  ],
  zonaConcluida: ['Você ajudou o Maskara, a Marisa e o Kibe sem se arriscar. O selo do Centro é seu!', 'Visite os três aqui do lado da sede: a Marisa adora carinho. Depois, ajude a resgatar os animais perdidos e visite todos na feira de adoção.'],
  fichaDescoberta: 'Descoberta',
  fichaCompleta: 'Completa'
} as const;

export const SENTIMENTOS: Readonly<Record<Sentimento, string>> = { medo: 'Medo', ameaca: 'Ameaça', desconforto: 'Desconforto', calma: 'Calma ou curiosidade' };
export const PARTES: Readonly<Record<ParteDoCorpo, string>> = { orelhas: 'Orelhas', boca: 'Boca', rabo: 'Rabo', corpo: 'Corpo' };
export const DISTANCIAS: Readonly<Record<ZonaDeDistancia, string>> = {
  contato: 'Distância: em cima do animal', perto: 'Distância: perto demais', boa: 'Distância: boa', longe: 'Distância: longe'
};

export const ORIENTACOES_DO_RECUO: Readonly<Record<AtencaoDoAnimal, string>> = { encarando: 'Pare!', distraido: 'Agora: recue', virando: 'Vai olhar...' };
const ATENCOES: Readonly<Record<AtencaoDoAnimal, string>> = { encarando: 'está encarando você', distraido: 'desviou o olhar', virando: 'vai olhar de novo' };
export const descreverAtencao = (nome: string, atencao: AtencaoDoAnimal): string => `${nome} ${ATENCOES[atencao]}`;
export const resumirCalma = (patinhas: Patinhas): string => `Você saiu com calma e ganhou ${contar(patinhas, 'patinha', 'patinhas')}.`;
export const convidarParaZona = (zona: string): string => `Há casos novos em outra área: ${zona}. Abra o Mapa e siga pela avenida.`;
export const descreverObjetivo = (lembrete: string, outraArea?: string): string => (outraArea ? `Vá para: ${outraArea}. ${lembrete}` : lembrete);

export function descreverMedo(medo: number): string {
  if (medo >= 60) return 'alto';
  return medo >= 30 ? 'médio' : 'baixo';
}

const contar = (quantidade: number, singular: string, plural: string): string => `${quantidade} ${quantidade === 1 ? singular : plural}`;
export const contarFichas = (completas: number, total: number): string => `Fichas ${completas}/${total}`;
export const resumirAndamento = (zona: string, fichas: number, resgatados: number): string =>
  `${zona} · ${contar(fichas, 'ficha completa', 'fichas completas')} · ${contar(resgatados, 'animal resgatado', 'animais resgatados')}`;
export const resumirPartida = (zona: string, fichas: number, resgatados: number): string => `Partida guardada: ${resumirAndamento(zona, fichas, resgatados)}`;

export const TITULOS_DAS_OPCOES: Readonly<Record<keyof Preferencias, string>> = {
  tamanhoDoTexto: 'Tamanho do texto', velocidadeDoTexto: 'Velocidade das falas', movimento: 'Movimento na tela', som: 'Som', estatisticas: 'Ajudar com as suas respostas'
};
export const ROTULOS_DAS_OPCOES: { readonly [Nome in keyof Preferencias]: Readonly<Record<Preferencias[Nome], string>> } = {
  tamanhoDoTexto: { normal: 'Normal', grande: 'Grande', enorme: 'Muito grande' },
  velocidadeDoTexto: { devagar: 'Devagar', normal: 'Normal', naHora: 'Na hora' },
  movimento: { aparelho: 'Como no aparelho', reduzido: 'Menos movimento' },
  som: { ligado: 'Ligado', semMusica: 'Sem música', desligado: 'Sem som' },
  estatisticas: { enviar: 'Enviar', naoEnviar: 'Não enviar' }
};
export const IDADES: readonly { readonly valor: FaixaEtaria | null; readonly rotulo: string }[] = [
  { valor: null, rotulo: 'Não dizer' }, { valor: 'de12a14', rotulo: '12 a 14' }, { valor: 'de15a17', rotulo: '15 a 17' }, { valor: 'adulto', rotulo: '18 ou mais' }
];
export const contarCartoes = (atual: number, total: number): string => `Caderno de campo: cartão ${atual} de ${total}`;
export const contarPontos = (examinados: number, total: number): string => `Pontos examinados: ${examinados} de ${total}`;
export const TEMAS_DO_RELATORIO: Readonly<Record<Tema, { nome: string; lembrete: string }>> = {
  sinais: { nome: 'Ler o corpo do animal', lembrete: 'Quando os sinais se misturam, vale o mais perigoso.' },
  calma: { nome: 'Manter distância e calma', lembrete: 'Pare, espere e recue devagar. Quem se aproxima é o animal.' },
  mausTratos: { nome: 'Reconhecer maus-tratos', lembrete: 'Olhe comida, água, abrigo e o corpo. Um cuidado certo não apaga os outros.' },
  registro: { nome: 'Registrar sem expor', lembrete: 'Anote o animal e o bairro. Guarde nomes, telefones e endereços.' },
  decisao: { nome: 'Escolher o que fazer', lembrete: 'Não confronte e não publique. Avise o canal oficial, com um adulto.' }
};
export const contarAcertos = ({ dePrimeira, total }: ResumoDoTema): string => (total ? `${dePrimeira} de ${total} de primeira` : TEXTOS.semRespostas);
export const descreverTotalDoRelatorio = (total: number): string => `de ${contar(total, 'resposta', 'respostas')} de primeira`;
export const DESCRICOES_DO_MENU: Readonly<Record<string, string>> = {
  [TEXTOS.catalogo]: 'Fichas dos casos e dos animais que você encontrou',
  [TEXTOS.relatorio]: 'Seus acertos de primeira, tema por tema',
  [TEXTOS.opcoes]: 'Som, tamanho do texto e movimento',
  [TEXTOS.comoAjudar]: 'Telefones e contatos da FUJAMA',
  [TEXTOS.voltarAoMapa]: 'Sair desta cena e voltar à cidade'
};
export const ROTULOS_DO_ANDAMENTO = { zona: 'Área', fichas: 'Fichas completas', patinhas: 'Patinhas', resgatados: 'Resgatados' } as const;
export const avisarConferencia = (data: string): string => `Contatos conferidos no site da prefeitura em ${data}. Eles podem mudar: confira na página antes de usar.`;
export const contarConquistas = (casos: number, patinhas: number, resgatados: number, comFamilia: number): readonly string[] => [
  contar(casos, 'caso concluído', 'casos concluídos'), contar(patinhas, 'patinha', 'patinhas'), contar(resgatados, 'animal resgatado', 'animais resgatados'), `${comFamilia} com família`
];
export const juntarNomes = (nomes: readonly string[]): string => new Intl.ListFormat('pt-BR').format(nomes);
export const nomearSelo = (zona: string): string => `Selo da zona ${zona}`;
export const descreverPatinhas = (quantidade: number): string => `Patinhas ${quantidade}`;
export const descreverGanho = (pontos: number): string => `+${pontos} de Confiança.`;
export const resumirPatinhas = (quantidade: number, maximo: number): string => `Você ganhou ${quantidade} de ${maximo} patinhas de confiança.`;

export const DESAFIOS: Readonly<Record<TipoDeDesafio, { titulo: string; instrucao: string }>> = {
  respiracao: { titulo: 'Respire com calma', instrucao: 'Segure enquanto o círculo cresce. Solte enquanto ele diminui.' },
  voz: { titulo: 'Voz calma', instrucao: 'Segure para falar e solte para baixar a voz. Fique na faixa verde.' },
  agua: { titulo: 'Encha a tigela', instrucao: 'Segure para despejar. Solte quando a água ficar entre as linhas.' },
  esquiva: { titulo: 'Mantenha a calma', instrucao: 'Mova o coração com as setas ou o dedo. Desvie dos barulhos da rua.' },
  descida: { titulo: 'Abaixe-se devagar', instrucao: 'Segure para se abaixar. Solte quando o olho do animal abrir.' },
  ritmo: { titulo: 'No ritmo do coração', instrucao: 'Aperte quando cada batida chegar à faixa clara.' },
  melodia: { titulo: 'Assobio calmo', instrucao: 'Veja as setas acenderem e repita na mesma ordem.' },
  escudo: { titulo: 'Proteja o sossego', instrucao: 'Vire o escudo para o lado de onde vem cada barulho.' },
  equilibrio: { titulo: 'Fique firme', instrucao: 'O vento balança você. Use as setas para ficar na faixa verde.' },
  folhas: { titulo: 'Sem fazer barulho', instrucao: 'Leve a tigela até o lado verde. Não pise nas folhas secas.' },
  carinho: { titulo: 'Carinho com respeito', instrucao: 'Primeiro, deixe cheirar sua mão. Depois, segure peito ou costas para fazer carinho. Solte quando pedir pausa.' }
};

export const RESULTADOS_DO_DESAFIO: Readonly<Record<Patinhas, { titulo: string; mensagem: string }>> = {
  1: { titulo: '1 patinha', mensagem: 'Ajudou um pouco. Da próxima vez, tente com mais calma.' },
  2: { titulo: '2 patinhas', mensagem: 'Muito bem! O animal confia mais em você.' },
  3: { titulo: '3 patinhas', mensagem: 'Perfeito! O animal confia muito mais em você.' }
};

export const LICOES_DO_DESAFIO: Readonly<Record<TipoDeDesafio, string>> = {
  respiracao: 'Respirar fundo deixa seus gestos mais lentos. O animal percebe a sua calma.',
  voz: 'Fale baixo e devagar. Grito assusta até animal manso.',
  agua: 'Deixe a água no chão, afaste-se e espere. Não empurre a tigela para perto dele.',
  esquiva: 'Buzina, fogos e gritaria aumentam o medo. Diminuir o barulho já ajuda.',
  descida: 'Abaixar de lado, sem encarar, assusta menos do que chegar de pé.',
  ritmo: 'Pressa assusta. Deixe o animal decidir quando chegar perto.',
  melodia: 'Som baixo e repetido pode acalmar. Se ele se encolher, pare.',
  escudo: 'Muita gente em volta assusta. Peça espaço para o animal.',
  equilibrio: 'Movimento brusco parece ameaça. Fique firme, com as mãos à vista.',
  folhas: 'Ande devagar e nunca chegue por trás. Ele precisa ver você.',
  carinho: 'Peça ao responsável, deixe cheirar sua mão e pare quando ele se afastar.'
};
export const TITULO_DA_LICAO = 'Na vida real';

const PARTES_BOAS: Readonly<Record<EspecieAcariciada, string>> = { Cão: 'peito ou costas', Gato: 'rosto ou costas' };
export const LUGARES_DO_CARINHO: Readonly<Record<EspecieAcariciada, Readonly<Record<Sentido, string>>>> = {
  Cão: { esquerda: 'Costas', cima: 'Cabeça', baixo: 'Peito', direita: 'Focinho' },
  Gato: { esquerda: 'Costas', cima: 'Rosto', baixo: 'Barriga', direita: 'Focinho' }
};
export const instruirDesafio = (tipo: TipoDeDesafio, especie: EspecieAcariciada): string =>
  tipo === 'carinho' && especie === 'Gato' ? 'Primeiro, deixe cheirar sua mão. Depois, segure rosto ou costas para fazer carinho. Solte quando pedir pausa.' : DESAFIOS[tipo].instrucao;

function orientarCarinho({ especie, humor, reacao, fazendoCarinho }: DesafioDeCarinho): string {
  if (humor === 'cheirando') return reacao === 'cheira' ? 'Está cheirando sua mão...' : 'Segure ▶ para mostrar a mão';
  if (humor === 'pausa') return reacao ? 'Pausa! Solte para afastar a mão' : 'Muito bem, espere...';
  if (reacao === 'incomoda') return `Aí não. Tente ${PARTES_BOAS[especie]}`;
  return fazendoCarinho ? 'Está gostando!' : `Segure ${PARTES_BOAS[especie]}`;
}

export function orientarDesafio(desafio: Desafio): string {
  const segurar = 'Segure';
  const soltar = 'Solte';
  if (desafio.tipo === 'respiracao') return desafio.inspirando ? segurar : soltar;
  if (desafio.tipo === 'voz') return { baixa: segurar, calma: 'Voz calma', alta: soltar }[desafio.situacao];
  if (desafio.tipo === 'esquiva') return desafio.esperandoComecar ? '◀ ▲ ▼ ▶ Mova para começar' : '◀ ▲ ▼ ▶ Desvie';
  if (desafio.tipo === 'folhas') return desafio.esperandoComecar ? '◀ ▲ ▼ ▶ Mova para começar' : '◀ ▲ ▼ ▶ Leve a tigela';
  if (desafio.tipo === 'ritmo') return desafio.esperandoComecar ? 'Aperte para começar' : 'Aperte na batida';
  if (desafio.tipo === 'melodia') return desafio.ouvindo ? 'Preste atenção...' : 'Sua vez!';
  if (desafio.tipo === 'escudo') return desafio.esperandoComecar ? 'Aperte uma seta para começar' : 'Vire o escudo!';
  if (desafio.tipo === 'equilibrio') return desafio.esperandoComecar ? 'Aperte uma seta para começar' : desafio.firme ? 'Firme!' : 'Volte para o meio!';
  if (desafio.tipo === 'carinho') return orientarCarinho(desafio);
  if (desafio.tipo === 'agua') return desafio.nivel >= DesafioDeAgua.FAIXA.inicio ? soltar : segurar;
  return { distraido: segurar, virando: 'Prepare-se', olhando: soltar }[desafio.atencao];
}
