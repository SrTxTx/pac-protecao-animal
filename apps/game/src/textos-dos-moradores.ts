import type { Aproximacao } from './conteudo/convidados';
import type { Convivio, Morador } from './conteudo/esquemas';
import type { SituacaoReal } from './conteudo/vida-real';
import type { Progresso } from './dominio/progresso';

type Nomeado = Pick<Morador, 'nome' | 'sexo'>;

export const TEXTOS_DOS_MORADORES = {
  titulo: 'Animais para resgatar',
  convite: 'No jogo, eles estão perdidos pelas quatro áreas. Ganhe a confiança de cada um e chame a equipe.',
  adotar: 'Para adotar: Fujama, (47) 3409-0290 ou WhatsApp (47) 99258-2618.',
  naoConhecido: 'Ainda não encontrado',
  marcaDeOculto: '?',
  comoDescobrir: 'Procure pela cidade',
  comoDescobrirCaso: 'Siga o rádio',
  comoAbrir: 'Escolha um animal para abrir a ficha dele.',
  voltarAoCatalogo: 'Voltar ao catálogo',
  naVidaRealCurto: 'Na vida real',
  noJogo: 'No jogo',
  creditoDaFoto: 'Foto: FUJAMA',
  cuidadoDeSaude: 'Cuidado de saúde:',
  explicacoesDeSaude: 'O que significam os cuidados de saúde',
  comoCompletar: 'Você já conhece este caso. Termine a ajuda para completar a ficha com os sinais, a decisão segura e a história.',
  pedidoDeAjuda: 'O pedido de ajuda',
  noticiaDaSede: 'O que a equipe conta na sede',
  brincar: 'Jogar a bolinha',
  chamarEquipe: 'Chamar a equipe',
  fazerCarinho: 'Fazer carinho',
  seguirParaAFeira: 'Ir para a feira',
  apresentar: 'Apresentar a uma família',
  ateLogo: 'Até logo',
  feira: 'Feira de adoção',
  dicaDaFeira: 'Z ou A: falar com a feira de adoção',
  comoFuncionaAFeira: [
    'Esta é a feira de adoção. Aqui os animais ficam em um lugar cercado, com água, sombra e a equipe sempre por perto.',
    'Ainda não chegou ninguém. Procure os animais perdidos pela cidade, ganhe a confiança deles e chame a gente pelo rádio.'
  ],
  comoAdotarNaFeira: [
    'Todos os que você ajuda a resgatar vêm para cá: gatos de um lado, cães do outro.',
    'Entre pelo portão para visitar. Se já houver uma família interessada, você pode apresentar o animal a ela.'
  ],
  esperandoNaSede: 'O cercado está cheio! Os outros esperam aqui na sede, com a equipe, e entram quando abre uma vaga.',
  naRua: 'Na rua, nunca toque em um animal que você não conhece. Quem busca é a equipe.',
  naFeira: 'Aqui a equipe acompanha tudo. Pergunte sempre antes de tocar.'
} as const;

const na = ({ sexo }: Nomeado): string => (sexo === 'fêmea' ? 'na' : 'no');
const pronome = ({ sexo }: Nomeado): string => (sexo === 'fêmea' ? 'ela' : 'ele');
const artigo = ({ sexo }: Nomeado): string => (sexo === 'fêmea' ? 'A' : 'O');
const terminacao = ({ sexo }: Nomeado): string => (sexo === 'fêmea' ? 'a' : 'o');
const dele = (morador: Nomeado): string => `d${pronome(morador)}`;
const chamar = (morador: Nomeado): string => `${artigo(morador)} ${morador.nome}`;
const chamarNoMeio = (morador: Nomeado): string => `${artigo(morador).toLowerCase()} ${morador.nome}`;

const NA_RUA: Readonly<Record<Convivio, (morador: Morador) => string>> = {
  carinho: morador => `${chamar(morador)} está perdid${terminacao(morador)}. Parece mans${terminacao(morador)}, mas ainda não conhece você. Comece de longe.`,
  conhecendo: morador => `${chamar(morador)} é filhote e está sozinh${terminacao(morador)} na rua. Filhote sente frio, fome e medo. Precisa de ajuda logo.`,
  desconfiado: morador => `${chamar(morador)} desconfia de gente. Fique de lado, espere e deixe ${pronome(morador)} escolher chegar perto.`,
  assustado: morador => `${chamar(morador)} está com muito medo da rua. Fale baixo, não corra e mantenha distância.`,
  temperamental: morador => `${chamar(morador)} avisa quando não quer contato. Rabo batendo e orelhas para trás são sinais de que já chega. Também precisa de resgate.`,
  semContato: morador => `${chamar(morador)} não gosta de toque. Dá para ajudar mesmo assim: ganhe a confiança ${dele(morador)} sem encostar.`,
  especial: morador => `${chamar(morador)} precisa de cuidados especiais. Não tente pegar: quem sabe carregar sem machucar é a equipe.`,
  dormindo: morador => `${chamar(morador)} está dormindo na rua. Não acorde: animal acordado no susto pode se defender.`
};

