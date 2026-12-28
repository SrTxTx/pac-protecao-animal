import type { Ponto } from '../dominio/deslocamento';
import type { Expressao, Pose } from './cachorro-poses';
import { desenharRosto } from './cachorro-rosto';
import { PELO, PELO_ESCURO, PELO_LISO, PELO_LONGE, TOM } from './pelagens';
import { capsula, circulo } from './tela-indexada';
import type { Capsula, Mascara, TelaIndexada } from './tela-indexada';

export const TAMANHO_DO_CACHORRO = { largura: 120, altura: 100 };

export interface Movimento {
  readonly respiro?: number;
  readonly abano?: number;
  readonly tremor?: number;
  readonly piscando?: boolean;
  readonly corrida?: number;
}

type Trio = Pose['dianteira'];
type Raios = readonly [number, number, number];

const RAIOS_TRASEIRA: Raios = [9, 4.6, 2.8];
const RAIOS_DIANTEIRA: Raios = [6, 3.6, 2.8];
const RECUO_LONGE = { traseira: 8, dianteira: 7 };
const FASES = { traseiraPerto: 0, dianteiraPerto: 1.4, traseiraLonge: 2.2, dianteiraLonge: 3.6 };
const PATA = { inicio: 83, sola: 89 };
const LIMIAR_RABO_ENCOLHIDO = 0.6;

const somar = ({ x, y }: Ponto, dx: number, dy: number): Ponto => ({ x: x + dx, y: y + dy });

export function desenharCachorro(tela: TelaIndexada, pose: Pose, expressao: Expressao, movimento: Movimento): void {
  const corpo = posicionarCorpo(pose, movimento);
  const perna = (trio: Trio, raios: Raios, fase: number, recuo = 0): Capsula[] => criarPerna(correr(trio, fase, movimento.corrida), raios, recuo);
  const raboEncolhido = corpo.raboEncolhido > LIMIAR_RABO_ENCOLHIDO;
  tela.limpar();
  tela.pintar(perna(corpo.traseira, RAIOS_TRASEIRA, FASES.traseiraLonge, RECUO_LONGE.traseira), PELO_LONGE);
  tela.pintar(perna(corpo.dianteira, RAIOS_DIANTEIRA, FASES.dianteiraLonge, RECUO_LONGE.dianteira), PELO_LONGE);
  tela.pintar(criarOrelha(corpo.cabeca, { x: 2, y: -7 }, corpo.orelhaLonge, 3.6), PELO_LONGE);
  if (!raboEncolhido) pintarRabo(tela, corpo, movimento.abano ?? 0, false);
  pintarTronco(tela, corpo);
  if (raboEncolhido) pintarRabo(tela, corpo, movimento.abano ?? 0, true);
  calcarPatas(tela, tela.pintar(perna(corpo.traseira, RAIOS_TRASEIRA, FASES.traseiraPerto), PELO_LISO, (_, y) => y > corpo.quadril.y + 3));
  calcarPatas(tela, tela.pintar(perna(corpo.dianteira, RAIOS_DIANTEIRA, FASES.dianteiraPerto), PELO_LISO, (_, y) => y > corpo.peito.y + 6));
  tela.pintar(criarOrelha(corpo.cabeca, { x: -4, y: -5 }, corpo.orelhaPerto, 4), PELO_ESCURO, () => true);
  desenharRosto(tela, corpo.cabeca, expressao, movimento.piscando ?? false);
}

function posicionarCorpo(pose: Pose, { tremor = 0, respiro = 0 }: Movimento): Pose {
  const mover = (ponto: Ponto): Ponto => somar(ponto, tremor, -respiro);
  return {
    ...pose,
    quadril: mover(pose.quadril), dorso: mover(pose.dorso), peito: mover(pose.peito),
    cabeca: mover(pose.cabeca), raizDoRabo: mover(pose.raizDoRabo)
  };
}

function correr([ombro, joelho, pata]: Trio, fase: number, corrida?: number): Trio {
  if (corrida === undefined) return [ombro, joelho, pata];
  const passo = Math.sin(corrida + fase) * 11;
  const elevacao = Math.max(0, Math.cos(corrida + fase)) * 7;
  return [ombro, somar(joelho, passo / 2, 0), somar(pata, passo, -elevacao)];
}

function criarPerna([ombro, joelho, pata]: Trio, [raioOmbro, raioJoelho, raioPata]: Raios, recuo: number): Capsula[] {
  const [a, b, c] = [somar(ombro, recuo, 0), somar(joelho, recuo, 0), somar(pata, recuo, 0)];
  return [capsula(a, raioOmbro, b, raioJoelho), capsula(b, raioJoelho, c, raioPata), capsula(somar(c, 0, 1), 2.6, somar(c, 4, 1.6), 2.2)];
}

function criarOrelha(cabeca: Ponto, base: Ponto, ponta: Ponto, raio: number): Capsula[] {
  return [capsula(somar(cabeca, base.x, base.y), raio, somar(cabeca, ponta.x, ponta.y), 1.2)];
}

function avancar(origem: Ponto, graus: number, distancia: number): Ponto {
  const angulo = (graus * Math.PI) / 180;
  return somar(origem, Math.cos(angulo) * distancia, Math.sin(angulo) * distancia);
}

function pintarRabo(tela: TelaIndexada, corpo: Pose, abano: number, emenda: boolean): void {
  const meio = avancar(corpo.raizDoRabo, corpo.angulosDoRabo.x + abano, 15);
  const ponta = avancar(meio, corpo.angulosDoRabo.y + abano * 2, corpo.comprimentoDaPonta);
  const rabo = tela.pintar([capsula(corpo.raizDoRabo, 4, meio, 3.6), capsula(meio, 3.6, ponta, 2.2)], PELO, () => emenda);
  tela.manchar(rabo, [circulo(ponta, 5)], TOM.CREME);
}

function pintarTronco(tela: TelaIndexada, { quadril, dorso, peito, cabeca, pelosEricados }: Pose): void {
  const focinho = somar(cabeca, 14, 4);
  const tronco = tela.pintar(
    [
      capsula(quadril, 11, dorso, 11.5), capsula(dorso, 11.5, peito, 13),
      capsula(somar(peito, 3, -3), 10.5, somar(cabeca, -3, 3), 8),
      capsula(cabeca, 10, somar(cabeca, 3, 1), 9), capsula(somar(cabeca, 6, 3), 6.5, focinho, 4.6),
      ...(pelosEricados > 0.5 ? criarPelosEricados() : [])
    ],
    PELO
  );
  tela.manchar(tronco, [capsula(somar(peito, 9, -6), 4, somar(peito, 8, 7), 6), capsula(somar(cabeca, 8, 6), 4, somar(focinho, 1, 1), 4)], TOM.CREME);
}

function criarPelosEricados(): Capsula[] {
  return [40, 44, 48, 52, 56, 60, 64, 68, 72, 76].map(x => capsula({ x, y: 38 }, 2.4, { x: x - 4, y: x > 56 ? 32 : 33.5 }, 0.5));
}

function calcarPatas(tela: TelaIndexada, perna: Mascara): void {
  tela.recolorirFaixa(perna, PATA.inicio, PATA.sola, TOM.CREME);
  tela.recolorirFaixa(perna, PATA.sola, tela.altura, TOM.CREME_SOMBRA);
}
