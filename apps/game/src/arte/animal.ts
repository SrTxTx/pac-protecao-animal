import { percorrerCiclo } from '../dominio/ciclo-do-passo';
import type { Ponto } from '../dominio/deslocamento';
import { montarFisico } from './animal-fisico';
import type { CorpoDoAnimal, Fisico, Raios } from './animal-fisico';
import { enfaixarPata, marcarPernas, marcarRabo, marcarTronco, vestir } from './animal-marcas';
import { girar, somar } from './animal-poses';
import type { Expressao, Pose, Trio } from './animal-poses';
import { desenharRosto } from './animal-rosto';
import { PELO, PELO_ESCURO, PELO_LISO, PELO_LONGE, PELO_MANCHADO } from './pelagens';
import { capsula } from './tela-indexada';
import type { Capsula, Mascara, TelaIndexada, TonsDaForma } from './tela-indexada';

export const TAMANHO_DO_ANIMAL = { largura: 120, altura: 100 };

export type NomeDaPata = 'dianteiraPerto' | 'dianteiraLonge' | 'traseiraPerto' | 'traseiraLonge';

export interface Movimento {
  readonly respiro?: number;
  readonly folego?: number;
  readonly abano?: number;
  readonly abanoDaPonta?: number;
  readonly tremor?: number;
  readonly piscando?: boolean;
  readonly corrida?: number;
  readonly passada?: number;
  readonly galope?: boolean;
  readonly cabeca?: Ponto;
  readonly inclinacao?: number;
  readonly orelha?: number;
  readonly bocaFechada?: boolean;
  readonly palpebra?: number;
  readonly olhar?: number;
  readonly curvaDaPonta?: number;
  readonly pisadas?: Readonly<Record<NomeDaPata, Ponto>>;
}

type Animado = CorpoDoAnimal & { readonly fisico: Fisico };

interface Passo {
  readonly pata: NomeDaPata;
  readonly fase: number;
}

const RECUO_LONGE = { traseira: 8, dianteira: 7 };
const APOIO_NO_TROTE = 0.5;
const ELEVACAO_DO_PASSO = 0.56;
const ELEVACAO_NO_GALOPE = 0.64;
const MEIA_VOLTA_ATE_O_APOIO = Math.PI / 2;
const ALTURA_DO_PEITO_AO_RESPIRAR = 0.55;
const RAIO_DA_CURVA = 7;
const SOLA = 91;
const GIRO_DA_ORELHA_CAIDA = 0.2;
const TROTE = { traseiraPerto: 0, dianteiraPerto: 2.8, traseiraLonge: Math.PI, dianteiraLonge: Math.PI + 2.8 };
const GALOPE = { traseiraPerto: 0, dianteiraPerto: 2.6, traseiraLonge: 0.7, dianteiraLonge: 3.3 };
const BALANCO_DO_PASSO = 0.12;
const PARADA: Ponto = { x: 0, y: 0 };
const PATA_ERGUIDA = { joelho: { x: 13, y: 5 }, pata: { x: 18, y: 14 }, alturaMinima: 18 };
const LIMIAR_RABO_ENCOLHIDO = 0.6;
const LIMIAR_PELOS_ERICADOS = 0.5;
const BASE_DA_ORELHA = { perto: { x: -4, y: -5 }, longe: { x: 2, y: -7 } };

export function desenharAnimal(tela: TelaIndexada, pose: Pose, expressao: Expressao, movimento: Movimento, animal: CorpoDoAnimal): void {
  const animado: Animado = { ...animal, fisico: encherDeAr(montarFisico(animal), movimento.folego) };
  const corpo = posicionarCorpo(encurtarPescoco(pose, animado.fisico), movimento);
  const raboEncolhido = corpo.raboEncolhido > LIMIAR_RABO_ENCOLHIDO;
  tela.limpar();
  pintarPernasDeLonge(tela, corpo, movimento, animado);
  pintarOrelha(tela, corpo, animado, 'longe', PELO_LONGE);
  if (!raboEncolhido) pintarRabo(tela, corpo, movimento, animado, false);
  const tronco = pintarTronco(tela, corpo, animado.fisico);
  marcarTronco(tela, tronco, corpo, animado);
  vestir(tela, tronco, corpo, animado.visual.roupa);
  if (raboEncolhido) pintarRabo(tela, corpo, movimento, animado, true);
  pintarPernasDePerto(tela, corpo, movimento, animado);
  desenharRosto(tela, corpo, expressao, movimento, animado);
  pintarOrelha(tela, corpo, animado, 'perto', PELO_ESCURO);
}

function encherDeAr(fisico: Fisico, folego = 0): Fisico {
  return folego ? { ...fisico, peito: fisico.peito + folego * ALTURA_DO_PEITO_AO_RESPIRAR, dorso: fisico.dorso + folego } : fisico;
}

