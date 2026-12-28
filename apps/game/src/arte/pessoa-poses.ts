import type { Gesto } from '../conteudo/esquemas';
import { percorrerCiclo } from '../dominio/ciclo-do-passo';
import type { Ponto } from '../dominio/deslocamento';
import { oscilarSemRepetir } from '../dominio/suavidade';
import { dobrarJoelho } from './membros-da-pessoa';

export interface PoseDaPessoa {
  readonly cabeca: Ponto;
  readonly ombro: Ponto;
  readonly quadril: Ponto;
  readonly joelhos: readonly [longe: Ponto, perto: Ponto];
  readonly pes: readonly [longe: Ponto, perto: Ponto];
  readonly girosDosPes: readonly [longe: number, perto: number];
  readonly cotovelo: Ponto;
  readonly cotoveloLonge: Ponto;
  readonly mao: Ponto;
  readonly maoLonge: Ponto;
}

export type GestoEmCena = Gesto | 'acenando' | 'acariciando' | 'sentadoNosPes' | 'assobiando' | 'sentindoOCoracao' | 'protegendo' | 'carregando' | 'servindo';

const p = (x: number, y: number): Ponto => ({ x, y });

const PARADA = p(0, 0);
const EM_PE: PoseDaPessoa = {
  cabeca: p(31, 11.5), ombro: p(32.5, 24), quadril: p(32.5, 39),
  joelhos: [p(34, 52.5), p(31, 52.5)], pes: [p(35.5, 67), p(30.5, 67.5)], girosDosPes: [0, 0], cotovelo: p(33.5, 32.5), cotoveloLonge: p(31.5, 32.5), mao: p(30.5, 40), maoLonge: p(28.5, 39)
};
const JOELHOS_SOLTOS = { quadril: p(33, 40.6), joelhos: [p(32, 53.4), p(29, 53.4)] } as const;

const COTOVELO_NO_ACENO = p(22.6, 30);
const ACENO = { antebraco: 10, inclinacao: -0.56, amplitude: 0.3, ritmo: 170 };

export const PONTA_DO_ACENO = { dentro: ACENO.ritmo * Math.PI * 1.5, fora: ACENO.ritmo * Math.PI * 0.5 } as const;

function erguerAMao(tempo: number): Ponto {
  const angulo = ACENO.inclinacao + Math.sin(tempo / ACENO.ritmo) * ACENO.amplitude;
  return p(COTOVELO_NO_ACENO.x + Math.sin(angulo) * ACENO.antebraco, COTOVELO_NO_ACENO.y - Math.cos(angulo) * ACENO.antebraco);
}

function balancarOAceno(tempo: number): Balanco {
  const [parada, erguida] = [erguerAMao(0), erguerAMao(tempo)];
  return { mao: p(erguida.x - parada.x, erguida.y - parada.y), cotovelo: p(Math.sin(tempo / ACENO.ritmo) * -0.5, 0), cabeca: p(0, Math.sin(tempo / (ACENO.ritmo * 2)) * 0.4) };
}

