import type { Animal } from '../conteudo/esquemas';
import type { Patinhas } from '../dominio/desafios';
import { subirEDescer } from '../dominio/suavidade';
import type { Movimento } from './animal';
import { interpolarPose, POSES } from './animal-poses';
import type { Expressao, Pose } from './animal-poses';

export interface TrechoDaComemoracao {
  readonly pose: Pose;
  readonly duracao: number;
  readonly expressao: Expressao;
  mover(tempo: number, avanco: number): Movimento;
}

interface QuemComemora {
  readonly especie: Animal['especie'];
  readonly tranquilo: boolean;
}

const { calmo, sentado, convidando, medo } = POSES;
const p = (x: number, y: number): { x: number; y: number } => ({ x, y });
const abanar = (tempo: number, periodo: number, amplitude: number): Movimento => ({ abano: Math.sin(tempo / periodo) * amplitude, abanoDaPonta: Math.sin(tempo / periodo - 1) * amplitude * 1.8 });
const respirar = (tempo: number): Movimento => ({ folego: (Math.sin(tempo / 480) + 1) / 2 });
const semMover = (): Movimento => ({});

const RECOLHENDO: Pose = { ...interpolarPose(calmo, convidando, 0.25), quadril: p(33, 54), cabeca: p(81, 34) };
const FIRMANDO: Pose = { ...interpolarPose(calmo, medo, 0.22), cabeca: p(87, 38), inclinacao: 6, angulosDoRabo: p(196, 224), orelhaPerto: p(-10, -12), orelhaLonge: p(1, -14) };
const RABO_EM_PE: Pose = { ...calmo, cabeca: p(85, 28), inclinacao: -4, angulosDoRabo: p(258, 278), comprimentoDaPonta: 17, orelhaPerto: p(-5, -15), orelhaLonge: p(5, -15) };
const RABO_SOLTO: Pose = { ...calmo, angulosDoRabo: p(204, 232), orelhaPerto: p(-6, -15), orelhaLonge: p(4, -15) };
const UM_PASSO_A_FRENTE: Pose = {
  ...calmo, quadril: p(39, 53), dorso: p(54, 51), peito: p(71, 52), cabeca: p(94, 36), inclinacao: 8, raizDoRabo: p(31, 48), angulosDoRabo: p(202, 230),
  dianteira: [p(73, 56), p(74, 71), p(76, 88)], traseira: [p(40, 57), p(42, 70), p(35, 88)], orelhaPerto: p(-6, -15), orelhaLonge: p(4, -15)
};
const ATENTO: Pose = { ...calmo, cabeca: p(85, 29), inclinacao: 2, angulosDoRabo: p(188, 208), orelhaPerto: p(-4, -16), orelhaLonge: p(6, -15) };

const SACUDIDA = { periodo: 24, atrasoDoCorpo: 0.16, atrasoDoRabo: 0.3 };

function sacudir(tempo: number, avanco: number): Movimento {
  const onda = Math.sin(tempo / SACUDIDA.periodo);
  const forca = (atraso: number): number => subirEDescer(Math.max(0, (avanco - atraso) / (1 - SACUDIDA.atrasoDoRabo)), 0.3) * Number(avanco - atraso < 1 - SACUDIDA.atrasoDoRabo);
  const [cabeca, corpo, rabo] = [forca(0), forca(SACUDIDA.atrasoDoCorpo), forca(SACUDIDA.atrasoDoRabo)];
  return { inclinacao: onda * 19 * cabeca, orelha: Math.cos(tempo / SACUDIDA.periodo) * 14 * cabeca, tremor: onda * 1.9 * corpo, abano: onda * 24 * rabo, piscando: cabeca > 0.5, bocaFechada: true };
}

const piscarDevagar = (avanco: number): number => subirEDescer(avanco, 0.34);
const trecho = (pose: Pose, duracao: number, mover: TrechoDaComemoracao['mover'] = semMover, expressao: Expressao = 'calmo'): TrechoDaComemoracao => ({ pose, duracao, mover, expressao });