const NA_FEIRA: Readonly<Record<Convivio, (morador: Morador) => string>> = {
  carinho: morador => `${chamar(morador)} está em segurança e gosta de carinho. Deixe ${pronome(morador)} cheirar sua mão primeiro.`,
  conhecendo: morador => `${chamar(morador)} é filhote e ainda vai crescer. Quem adota filhote precisa pensar no tamanho que ${pronome(morador)} vai ter.`,
  desconfiado: morador => `${chamar(morador)} ainda está aprendendo a confiar. A família precisa ter paciência.`,
  assustado: morador => `${chamar(morador)} combina com uma casa calma, sem muito barulho.`,
  temperamental: morador => `${chamar(morador)} brinca quando quer. Combina com quem respeita o espaço ${dele(morador)}.`,
  semContato: morador => `${chamar(morador)} não gosta de toque. Respeitar isso também é carinho.`,
  especial: morador => `${chamar(morador)} precisa de cuidados especiais. A família aprende tudo com a equipe antes de adotar.`,
  dormindo: morador => `${chamar(morador)} descansa bastante. Combina com uma casa tranquila.`
};

export const aconselhar = (morador: Morador, naFeira: boolean): string => (naFeira ? NA_FEIRA : NA_RUA)[morador.convivio](morador);
export const descreverMorador = ({ especie, sexo, idade, peso, porte }: Morador): string => `${especie} · ${sexo} · ${idade} · ${peso.toLocaleString('pt-BR')} kg · porte ${porte}`;
export const contarConhecidos = (conhecidos: number, total: number): string => `Encontrados ${conhecidos}/${total}`;
export const contarFaltantes = (quantos: number, comoDescobrir: string): string => `${quantos === 1 ? 'Falta 1' : `Faltam ${quantos}`}. ${comoDescobrir}.`;
export const creditarFonte = (fonte: string, data: string): string => `Fotos, nomes e características: ${fonte}, consulta em ${data}. Os desenhos do jogo foram feitos a partir das fotos da FUJAMA. A situação de cada animal pode mudar.`;
export const ROTULO_DA_APROXIMACAO: Readonly<Record<Aproximacao, string>> = {
  voz: 'Falar baixo', respiracao: 'Esperar com calma', agua: 'Dar água', escudo: 'Proteger o sono', melodia: 'Assobiar baixinho', folhas: 'Levar água sem barulho'
};

const CONVITES: Readonly<Record<Aproximacao, (morador: Morador) => string>> = {
  voz: morador => `Fique onde está e fale baixinho, para ${chamarNoMeio(morador)} ouvir uma voz calma.`,
  respiracao: morador => `${chamar(morador)} está com medo. Respire devagar comigo: quando a gente se acalma, ${pronome(morador)} percebe.`,
  agua: morador => `${chamar(morador)} deve estar com sede. Encha a tigela sem derramar e deixe no chão. ${artigo(morador) === 'A' ? 'Ela' : 'Ele'} vem beber sozinh${terminacao(morador)}.`,
  escudo: morador => `${chamar(morador)} está dormindo. Mantenha o barulho longe até ${pronome(morador)} acordar sozinh${terminacao(morador)}.`,
  melodia: morador => `Não vá até ${chamarNoMeio(morador)}. Assobie baixinho e deixe ${pronome(morador)} ficar curios${terminacao(morador)}.`,
  folhas: morador => `Leve a tigela de água até perto ${dele(morador)}, sem pisar nas folhas secas. Barulho assusta ${chamarNoMeio(morador)}.`
};

const CONFIANCA_GANHA: Readonly<Record<Aproximacao, (morador: Morador) => string>> = {
  voz: morador => `${chamar(morador)} relaxou o corpo. Sua voz calma mostrou que não há perigo.`,
  respiracao: morador => `${chamar(morador)} parou de tremer. Você esperou o tempo ${dele(morador)}, sem forçar nada.`,
  agua: morador => `Água fresca e no ponto certo. ${chamar(morador)} já sabe que você quer ajudar.`,
  escudo: morador => `${chamar(morador)} dormiu bem e acordou no próprio tempo, sem susto.`,
  melodia: morador => `${chamar(morador)} levantou as orelhas e ficou olhando para você. Isso é curiosidade, não medo.`,
  folhas: morador => `Nenhum barulho! ${chamar(morador)} ficou no lugar e agora confia em você.`
};