const POSES: Readonly<Record<Exclude<GestoEmCena, 'andando'>, PoseDaPessoa>> = {
  parado: EM_PE,
  acenando: { ...EM_PE, cotovelo: COTOVELO_NO_ACENO, mao: erguerAMao(0) },
  falando: { ...EM_PE, cotovelo: p(27, 32), cotoveloLonge: p(27, 33), mao: p(20, 28.5), maoLonge: p(21, 34) },
  assobiando: { ...EM_PE, cabeca: p(30, 11.5), cotovelo: p(29.5, 33), cotoveloLonge: p(29, 33), mao: p(23.5, 38), maoLonge: p(24.5, 39) },
  sentindoOCoracao: { ...EM_PE, cotovelo: p(27, 32.5), mao: p(27.5, 25.5) },
  protegendo: { ...EM_PE, ...JOELHOS_SOLTOS, cabeca: p(30, 13), ombro: p(32, 25.5), cotovelo: p(26.5, 32), cotoveloLonge: p(29, 34), mao: p(20, 27), maoLonge: p(24, 36) },
  carregando: { ...EM_PE, ...JOELHOS_SOLTOS, cabeca: p(28.5, 13.5), ombro: p(31, 25.8), cotovelo: p(31, 35.4), cotoveloLonge: p(29, 35.4), mao: p(22.4, 39.4), maoLonge: p(19, 40.2) },
  gritando: { ...EM_PE, cabeca: p(30, 11.5), cotovelo: p(25, 27), cotoveloLonge: p(24, 28), mao: p(22, 17), maoLonge: p(21, 19) },
  abaixando: {
    cabeca: p(28, 21), ombro: p(31, 33), quadril: p(35, 46.5),
    joelhos: [p(29.5, 55.5), p(26, 54)], pes: [p(36, 67), p(27, 67.5)], girosDosPes: [0, 0], cotovelo: p(29, 41), cotoveloLonge: p(27, 41), mao: p(24, 46), maoLonge: p(23, 45)
  },
  agachado: {
    cabeca: p(27, 30), ombro: p(31, 42), quadril: p(36, 55),
    joelhos: [p(27, 62), p(24, 53)], pes: [p(39, 65.4), p(25, 67.5)], girosDosPes: [-24, 0], cotovelo: p(27, 50), cotoveloLonge: p(25, 50), mao: p(21, 52), maoLonge: p(20, 53)
  },
  oferecendo: {
    cabeca: p(17.5, 36.5), ombro: p(24, 46.5), quadril: p(37, 54),
    joelhos: [p(27.5, 63), p(25, 54.5)], pes: [p(41, 65.4), p(27, 67.5)], girosDosPes: [-24, 0], cotovelo: p(23.5, 56), cotoveloLonge: p(20, 56), mao: p(18.8, 66), maoLonge: p(15, 66)
  },
  servindo: {
    cabeca: p(24, 32), ombro: p(29, 43.5), quadril: p(37, 55.5),
    joelhos: [p(27.5, 63), p(24.5, 54.5)], pes: [p(41, 65.4), p(26.5, 67.5)], girosDosPes: [-24, 0], cotovelo: p(27, 52.5), cotoveloLonge: p(28.5, 52), mao: p(17.5, 52), maoLonge: p(23.5, 53.5)
  },
  acariciando: {
    cabeca: p(25.5, 24.5), ombro: p(30, 36), quadril: p(34, 51),
    joelhos: [p(33, 65), p(24, 53)], pes: [p(45.5, 63.2), p(24.5, 67.5)], girosDosPes: [-75, 0], cotovelo: p(28, 46), cotoveloLonge: p(26, 46), mao: p(23, 50), maoLonge: p(25, 52)
  },
  sentadoNosPes: {
    cabeca: p(26.5, 33), ombro: p(31, 44.5), quadril: p(36, 59),
    joelhos: [p(25, 64), p(23, 64.5)], pes: [p(39.5, 66), p(38, 66.5)], girosDosPes: [180, 180], cotovelo: p(29, 54), cotoveloLonge: p(27, 54), mao: p(24, 59.5), maoLonge: p(26, 60)
  },
  alcancando: {
    cabeca: p(21, 17), ombro: p(26, 28.5), quadril: p(33, 41),
    joelhos: [p(39, 53), p(25, 53)], pes: [p(46, 65.6), p(22, 67.5)], girosDosPes: [-20, 0], cotovelo: p(16, 32), cotoveloLonge: p(16, 34), mao: p(7, 35), maoLonge: p(8, 38)
  }
};

type Balanco = Partial<Record<'cabeca' | 'ombro' | 'cotovelo' | 'cotoveloLonge' | 'mao' | 'maoLonge', Ponto>>;

const soltarOsBracos = (tempo: number): Balanco => ({ cabeca: p(oscilarSemRepetir(tempo, 1900) * 0.5, 0), mao: p(oscilarSemRepetir(tempo, 1500) * 0.6, 0), maoLonge: p(oscilarSemRepetir(tempo + 700, 1700) * 0.5, 0) });
const respirar = (tempo: number): number => Math.sin(tempo / 620) * 0.45;
const olharComCarinho = (tempo: number): Balanco => ({ cabeca: p(Math.sin(tempo / 1300) * 0.5, Math.sin(tempo / 850) * 0.6) });

const BALANCOS: Readonly<Record<Exclude<GestoEmCena, 'andando'>, (tempo: number) => Balanco>> = {
  parado: soltarOsBracos,
  assobiando: tempo => ({ cabeca: p(0, oscilarSemRepetir(tempo, 310) * 0.4) }),
  sentindoOCoracao: () => ({}),
  protegendo: tempo => ({ cabeca: p(oscilarSemRepetir(tempo, 900) * 0.4, 0) }),
  carregando: tempo => ({ mao: p(0, oscilarSemRepetir(tempo, 520) * 0.4), maoLonge: p(0, oscilarSemRepetir(tempo, 520) * 0.4) }),
  falando: tempo => ({ cabeca: p(0, Math.sin(tempo / 260) * 0.5), mao: p(oscilarSemRepetir(tempo, 290) * 2.2, oscilarSemRepetir(tempo + 900, 360) * 2), cotovelo: p(0, oscilarSemRepetir(tempo + 900, 360) * 0.8), maoLonge: p(oscilarSemRepetir(tempo + 400, 420), 0) }),
  gritando: tempo => ({ cabeca: p(Math.sin(tempo / 40) * 0.4, 0), mao: p(Math.sin(tempo / 55) * 0.6, 0) }),
  acenando: balancarOAceno,
  abaixando: tempo => ({ cabeca: p(oscilarSemRepetir(tempo, 700) * 0.5, 0) }),
  agachado: tempo => ({ cabeca: p(oscilarSemRepetir(tempo, 1500) * 0.5, oscilarSemRepetir(tempo, 900) * 0.4), mao: p(oscilarSemRepetir(tempo, 1100) * 0.7, 0) }),
  oferecendo: tempo => ({ mao: p(oscilarSemRepetir(tempo, 700) * 0.4, 0) }),
  servindo: tempo => ({ cabeca: p(oscilarSemRepetir(tempo, 1300) * 0.4, oscilarSemRepetir(tempo, 900) * 0.3) }),
  acariciando: olharComCarinho,
  sentadoNosPes: olharComCarinho,
  alcancando: tempo => ({ mao: p(Math.sin(tempo / 90) * 1.2, 0) })
};

