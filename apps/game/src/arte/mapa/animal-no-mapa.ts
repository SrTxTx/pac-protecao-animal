import { ATITUDES_DO_ANIMAL, INICIO_DA_VIRADA, INICIO_DAS_VISTAS, ORDEM_DAS_ATITUDES, QUADROS_DA_VIRADA, TOTAL_DE_QUADROS_DO_ANIMAL } from '../../dominio/atitudes-do-animal';
import type { AtitudeDoAnimal } from '../../dominio/atitudes-do-animal';
import { localizarQuadroDaVista, QUADROS_DA_VISTA, VISTAS_DESENHADAS } from '../../dominio/vistas-do-animal';
import type { PassoDaVista, VistaDesenhada } from '../../dominio/vistas-do-animal';
import { desenharAnimal, TAMANHO_DO_ANIMAL } from '../animal';
import { medirEscala } from '../animal-fisico';
import type { AnimalVisivel } from '../animal-fisico';
import type { Pose } from '../animal-poses';
import { iluminar } from '../iluminacao';
import { montarPelagem, TOM } from '../pelagens';
import { TelaColorida } from '../tela-colorida';
import { capsula, TelaIndexada } from '../tela-indexada';
import type { TonsDaForma } from '../tela-indexada';
import { desenharAnimalDeFrente } from './animal-de-frente';
import { coreografar } from './coreografia-do-animal';
import type { QuadroDaCoreografia } from './coreografia-do-animal';
import { FolhaDeQuadros } from './folha-de-quadros';
import { entrePoses, estreitarPose, POSES_NO_MAPA } from './poses-do-animal-no-mapa';

const ESCALA = 0.42;
const SUAVIDADE_DO_PORTE = 0.75;
const LARGURAS_DA_VIRADA = [0.74, 0.46] as const;
const RECORTE: TonsDaForma = { sombra: TOM.TRACO, base: TOM.TRACO, luz: TOM.TRACO };
const PELO_CLARO_DA_PATA: TonsDaForma = { sombra: TOM.BASE, base: TOM.CLARO, luz: TOM.CLARO };
const LIMITE_DO_OLHO_ASSUSTADO = 0.5;
const LUZ_DO_MAPA = { x: -0.86, y: -0.5, contorno: 1 };

export function pintarQuadrosDoAnimal(animal: AnimalVisivel): TelaColorida {
  const pintor = new PintorDeQuadros(animal);
  ORDEM_DAS_ATITUDES.forEach(atitude => pintarAtitude(pintor, atitude, animal.especie));
  LARGURAS_DA_VIRADA.slice(0, QUADROS_DA_VIRADA).forEach((largura, quadro) =>
    pintor.pintar({ pose: estreitarPose(POSES_NO_MAPA[animal.especie].emPe, largura), movimento: { bocaFechada: true } }, INICIO_DA_VIRADA + quadro));
  VISTAS_DESENHADAS.forEach(vista => pintarVista(pintor, vista));
  return pintor.folha.tela;
}

function pintarVista(pintor: PintorDeQuadros, vista: VistaDesenhada): void {
  (Object.keys(QUADROS_DA_VISTA) as PassoDaVista[]).forEach(passo => {
    for (let quadro = 0; quadro < QUADROS_DA_VISTA[passo]; quadro++) pintor.pintarDeFrente(vista, passo, quadro);
  });
}

function pintarAtitude(pintor: PintorDeQuadros, atitude: AtitudeDoAnimal, especie: AnimalVisivel['especie']): void {
  const { inicio, quadros, variacoes, mae, passagem, inicioDaPassagem } = ATITUDES_DO_ANIMAL[atitude];
  for (let variacao = 0; variacao < variacoes; variacao++)
    for (let quadro = 0; quadro < quadros; quadro++) pintor.pintar(coreografar(atitude, especie, quadro, quadros, variacao), inicio + variacao * quadros + quadro);
  for (let quadro = 0; quadro < passagem && mae; quadro++) {
    const avanco = (quadro + 1) / (passagem + 1);
    const assustado = atitude === 'encolhido' && avanco > LIMITE_DO_OLHO_ASSUSTADO;
    pintor.pintar({ pose: entrePoses(especie, mae, atitude, avanco), expressao: assustado ? 'medo' : 'atento', movimento: { bocaFechada: true } }, inicioDaPassagem + quadro);
  }
}

class PintorDeQuadros {
  readonly folha: FolhaDeQuadros;
  private readonly desenho: TelaIndexada;
  private readonly quadroPintado: TelaColorida;

  constructor(private readonly animal: AnimalVisivel) {
    const escala = ESCALA * (1 - SUAVIDADE_DO_PORTE + medirEscala(animal) * SUAVIDADE_DO_PORTE);
    this.desenho = new TelaIndexada(TAMANHO_DO_ANIMAL.largura, TAMANHO_DO_ANIMAL.altura, escala);
    this.quadroPintado = new TelaColorida(this.desenho.largura, this.desenho.altura);
    this.folha = new FolhaDeQuadros(this.desenho.largura, this.desenho.altura, TOTAL_DE_QUADROS_DO_ANIMAL);
  }

  pintar({ pose, movimento, expressao = 'calmo', pataNoRosto }: QuadroDaCoreografia, quadro: number): void {
    const { animal, desenho } = this;
    const lambendo = pataNoRosto === 'dianteira' && !animal.visual.tresPatas;
    desenharAnimal(desenho, pose, expressao, movimento, lambendo ? { ...animal, visual: { ...animal.visual, pataErguida: true } } : animal);
    if (pataNoRosto === 'traseira') this.erguerPataAteAOrelha(pose, movimento.cabeca?.y ?? 0);
    this.colar(quadro);
  }

  pintarDeFrente(vista: VistaDesenhada, passo: PassoDaVista, quadro: number): void {
    desenharAnimalDeFrente(this.desenho, this.animal, { vista, passo, fase: (quadro / QUADROS_DA_VISTA[passo]) * Math.PI * 2 });
    this.colar(INICIO_DAS_VISTAS + localizarQuadroDaVista(vista, passo, quadro));
  }

  private colar(quadro: number): void {
    this.quadroPintado.limpar();
    iluminar(this.desenho, montarPelagem(this.animal.visual), LUZ_DO_MAPA, this.quadroPintado);
    this.folha.colar(this.quadroPintado, quadro);
  }

  private erguerPataAteAOrelha({ quadril, cabeca }: Pose, sacudida: number): void {
    const coxa = { x: quadril.x + 5, y: quadril.y - 1 };
    const joelho = { x: quadril.x + 25 + sacudida, y: quadril.y - 9 - sacudida * 1.6 };
    const pata = { x: cabeca.x - 8 - sacudida * 1.4, y: cabeca.y + 4 + sacudida * 3.4 };
    const { desenho } = this;
    desenho.pintar([capsula(coxa, 6, joelho, 6.8), capsula(joelho, 6.8, pata, 6)], RECORTE);
    desenho.pintar([capsula(coxa, 7.4, joelho, 4), capsula(joelho, 4, pata, 3.4)], PELO_CLARO_DA_PATA, () => true);
  }
}
