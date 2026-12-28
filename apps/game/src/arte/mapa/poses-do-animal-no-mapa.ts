import type { AtitudeDoAnimal } from '../../dominio/atitudes-do-animal';
import type { EspecieNoMapa } from '../../dominio/comportamento-do-animal';
import type { Ponto } from '../../dominio/deslocamento';
import { girar, interpolarPose, POSES, somar } from '../animal-poses';
import type { Pose, Trio } from '../animal-poses';
import { farejando } from '../animal-sinais';

type PosesDaEspecie = Readonly<Record<AtitudeDoAnimal, Pose>>;

const EIXO_DA_VIRADA = 58;
const GIRO_LONGO_DO_RABO = 100;
const FOCINHO: Readonly<Record<EspecieNoMapa, Ponto>> = { Cão: { x: 15, y: 8 }, Gato: { x: 10, y: 7 } };
const { calmo, medo, sentado, deitado, convidando } = POSES;

const p = (x: number, y: number): Ponto => ({ x, y });

const parado: Pose = { ...calmo, cabeca: p(84, 30), angulosDoRabo: p(206, 236) };
const agachado: Pose = {
  ...calmo,
  quadril: p(37, 60), dorso: p(50, 63), peito: p(65, 68), cabeca: p(87, 55), raizDoRabo: p(28, 56), angulosDoRabo: p(212, 236),
  dianteira: [p(67, 72), p(72, 82), p(80, 88)], traseira: [p(37, 64), p(47, 76), p(36, 88)]
};
const dormindo: Pose = { ...deitado, dorso: p(48, 80), cabeca: p(92, 76), orelhaPerto: p(-11, -9), orelhaLonge: p(-1, -12), raizDoRabo: p(28, 84) };
const cocando: Pose = { ...sentado, quadril: p(37, 73), peito: p(59, 54), cabeca: p(76, 37), inclinacao: 16, raizDoRabo: p(30, 82), orelhaPerto: p(-12, -9) };
const alongado: Pose = { ...convidando, quadril: p(38, 48), cabeca: p(89, 53), inclinacao: -20, dianteira: [p(66, 78), p(80, 86), p(96, 88)], angulosDoRabo: p(214, 236) };

const POSES_DO_CAO: PosesDaEspecie = {
  emPe: parado, olhando: parado, andando: { ...parado, angulosDoRabo: p(212, 240) },
  alegre: { ...calmo, cabeca: p(83, 26), angulosDoRabo: p(226, 254) },
  trotando: { ...calmo, cabeca: p(85, 27), angulosDoRabo: p(222, 246) },
  correndo: { ...calmo, quadril: p(36, 53), cabeca: p(88, 34), angulosDoRabo: p(200, 214), comprimentoDaPonta: 11, orelhaPerto: p(-13, -9), orelhaLonge: p(-3, -13) },
  farejando, convidando, espreguicando: alongado, preparando: agachado, encolhido: medo, recuando: medo,
  sentado: { ...sentado, raizDoRabo: p(31, 81), angulosDoRabo: p(186, 208) },
  cuidandoDeSi: cocando, deitado: dormindo, espiando: { ...deitado, cabeca: p(84, 67), raizDoRabo: p(28, 84) }
};

const raboBaixo = { angulosDoRabo: p(124, 176), comprimentoDaPonta: 12 };
const raboEmPe = { raizDoRabo: p(29, 45), angulosDoRabo: p(262, 292), comprimentoDaPonta: 17 };
const raboEnrolado = { raizDoRabo: p(31, 84), angulosDoRabo: p(12, -4), comprimentoDaPonta: 26, raboEncolhido: 1 };
const gatoParado: Pose = { ...calmo, cabeca: p(83, 32), ...raboBaixo };
const gatoSentado: Pose = { ...sentado, quadril: p(40, 73), peito: p(60, 53), cabeca: p(75, 29), ...raboEnrolado };
const gatoEnrolado: Pose = {
  ...deitado, quadril: p(40, 77), dorso: p(52, 74), peito: p(64, 78), cabeca: p(76, 80), inclinacao: 12, dianteira: [p(64, 82), p(66, 86), p(62, 88)], ...raboEnrolado, raizDoRabo: p(30, 82), angulosDoRabo: p(18, 2)
};
const gatoDeBrucos: Pose = { ...gatoEnrolado, cabeca: p(77, 62), inclinacao: 0, dianteira: [p(66, 82), p(72, 87), p(70, 88)] };

