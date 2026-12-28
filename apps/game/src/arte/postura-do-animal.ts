import type { Animal } from '../conteudo/esquemas';
import type { LeituraDoAnimo } from '../dominio/animo';
import type { Ponto } from '../dominio/deslocamento';
import { interpolarPose, POSES, somar } from './animal-poses';
import type { Expressao, Pose, Trio } from './animal-poses';
import { recuado } from './animal-sinais';

type Especie = Animal['especie'];

const { calmo } = POSES;
const FORCA = { soltura: 0.82, susto: 0.62, orelhasNoAlivio: 0.8 };
const LIMIAR_DO_CORPO_SOLTO = 0.35;
const LIMIAR_DO_SUSTO = 0.45;
const CABECA_NO_ALIVIO = { x: 1.5, y: -2.5, inclinacao: -4 };
const CABECA_ACOMPANHA: Ponto = { x: 3.4, y: 4.2 };
const INCLINACAO_DO_OLHAR = 9;
const ORELHAS_NA_PESSOA = { orelhaPerto: { x: -4, y: -16 }, orelhaLonge: { x: 6, y: -15 } };

const SOLTO: Readonly<Record<Especie, Pose>> = {
  Cão: { ...calmo, angulosDoRabo: { x: 208, y: 238 } },
  Gato: { ...calmo, angulosDoRabo: { x: 236, y: 268 } }
};

export function posarComAnimo(base: Pose, { soltura, susto, alivio }: LeituraDoAnimo, especie: Especie, olhar?: Ponto): Pose {
  const solta = interpolarPose(base, { ...SOLTO[especie], inclinacao: base.inclinacao * 0.4 }, soltura * FORCA.soltura);
  const aliviada = alivio ? aliviar(solta, alivio) : solta;
  const atenta = olhar ? acompanharComACabeca(aliviada, olhar) : aliviada;
  return susto > 0.01 ? encolher(atenta, susto) : atenta;
}

export function expressarComAnimo(base: Expressao, { soltura, susto }: LeituraDoAnimo): Expressao {
  if (susto > LIMIAR_DO_SUSTO) return base === 'ameaca' ? base : 'medo';
  if (soltura < LIMIAR_DO_CORPO_SOLTO || base === 'calmo') return base;
  return 'atento';
}

function aliviar(pose: Pose, alivio: number): Pose {
  const atenta = interpolarPose(pose, { ...pose, ...ORELHAS_NA_PESSOA }, alivio * FORCA.orelhasNoAlivio);
  const { x, y, inclinacao } = CABECA_NO_ALIVIO;
  return { ...atenta, cabeca: somar(atenta.cabeca, x * alivio, y * alivio), inclinacao: atenta.inclinacao + inclinacao * alivio };
}

function acompanharComACabeca(pose: Pose, { x, y }: Ponto): Pose {
  return { ...pose, cabeca: somar(pose.cabeca, x * CABECA_ACOMPANHA.x, y * CABECA_ACOMPANHA.y), inclinacao: pose.inclinacao + y * INCLINACAO_DO_OLHAR };
}

function encolher(pose: Pose, susto: number): Pose {
  const encolhida: Pose = { ...recuado, dianteira: manterPata(recuado.dianteira[0], pose.dianteira), traseira: manterPata(recuado.traseira[0], pose.traseira) };
  return interpolarPose(pose, encolhida, susto * FORCA.susto);
}

function manterPata(raiz: Ponto, [origem, joelho, pata]: Trio): Trio {
  return [raiz, somar(joelho, (raiz.x - origem.x) / 2, (raiz.y - origem.y) / 2), pata];
}
