import { escolherEscala } from './escala';
import { localizarPes, medirCartao } from './espaco-do-cartao';
import type { LimitesDaVista, Medidas } from './escala';

export type NomeDaCena = 'mundo' | 'caso';

export interface Vista extends Medidas {
  readonly topoLivre: number;
  readonly baseLivre: number;
  readonly escala: number;
}

interface ElementosDoPalco {
  readonly aplicativo: HTMLElement;
  readonly fundo: HTMLElement;
  readonly areaLivre: HTMLElement;
}

const LIMITES: Readonly<Record<NomeDaCena, LimitesDaVista>> = {
  mundo: { minima: { largura: 480, altura: 440 }, maxima: { largura: 1920, altura: 736 } },
  caso: { minima: { largura: 335, altura: 280 }, maxima: { largura: 720, altura: 560 } }
};
const LIMITES_DE_PERTO: LimitesDaVista = { minima: { largura: 270, altura: 190 }, maxima: { largura: 480, altura: 330 } };
const TELA_INTEIRA: Readonly<Record<NomeDaCena, string>> = { mundo: '(orientation: landscape)', caso: '(min-width: 1000px)' };

export class Palco {
  private cena: NomeDaCena = 'mundo';
  private limites = LIMITES.mundo;
  private vistaAtual: Vista = { largura: 320, altura: 180, topoLivre: 0, baseLivre: 180, escala: 1 };

  private readonly observador = new ResizeObserver(() => this.ajustar());

  constructor(private readonly elementos: ElementosDoPalco, private readonly redimensionar: (medidas: Medidas, escala: number) => void, private readonly aoMudarTensao: (tensao: number) => void) {}

  get vista(): Vista {
    return this.vistaAtual;
  }

  mostrar(cena: NomeDaCena, limites: LimitesDaVista = LIMITES[cena]): void {
    this.cena = cena;
    this.limites = limites;
    const { aplicativo, areaLivre } = this.elementos;
    aplicativo.dataset.cena = cena;
    [aplicativo, areaLivre].forEach(elemento => this.observador.observe(elemento));
    this.ajustar();
  }

  aproximar(): void {
    this.mostrar('caso', LIMITES_DE_PERTO);
  }

  definirTensao(tensao: number): void {
    this.elementos.fundo.style.setProperty('--tensao', tensao.toFixed(2));
    this.aoMudarTensao(tensao);
  }

  private ajustar(): void {
    const densidade = window.devicePixelRatio || 1;
    const area = this.medirArea();
    if (area.largura <= 0 || area.altura <= 0) return;
    const escala = escolherEscala({ largura: area.largura * densidade, altura: area.altura * densidade }, this.limites) / densidade;
    const medidas = { largura: Math.ceil(area.largura / escala), altura: Math.ceil(area.altura / escala) };
    const livre = this.elementos.areaLivre.getBoundingClientRect();
    this.vistaAtual = { ...medidas, topoLivre: livre.top / escala, baseLivre: livre.bottom / escala, escala };
    this.redimensionar(medidas, escala);
    this.posicionar(area);
    this.elementos.aplicativo.style.setProperty('--ponto', String(escala));
    this.ajustarCartao(livre, escala, densidade);
  }

  private medirArea(): Medidas {
    const { right, bottom } = this.elementos.areaLivre.getBoundingClientRect();
    const { clientWidth, clientHeight } = this.elementos.aplicativo;
    const ocupaTudo = window.matchMedia(TELA_INTEIRA[this.cena]).matches;
    return { largura: ocupaTudo ? clientWidth : right, altura: ocupaTudo ? clientHeight : bottom };
  }

  private posicionar(area: Medidas): void {
    Object.assign(this.elementos.fundo.style, { left: '0', top: '0', width: `${area.largura}px`, height: `${area.altura}px` });
  }

  private ajustarCartao({ width, height, top }: DOMRect, escala: number, densidade: number): void {
    const { altura, baseLivre } = this.vistaAtual;
    const cartao = medirCartao({ livre: { largura: width, altura: height }, topo: top, pes: localizarPes(altura, baseLivre), escala, densidade });
    this.elementos.aplicativo.style.setProperty('--cartao', String(cartao));
  }
}