export const convidarAAproximar = (morador: Morador, aproximacao: Aproximacao): readonly string[] => [CONVITES[aproximacao](morador)];
export const despedirDaAproximacao = (morador: Morador, aproximacao: Aproximacao): string => `${CONFIANCA_GANHA[aproximacao](morador)} Agora chame a equipe.`;
export const liberarCarinho = (morador: Morador): string => `Cheguei! ${chamar(morador)} é mans${terminacao(morador)} e está calm${terminacao(morador)}. Comigo aqui do lado, pode fazer carinho antes de ir para a feira.`;
export const convidarAoCarinho = (morador: Morador): readonly string[] => [
  `${chamar(morador)} é mans${terminacao(morador)}. Estou aqui do lado, pode fazer carinho ${na(morador)} ${morador.nome}.`,
  morador.especie === 'Gato' ? 'Gato gosta de carinho no rosto e nas costas. Evite a barriga, as patas e o rabo.' : 'Cachorro gosta de carinho no peito e nas costas. Evite passar a mão por cima da cabeça.'
];
export const despedirDoCarinho = (morador: Morador): string => `${chamar(morador)} adorou! Você parou quando ${pronome(morador)} pediu. É assim que se ganha confiança.`;
export const comemorarConfianca = (morador: Morador): string => `${chamar(morador)} brincou e agora confia em você. Não tente pegar: chame a equipe.`;
export const despedirDaRua = (morador: Morador): string =>
  `Bom trabalho! ${morador.especie === 'Gato' ? 'Gato viaja mais calmo na caixa de transporte.' : 'Coloquei a guia com calma.'} Vou levar ${chamarNoMeio(morador)} para a feira de adoção, no Centro.`;

const LUGAR_DE_CHEGADA = { feira: 'Até já, na feira!', casa: 'Boa casa nova!' } as const;
export const acenarNaDespedida = ({ nome }: Morador, destino: keyof typeof LUGAR_DE_CHEGADA): string => `Tchau, ${nome}! ${LUGAR_DE_CHEGADA[destino]}`;
export const convidarAoLance = (lance: number, total: number): string => `Z ou A: jogar a bolinha (${lance} de ${total})`;
export const BUSCANDO_A_BOLINHA = 'Olha a corrida atrás da bolinha!';
export const contarFamilias = (adotados: number): string => `Com família ${adotados}`;
export const contarResgates = (resgatados: number, total: number): string => `Resgatados ${resgatados}/${total}`;

export function dicaDoMorador({ id, nome }: Morador, progresso: Progresso): string {
  if (progresso.foiResgatado(id)) return `Z ou A: visitar ${nome}`;
  return progresso.ehAmigo(id) ? `Z ou A: chamar a equipe para ${nome}` : `Z ou A: ajudar ${nome}`;
}

const FAMILIAS: readonly ((morador: Morador) => string)[] = [
  morador => `Eu moro aqui perto e tenho um pátio fechado. Posso cuidar ${dele(morador)} todos os dias.`,
  morador => `Conversamos em casa e todos concordaram. Já temos caminha, comida e veterinário para ${pronome(morador)}.`,
  morador => `Tenho tempo e paciência. ${chamar(morador)} vai ter o tempo ${dele(morador)} para se acostumar.`
];

const NA_VIDA_REAL: Readonly<Record<SituacaoReal, (morador: Morador) => string>> = {
  procurando: morador => `De verdade, ${pronome(morador)} ainda pode estar esperando a sua.`,
  adotado: morador => `De verdade, ${pronome(morador)} também já foi adotad${terminacao(morador)}! Outros animais ainda esperam.`,
  foraDaLista: () => 'Outros animais ainda esperam uma família de verdade.'
};

export const anunciarFamilia = (morador: Morador, ordem: number, situacao: SituacaoReal): readonly string[] => [
  `Família: "${(FAMILIAS[ordem % FAMILIAS.length] ?? FAMILIAS[0])?.(morador)}"`,
  `No jogo, ${chamarNoMeio(morador)} ganhou uma família! ${NA_VIDA_REAL[situacao](morador)} ${TEXTOS_DOS_MORADORES.adotar}`
];

export function descreverSituacao(morador: Morador, progresso: Progresso): string {
  if (progresso.temFamilia(morador.id)) return '♥ Ganhou uma família';
  if (progresso.foiResgatado(morador.id)) return 'Na feira de adoção';
  return progresso.ehAmigo(morador.id) ? 'Confia em você. Chame a equipe' : 'Precisa de resgate';
}

