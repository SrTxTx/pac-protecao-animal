import { VETORES } from '../../dominio/comando';
import type { Sentido } from '../../dominio/comando';
import type { Ponto } from '../../dominio/deslocamento';
import { subirEDescer } from '../../dominio/suavidade';
import { SUSTOS } from '../sustos-em-cena';
import type { CenaDoDesafio } from './acontecimentos-da-cena';
import type { ElementoDaCena } from './elemento-da-cena';
import { OndasDeSom, pintarOnda } from './ondas-de-som';
import { pintarArco } from './pincel-da-cena';
import type { MarcosDaCena, PincelDaCena } from './pincel-da-cena';

const DE_LONGE: Ponto = { x: 150, y: 78 };
const JUNTO_DO_ANIMAL: Ponto = { x: 58, y: 42 };
const ONDA = { tamanho: 21, duracao: 1100 };
const ESPERA_ENTRE_ONDAS = 1250;
const CLARAO = { duracao: 700, espera: 2600, forca: 0.16, cor: '#fff3d6', altura: 330 };
const PROTECAO = { abertura: 0.66, resposta: 70, opacidade: 0.62, clarao: 320, cor: '#8fd0f2', aoBarrar: '#6fe39a' };

export class BarulhosDaRua implements ElementoDaCena {
  private readonly ondas = new OndasDeSom();
  private cena: Extract<CenaDoDesafio, { tipo: 'escudo' }> | undefined;
  private feitos = 0;
  private barrados = 0;
  private desdeAOnda = Infinity;
  private desdeOClarao = Infinity;
  private desdeOBarrado = Infinity;
  private angulo = -Math.PI / 2;
  private presenca = 0;

  constructor(private readonly aoOuvir: (origem: Sentido) => void, private readonly comClarao: boolean) {}

  avancar(intervalo: number, cena: CenaDoDesafio | undefined, marcos: MarcosDaCena): void {
    this.desdeAOnda += intervalo;
    this.desdeOClarao += intervalo;
    this.desdeOBarrado += intervalo;
    this.ondas.avancar(intervalo);
    this.cena = cena?.tipo === 'escudo' ? cena : undefined;
    this.moverProtecao(intervalo);
    if (cena?.tipo === 'barulhos') this.ouvirARua(cena, marcos);
    else this.feitos = 0;
  }

  desenhar(pincel: PincelDaCena, marcos: MarcosDaCena): void {
    this.desenharClarao(pincel, marcos);
    this.ondas.desenhar(pincel);
    this.cena?.noCaminho.forEach(({ origem, som, avanco }) => pintarOnda(pincel, { ...tracarCaminho(marcos.animal, origem), cor: SUSTOS[som].cor, tamanho: ONDA.tamanho, avanco: Math.min(0.8, avanco * 0.8) }));
    this.desenharProtecao(pincel, marcos);
  }

  private ouvirARua({ feitos, ultimo }: Extract<CenaDoDesafio, { tipo: 'barulhos' }>, { animal }: MarcosDaCena): void {
    const novo = feitos !== this.feitos;
    this.feitos = feitos;
    if (!novo || !ultimo || this.desdeAOnda < ESPERA_ENTRE_ONDAS) return;
    this.desdeAOnda = 0;
    if (this.comClarao && ultimo.som === 'trovao' && this.desdeOClarao > CLARAO.espera) this.desdeOClarao = 0;
    this.ondas.lancar({ ...tracarCaminho(animal, ultimo.origem), ...ONDA, cor: SUSTOS[ultimo.som].cor, aoChegar: () => this.aoOuvir(ultimo.origem) });
  }

  private moverProtecao(intervalo: number): void {
    const { cena } = this;
    this.presenca += (Number(cena?.escudo !== undefined) - this.presenca) * (1 - Math.exp(-intervalo / (PROTECAO.resposta * 2)));
    if (!cena?.escudo) return;
    if (cena.barrados > this.barrados) this.desdeOBarrado = 0;
    this.barrados = cena.barrados;
    const { x, y } = VETORES[cena.escudo];
    const falta = Math.atan2(y, x) - this.angulo;
    this.angulo += Math.atan2(Math.sin(falta), Math.cos(falta)) * (1 - Math.exp(-intervalo / PROTECAO.resposta));
  }

  private desenharProtecao(pincel: PincelDaCena, { animal }: MarcosDaCena): void {
    if (this.presenca < 0.03) return;
    const impacto = Math.max(0, 1 - this.desdeOBarrado / PROTECAO.clarao);
    const cor = impacto > 0 ? PROTECAO.aoBarrar : PROTECAO.cor;
    [0, 4].forEach(folga => {
      const raio = { x: JUNTO_DO_ANIMAL.x - folga + impacto * 4, y: JUNTO_DO_ANIMAL.y - folga + impacto * 3 };
      pintarArco(pincel, { centro: animal, raio, direcao: this.angulo, abertura: PROTECAO.abertura }, { cor, opacidade: this.presenca * (folga ? 0.3 : PROTECAO.opacidade + impacto * 0.38), grossura: folga ? 1 : 3 });
    });
  }

  private desenharClarao(pincel: PincelDaCena, { esquerda, direita }: MarcosDaCena): void {
    if (this.desdeOClarao >= CLARAO.duracao) return;
    pincel.pintar(esquerda, 0, direita - esquerda, CLARAO.altura, CLARAO.cor, CLARAO.forca * subirEDescer(this.desdeOClarao / CLARAO.duracao, 0.4));
  }
}

function tracarCaminho(animal: Ponto, origem: Sentido): { readonly de: Ponto; readonly ate: Ponto } {
  const { x, y } = VETORES[origem];
  return { de: { x: animal.x + x * DE_LONGE.x, y: animal.y + y * DE_LONGE.y }, ate: { x: animal.x + x * JUNTO_DO_ANIMAL.x * 0.6, y: animal.y + y * JUNTO_DO_ANIMAL.y * 0.6 } };
}