function encurtarPescoco(pose: Pose, { pescocoCurto }: Fisico): Pose {
  const { cabeca, peito } = pose;
  return { ...pose, cabeca: somar(cabeca, (peito.x - cabeca.x) * pescocoCurto, (peito.y - cabeca.y) * pescocoCurto) };
}

function posicionarCorpo(pose: Pose, { tremor = 0, respiro = 0, cabeca = PARADA, inclinacao = 0, orelha = 0, corrida = 0, passada = 0 }: Movimento): Pose {
  const balanco = Math.abs(Math.sin(corrida)) * passada * BALANCO_DO_PASSO;
  const mover = (ponto: Ponto): Ponto => somar(ponto, tremor, -respiro - balanco);
  return {
    ...pose,
    quadril: mover(pose.quadril), dorso: mover(pose.dorso), peito: mover(pose.peito),
    cabeca: somar(mover(pose.cabeca), cabeca.x, cabeca.y), inclinacao: pose.inclinacao + inclinacao, orelhaPerto: somar(pose.orelhaPerto, -orelha / 2, orelha), raizDoRabo: mover(pose.raizDoRabo)
  };
}

function pintarPernasDeLonge(tela: TelaIndexada, { traseira, dianteira }: Pose, movimento: Movimento, { fisico, visual }: Animado): void {
  const fases = movimento.galope ? GALOPE : TROTE;
  tela.pintar(criarPerna(correr(traseira, { pata: 'traseiraLonge', fase: fases.traseiraLonge }, movimento), fisico.traseira, RECUO_LONGE.traseira), PELO_LONGE);
  const apoio = visual.pataErguida ? firmarPata(dianteira) : dianteira;
  tela.pintar(criarPerna(correr(apoio, { pata: 'dianteiraLonge', fase: fases.dianteiraLonge }, movimento), fisico.dianteira, RECUO_LONGE.dianteira), PELO_LONGE);
}

function pintarPernasDePerto(tela: TelaIndexada, corpo: Pose, movimento: Movimento, { fisico, visual }: Animado): void {
  const fases = movimento.galope ? GALOPE : TROTE;
  const traseira = tela.pintar(criarPerna(correr(corpo.traseira, { pata: 'traseiraPerto', fase: fases.traseiraPerto }, movimento), fisico.traseira), PELO_LISO, (_, y) => y > corpo.quadril.y + 3);
  marcarPernas(tela, traseira, visual);
  if (visual.tresPatas) return;
  const passo = visual.pataErguida ? erguerPata(corpo.dianteira) : correr(corpo.dianteira, { pata: 'dianteiraPerto', fase: fases.dianteiraPerto }, movimento);
  const dianteira = tela.pintar(criarPerna(passo, fisico.dianteira), PELO_LISO, (_, y) => y > corpo.peito.y + 6);
  marcarPernas(tela, dianteira, visual);
  if (visual.curativo) enfaixarPata(tela, dianteira);
}

function firmarPata([ombro, joelho, pata]: Trio): Trio {
  return [ombro, { x: ombro.x - 5, y: joelho.y }, { x: ombro.x - 6, y: pata.y }];
}

function erguerPata(perna: Trio): Trio {
  const [ombro, , pata] = perna;
  if (pata.y - ombro.y < PATA_ERGUIDA.alturaMinima) return perna;
  return [ombro, somar(ombro, PATA_ERGUIDA.joelho.x, PATA_ERGUIDA.joelho.y), somar(ombro, PATA_ERGUIDA.pata.x, PATA_ERGUIDA.pata.y)];
}

function correr([ombro, joelho, pata]: Trio, { pata: nome, fase }: Passo, movimento: Movimento): Trio {
  const { x: parado, y: erguido } = movimento.pisadas?.[nome] ?? PARADA;
  const { x: passo, y: elevacao } = balancarPata(fase, movimento);
  const desvio = { x: parado + passo, y: erguido - elevacao };
  return [ombro, somar(joelho, desvio.x / 2, desvio.y * 0.45), somar(pata, desvio.x, desvio.y)];
}

function balancarPata(fase: number, { corrida, passada = 0, galope }: Movimento): Ponto {
  if (corrida === undefined) return PARADA;
  if (galope) return { x: Math.sin(corrida + fase) * passada, y: Math.max(0, Math.cos(corrida + fase)) * passada * ELEVACAO_NO_GALOPE };
  const { avanco, elevacao } = percorrerCiclo(corrida + fase - MEIA_VOLTA_ATE_O_APOIO, APOIO_NO_TROTE);
  return { x: avanco * passada, y: elevacao * passada * ELEVACAO_DO_PASSO };
}

function criarPerna([ombro, joelho, pata]: Trio, [raioOmbro, raioJoelho, raioPata]: Raios, recuo = 0): Capsula[] {
  const [a, b, c] = [somar(ombro, recuo, 0), somar(joelho, recuo, 0), somar(pata, recuo, 0)];
  return [capsula(a, raioOmbro, b, raioJoelho), capsula(b, raioJoelho, c, raioPata), capsula(somar(c, 0, 1), 2.6, somar(c, 4, 1.6), 2.2)];
}