export function buscarPose(gesto: GestoEmCena, tempo: number, fase: number): PoseDaPessoa {
  if (gesto === 'andando') return criarPasso(fase);
  const pose = POSES[gesto];
  const balanco = BALANCOS[gesto](tempo);
  const mover = (parte: keyof Balanco, sobe: number): Ponto => {
    const { x, y } = balanco[parte] ?? PARADA;
    return p(pose[parte].x + x, pose[parte].y + y - sobe);
  };
  const folego = respirar(tempo);
  return { ...pose, cabeca: mover('cabeca', folego), ombro: mover('ombro', folego), cotovelo: mover('cotovelo', folego), cotoveloLonge: mover('cotoveloLonge', folego), mao: mover('mao', folego / 2), maoLonge: mover('maoLonge', folego / 2) };
}

export function interpolarPoseDaPessoa(de: PoseDaPessoa, ate: PoseDaPessoa, avanco: number): PoseDaPessoa {
  const numero = (a: number, b: number): number => a + (b - a) * avanco;
  const entre = (a: Ponto, b: Ponto): Ponto => p(numero(a.x, b.x), numero(a.y, b.y));
  return {
    cabeca: entre(de.cabeca, ate.cabeca), ombro: entre(de.ombro, ate.ombro), quadril: entre(de.quadril, ate.quadril),
    joelhos: [entre(de.joelhos[0], ate.joelhos[0]), entre(de.joelhos[1], ate.joelhos[1])],
    pes: [entre(de.pes[0], ate.pes[0]), entre(de.pes[1], ate.pes[1])],
    girosDosPes: [numero(de.girosDosPes[0], ate.girosDosPes[0]), numero(de.girosDosPes[1], ate.girosDosPes[1])],
    cotovelo: entre(de.cotovelo, ate.cotovelo), cotoveloLonge: entre(de.cotoveloLonge, ate.cotoveloLonge), mao: entre(de.mao, ate.mao), maoLonge: entre(de.maoLonge, ate.maoLonge)
  };
}

export const PASSO = { metade: 8.8, apoio: 0.58 };
const ELEVACAO_DO_PE = 4.4;
const COMPRIMENTO_DO_PE = 4;
const SOBE_E_DESCE = 0.9;
const BALANCO_DO_BRACO = 6.4;
const SOLA = { longe: 67, perto: 67.5 };

function criarPasso(fase: number): PoseDaPessoa {
  const altura = Math.cos(fase * 2) * SOBE_E_DESCE;
  const quadril = p(32.4, 40.1 + altura);
  const [joelhoLonge, peLonge, giroLonge] = darPassada(fase + Math.PI, quadril, SOLA.longe);
  const [joelhoPerto, pePerto, giroPerto] = darPassada(fase, quadril, SOLA.perto);
  const balanco = Math.cos(fase - 0.25) * BALANCO_DO_BRACO;
  return {
    cabeca: p(30.4, 11.9 + altura * 0.7), ombro: p(31.8, 24.5 + altura * 0.9), quadril,
    joelhos: [joelhoLonge, joelhoPerto], pes: [peLonge, pePerto], girosDosPes: [giroLonge, giroPerto],
    ...balancarBracos(balanco, altura)
  };
}

function darPassada(fase: number, quadril: Ponto, sola: number): readonly [joelho: Ponto, pe: Ponto, giro: number] {
  const { avanco, elevacao, giro } = percorrerCiclo(fase, PASSO.apoio);
  const pe = p(33 - avanco * PASSO.metade, sola - elevacao * ELEVACAO_DO_PE - Math.max(0, -Math.sin((giro * Math.PI) / 180)) * COMPRIMENTO_DO_PE);
  return [dobrarJoelho(quadril, pe), pe, giro];
}

function balancarBracos(balanco: number, altura: number): Pick<PoseDaPessoa, 'cotovelo' | 'cotoveloLonge' | 'mao' | 'maoLonge'> {
  const subir = (avanco: number): number => altura * 0.8 - Math.max(0, -avanco) * 0.28;
  return {
    cotovelo: p(33 + balanco * 0.45, 32.8 + altura), mao: p(31 + balanco, 40.2 + subir(balanco)),
    cotoveloLonge: p(31 - balanco * 0.45, 32.8 + altura), maoLonge: p(29.5 - balanco, 39.8 + subir(-balanco))
  };
}