const CONVITE_PARA_BRINCAR = [
  trecho(RECOLHENDO, 170),
  trecho(convidando, 1500, tempo => ({ ...abanar(tempo, 62, 15), ...respirar(tempo), cabeca: p(0, Math.sin(tempo / 190) * 1.4) })),
  trecho(RABO_SOLTO, 1300, tempo => ({ ...abanar(tempo, 85, 12), ...respirar(tempo) }))
];
const SACUDIR_O_CORPO = [
  trecho(FIRMANDO, 300, semMover, 'atento'),
  trecho(FIRMANDO, 1050, sacudir, 'atento'),
  trecho(RABO_SOLTO, 1500, tempo => ({ ...abanar(tempo, 130, 8), ...respirar(tempo), bocaFechada: tempo < 500 }))
];
const CUMPRIMENTO_DO_GATO = [
  trecho(RABO_EM_PE, 700, tempo => ({ curvaDaPonta: Math.min(1, tempo / 400) * 62, ...respirar(tempo) })),
  trecho(RABO_EM_PE, 1900, (tempo, avanco) => ({ curvaDaPonta: 62 + Math.sin(tempo / 330) * 14, palpebra: piscarDevagar(avanco), ...respirar(tempo) })),
  trecho(RABO_EM_PE, 900, tempo => ({ curvaDaPonta: 62 + Math.sin(tempo / 330) * 14, ...respirar(tempo) }))
];
const PISCADA_DE_CONFIANCA = [
  trecho(ATENTO, 500, semMover, 'atento'),
  trecho(RABO_SOLTO, 2000, (tempo, avanco) => ({ curvaDaPonta: 34, palpebra: piscarDevagar(avanco), ...respirar(tempo) })),
  trecho(RABO_SOLTO, 900, tempo => ({ curvaDaPonta: 34, ...respirar(tempo) }))
];
const SENTAR_TRANQUILO = [
  trecho({ ...calmo, cabeca: p(86, 32), quadril: p(35, 54) }, 200),
  trecho(sentado, 2600, tempo => ({ ...abanar(tempo, 210, 6), ...respirar(tempo) }))
];
const CHEGAR_UM_POUCO = [trecho(UM_PASSO_A_FRENTE, 2300, tempo => ({ ...abanar(tempo, 240, 5), ...respirar(tempo), cabeca: p(0, Math.abs(Math.sin(tempo / 210)) * 1.2) }), 'atento')];
const CONTINUAR_ATENTO = [trecho(ATENTO, 1900, respirar, 'atento')];

const FORCA_DO_ANIMAL_TENSO: Readonly<Record<Patinhas, number>> = { 1: 0.32, 2: 0.65, 3: 0.88 };
export const medirEntrega = (patinhas: Patinhas, tranquilo: boolean): number => (tranquilo ? 1 : FORCA_DO_ANIMAL_TENSO[patinhas]);

export function escolherComemoracao(patinhas: Patinhas, { especie, tranquilo }: QuemComemora): readonly TrechoDaComemoracao[] {
  if (patinhas === 1) return CONTINUAR_ATENTO;
  if (patinhas === 2) return tranquilo ? SENTAR_TRANQUILO : CHEGAR_UM_POUCO;
  if (especie === 'Gato') return tranquilo ? CUMPRIMENTO_DO_GATO : PISCADA_DE_CONFIANCA;
  return tranquilo ? CONVITE_PARA_BRINCAR : SACUDIR_O_CORPO;
}

export class ComemoracaoDoAnimal {
  private tempo = 0;
  private indice = 0;

  constructor(private readonly trechos: readonly TrechoDaComemoracao[], private readonly entrega = 1) {}

  get trecho(): TrechoDaComemoracao | undefined {
    return this.trechos[this.indice];
  }

  posar(base: Pose): Pose | undefined {
    return this.trecho && interpolarPose(base, this.trecho.pose, this.entrega);
  }

  get movimento(): Movimento {
    return this.trecho?.mover(this.tempo, this.tempo / this.trecho.duracao) ?? {};
  }

  avancar(intervalo: number): void {
    this.tempo += intervalo;
    while (this.trecho && this.tempo >= this.trecho.duracao) {
      this.tempo -= this.trecho.duracao;
      this.indice++;
    }
  }
}