function pintarOrelha(tela: TelaIndexada, { cabeca, inclinacao, orelhaPerto, orelhaLonge }: Pose, { especie, fisico, visual }: Animado, lado: 'perto' | 'longe', tons: TonsDaForma): void {
  const caida = visual.orelhas === 'caídas';
  const ponta = lado === 'perto' ? orelhaPerto : orelhaLonge;
  const posicionar = ({ x, y }: Ponto): Ponto => {
    const { x: dx, y: dy } = girar({ x, y }, inclinacao);
    return somar(cabeca, dx, dy);
  };
  const destino = caida ? { x: ponta.x * 0.8 - 1, y: 3 - ponta.y * 0.35 } : especie === 'Gato' ? { x: ponta.x * 0.7, y: ponta.y * 0.98 } : ponta;
  const escura = visual.marcas.some(marca => marca === 'pontas' || marca === 'manto' || marca === 'olhoManchado');
  const base = posicionar(BASE_DA_ORELHA[lado]);
  const raios = caida ? [fisico.orelha, 3] : [fisico.orelha * (lado === 'perto' ? 1 : 0.9), 1.2];
  tela.pintar([capsula(base, raios[0] ?? 0, caida ? penderOrelha(base, BASE_DA_ORELHA[lado], destino, inclinacao) : posicionar(destino), raios[1] ?? 0)], escura ? PELO_MANCHADO : tons, () => true);
}

function penderOrelha(base: Ponto, raiz: Ponto, ponta: Ponto, inclinacao: number): Ponto {
  const { x, y } = girar({ x: ponta.x - raiz.x, y: ponta.y - raiz.y }, inclinacao * GIRO_DA_ORELHA_CAIDA);
  return somar(base, x, y);
}

function avancar(origem: Ponto, graus: number, distancia: number): Ponto {
  const { x, y } = girar({ x: distancia, y: 0 }, graus);
  return somar(origem, x, y);
}

const manterAcimaDoChao = ({ x, y }: Ponto, raio: number): Ponto => ({ x, y: Math.min(y, SOLA - raio) });

function pintarRabo(tela: TelaIndexada, corpo: Pose, { abano = 0, abanoDaPonta = abano * 2, curvaDaPonta = 0 }: Movimento, { fisico, visual }: Animado, emenda: boolean): void {
  const [raiz, centro, fim] = fisico.rabo;
  const meio = manterAcimaDoChao(avancar(corpo.raizDoRabo, corpo.angulosDoRabo.x + abano, 15), centro);
  const ponta = manterAcimaDoChao(avancar(meio, corpo.angulosDoRabo.y + abanoDaPonta, corpo.comprimentoDaPonta), fim);
  const curva = curvaDaPonta ? [capsula(ponta, fim, avancar(ponta, corpo.angulosDoRabo.y + abanoDaPonta + curvaDaPonta, RAIO_DA_CURVA), fim)] : [];
  const rabo = tela.pintar([capsula(corpo.raizDoRabo, raiz, meio, centro), capsula(meio, centro, ponta, fim), ...curva], PELO, () => emenda);
  marcarRabo(tela, rabo, [corpo.raizDoRabo, meio, ponta], visual);
}

function pintarTronco(tela: TelaIndexada, { quadril, dorso, peito, cabeca, inclinacao, pelosEricados }: Pose, fisico: Fisico): Mascara {
  const naCabeca = (x: number, y: number): Ponto => {
    const giro = girar({ x, y }, inclinacao);
    return somar(cabeca, giro.x, giro.y);
  };
  const { focinho } = fisico;
  return tela.pintar(
    [
      capsula(quadril, fisico.quadril, dorso, fisico.dorso), capsula(dorso, fisico.dorso, peito, fisico.peito),
      capsula(somar(peito, 3, -3), fisico.pescoco, naCabeca(-3, 3), fisico.nuca),
      capsula(cabeca, fisico.cabeca, naCabeca(3, 1), fisico.cabeca * 0.9), capsula(naCabeca(focinho.x * 0.43, 3), fisico.raioDoFocinho, naCabeca(focinho.x, focinho.y), fisico.pontaDoFocinho),
      ...(pelosEricados > LIMIAR_PELOS_ERICADOS ? criarPelosEricados(dorso, peito) : [])
    ],
    PELO
  );
}

function criarPelosEricados(dorso: Ponto, peito: Ponto): Capsula[] {
  return [-10, -6, -2, 2, 6, 10, 14, 18, 22, 26].map(distancia => {
    const avanco = Math.max(0, Math.min(1, distancia / (peito.x - dorso.x)));
    const raiz = { x: dorso.x + distancia, y: dorso.y - 10 + (peito.y - dorso.y - 1) * avanco };
    return capsula(raiz, 2.4, somar(raiz, -4, distancia > 6 ? -6 : -4.5), 0.5);
  });
}