const POSES_DO_GATO: PosesDaEspecie = {
  emPe: gatoParado, olhando: gatoParado, andando: { ...gatoParado, angulosDoRabo: p(146, 192) },
  alegre: { ...calmo, cabeca: p(83, 28), ...raboEmPe },
  trotando: { ...calmo, cabeca: p(85, 30), ...raboEmPe, angulosDoRabo: p(250, 276) },
  correndo: { ...calmo, quadril: p(36, 54), cabeca: p(88, 38), angulosDoRabo: p(190, 204), comprimentoDaPonta: 11, orelhaPerto: p(-12, -10), orelhaLonge: p(-3, -13) },
  farejando: { ...farejando, ...raboBaixo }, convidando: { ...calmo, peito: p(67, 53), cabeca: p(90, 41), inclinacao: 14, ...raboEmPe },
  espreguicando: { ...alongado, angulosDoRabo: p(244, 270) }, preparando: { ...agachado, cabeca: p(87, 60), angulosDoRabo: p(156, 184), comprimentoDaPonta: 12 }, encolhido: medo, recuando: medo,
  sentado: gatoSentado, cuidandoDeSi: { ...gatoSentado, peito: p(59, 55), cabeca: p(76, 41), inclinacao: 30, dianteira: [p(62, 48), p(66, 70), p(67, 88)] },
  deitado: gatoEnrolado, espiando: gatoDeBrucos
};

export const POSES_NO_MAPA: Readonly<Record<EspecieNoMapa, PosesDaEspecie>> = { Cão: POSES_DO_CAO, Gato: POSES_DO_GATO };

const deslocarTrio = ([alto, meio, pata]: Trio, dx: number, dy: number): Trio => [somar(alto, dx, dy), somar(meio, dx / 2, dy / 2), pata];

export function deslocarGarupa(pose: Pose, dx: number, dy: number): Pose {
  return { ...pose, quadril: somar(pose.quadril, dx, dy), raizDoRabo: somar(pose.raizDoRabo, dx, dy), traseira: deslocarTrio(pose.traseira, dx, dy) };
}

export function deslocarPeito(pose: Pose, dx: number, dy: number): Pose {
  return { ...pose, peito: somar(pose.peito, dx, dy), cabeca: somar(pose.cabeca, dx, dy), dianteira: deslocarTrio(pose.dianteira, dx, dy) };
}

export function estreitarPose(pose: Pose, largura: number): Pose {
  const aproximar = ({ x, y }: Ponto): Ponto => p(EIXO_DA_VIRADA + (x - EIXO_DA_VIRADA) * largura, y);
  const aproximarTrio = ([alto, meio, pata]: Trio): Trio => [aproximar(alto), aproximar(meio), aproximar(pata)];
  return {
    ...pose, quadril: aproximar(pose.quadril), dorso: aproximar(pose.dorso), peito: aproximar(pose.peito), cabeca: aproximar(pose.cabeca), raizDoRabo: aproximar(pose.raizDoRabo),
    dianteira: aproximarTrio(pose.dianteira), traseira: aproximarTrio(pose.traseira)
  };
}

export function entrePoses(especie: EspecieNoMapa, de: AtitudeDoAnimal, ate: AtitudeDoAnimal, avanco: number): Pose {
  const [origem, destino] = [POSES_NO_MAPA[especie][de], POSES_NO_MAPA[especie][ate]];
  const misturada = interpolarPose(origem, destino, avanco);
  if (Math.abs(origem.angulosDoRabo.x - destino.angulosDoRabo.x) < GIRO_LONGO_DO_RABO) return misturada;
  const { angulosDoRabo, comprimentoDaPonta, raboEncolhido } = avanco < 0.6 ? origem : destino;
  return { ...misturada, angulosDoRabo, comprimentoDaPonta, raboEncolhido };
}

export function localizarBoca(atitude: AtitudeDoAnimal, especie: EspecieNoMapa): Ponto {
  const { cabeca, inclinacao } = POSES_NO_MAPA[especie][atitude];
  const { x, y } = girar(FOCINHO[especie], inclinacao);
  return somar(cabeca, x, y);
}

export function localizarColeira(atitude: AtitudeDoAnimal, especie: EspecieNoMapa): Ponto {
  const { cabeca, peito } = POSES_NO_MAPA[especie][atitude];
  return p(peito.x + (cabeca.x - peito.x) * 0.45, peito.y + (cabeca.y - peito.y) * 0.45);
}
