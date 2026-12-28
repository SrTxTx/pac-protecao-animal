import { dobrarArticulacao } from '../dominio/articulacao';
import type { Ponto } from '../dominio/deslocamento';
import type { PoseDaPessoa } from './pessoa-poses';

const BRACO = { superior: 11, inferior: 12, dobra: -1 } as const;
const ALCANCE = BRACO.superior + BRACO.inferior - 1;
const INCLINACAO_MAXIMA = 0.96;
const PASSOS_DA_BUSCA = 9;
const QUADRIL_AVANCA_ATE = 5;
const CABECA_ACOMPANHA = 0.4;

const entre = (de: Ponto, ate: Ponto, avanco: number): Ponto => ({ x: de.x + (ate.x - de.x) * avanco, y: de.y + (ate.y - de.y) * avanco });
const medir = (de: Ponto, ate: Ponto): number => Math.hypot(ate.x - de.x, ate.y - de.y);

export function alcancarCom(pose: PoseDaPessoa, destino: Ponto): PoseDaPessoa {
  const curvada = inclinarAte(pose, destino);
  const { ombro, cabeca, quadril } = curvada;
  const avanco = Math.min(QUADRIL_AVANCA_ATE, Math.max(0, medir(ombro, destino) - ALCANCE));
  const levar = ({ x, y }: Ponto): Ponto => ({ x: x - avanco, y });
  const ombroPerto = levar(ombro);
  const mao = entre(ombroPerto, destino, Math.min(1, ALCANCE / (medir(ombroPerto, destino) || 1)));
  return {
    ...pose, ombro: ombroPerto, cabeca: levar(cabeca), quadril: levar(quadril), mao,
    cotovelo: dobrarArticulacao(ombroPerto, mao, BRACO), cotoveloLonge: dobrarArticulacao(ombroPerto, pose.maoLonge, BRACO)
  };
}

function inclinarAte(pose: PoseDaPessoa, destino: Ponto): PoseDaPessoa {
  const { ombro, quadril } = pose;
  const inclinacaoAtual = Math.atan2(quadril.x - ombro.x, quadril.y - ombro.y);
  let [curvaMenor, curvaMaior] = [0, Math.max(0, INCLINACAO_MAXIMA - inclinacaoAtual)];
  if (medir(ombro, destino) <= ALCANCE) return pose;
  for (let passo = 0; passo < PASSOS_DA_BUSCA; passo++) {
    const meio = (curvaMenor + curvaMaior) / 2;
    if (medir(curvarTronco(pose, meio).ombro, destino) > ALCANCE) curvaMenor = meio;
    else curvaMaior = meio;
  }
  return curvarTronco(pose, curvaMaior);
}

function curvarTronco(pose: PoseDaPessoa, curva: number): PoseDaPessoa {
  const ombro = girarEmTorno(pose.quadril, pose.ombro, curva);
  const cabeca = girarEmTorno(pose.ombro, pose.cabeca, curva * CABECA_ACOMPANHA);
  return { ...pose, ombro, cabeca: { x: cabeca.x + ombro.x - pose.ombro.x, y: cabeca.y + ombro.y - pose.ombro.y } };
}

function girarEmTorno(centro: Ponto, ponto: Ponto, angulo: number): Ponto {
  const [dx, dy] = [ponto.x - centro.x, ponto.y - centro.y];
  return { x: centro.x + dx * Math.cos(angulo) + dy * Math.sin(angulo), y: centro.y + dy * Math.cos(angulo) - dx * Math.sin(angulo) };
}