export function explicarProximoPasso(morador: Morador, progresso: Progresso): string {
  if (progresso.foiResgatado(morador.id)) return `Próximo passo: apresente ${morador.nome} a uma família.`;
  if (progresso.ehAmigo(morador.id)) return `${chamar(morador)} já confia em você. Chame a equipe para levar ${pronome(morador)} à feira de adoção.`;
  return `Próximo passo: ganhe a confiança ${dele(morador)}. Depois a equipe leva ${chamarNoMeio(morador)} para a feira de adoção.`;
}

const NOME_DA_ESPECIE = { Cão: { fêmea: 'cadela', macho: 'cão' }, Gato: { fêmea: 'gata', macho: 'gato' } } as const;
export const descreverFoto = ({ nome, especie, sexo }: Pick<Morador, 'nome' | 'especie' | 'sexo'>): string => `Foto de ${nome}, ${NOME_DA_ESPECIE[especie][sexo]}`;
const PRONOME_DE_ABERTURA = { fêmea: 'Ela', macho: 'Ele' } as const;
const DESFECHO_REAL: Readonly<Record<SituacaoReal, (morador: Morador) => string>> = {
  procurando: ({ sexo }) => ` ${PRONOME_DE_ABERTURA[sexo]} procura uma família na página de adoção da FUJAMA.`,
  adotado: morador => ` ${contarAdocaoReal(morador)}`,
  foraDaLista: () => ''
};

export const contarAdocaoReal = (morador: Morador): string => `${PRONOME_DE_ABERTURA[morador.sexo]} já foi adotad${terminacao(morador)} e tem uma família.`;
export const apresentarAnimalDeVerdade = (morador: Morador, situacao: SituacaoReal): string =>
  `${chamar(morador)} existe de verdade: é ${morador.temperamento.toLowerCase().replace(' e com ', ' e tem ')}.${DESFECHO_REAL[situacao](morador)}`;
export function convidarAConhecer(morador: Morador, situacao: SituacaoReal): string {
  if (situacao === 'procurando') return `${chamar(morador)} também existe fora do jogo e pode estar esperando uma família. ${TEXTOS_DOS_MORADORES.adotar}`;
  return `${chamar(morador)} também existe fora do jogo. ${NA_VIDA_REAL[situacao](morador)} ${TEXTOS_DOS_MORADORES.adotar}`;
}

export function resumirVidaReal(adotados: number): string {
  if (adotados === 0) return 'Na vida real, estes animais já foram resgatados e esperam uma família na FUJAMA.';
  const comFamilia = adotados === 1 ? 'Um deles já foi adotado' : `${adotados} deles já foram adotados`;
  return `Na vida real, estes animais já foram resgatados. ${comFamilia}, e outros ainda esperam uma família na FUJAMA.`;
}
export const nomearItemDoCatalogo = (nome: string, situacao: string): string => `${nome}, ${situacao}. Abrir a ficha`;

export function contarOndeEsta(morador: Morador, progresso: Progresso): string {
  if (progresso.temFamilia(morador.id)) return `No jogo, ${chamarNoMeio(morador)} já vive com uma família.`;
  if (progresso.foiResgatado(morador.id)) return `No jogo, ${chamarNoMeio(morador)} está na feira de adoção, no Centro, à espera de uma família.`;
  const confia = progresso.ehAmigo(morador.id) ? ' e já confia em você' : '';
  return `No jogo, ${chamarNoMeio(morador)} ainda está na rua${confia}. Quem busca é a equipe.`;
}

const GUARDA_RESPONSAVEL = {
  especial: 'Guarda responsável: antes de adotar, converse com a equipe sobre veterinário, remédios e os cuidados de todo dia.',
  filhote: 'Guarda responsável: filhote cresce. Adotar é cuidar por muitos anos, com vacina, castração e paciência.',
  Gato: 'Guarda responsável: gato fica seguro dentro de casa, com tela nas janelas, vacina e castração em dia.',
  Cão: 'Guarda responsável: cão precisa de um lugar seguro, sem acesso à rua, passeio com guia, vacina, castração e companhia todos os dias.'
} as const;

export function ensinarGuardaResponsavel({ especie, cuidados, visual }: Pick<Morador, 'especie' | 'cuidados' | 'visual'>): string {
  if (cuidados.length > 0) return GUARDA_RESPONSAVEL.especial;
  return GUARDA_RESPONSAVEL[visual.filhote ? 'filhote' : especie];
}
