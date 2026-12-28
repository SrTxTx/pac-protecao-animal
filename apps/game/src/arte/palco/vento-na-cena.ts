import { ruido } from '../pincel';
import type { CenaDoDesafio } from './acontecimentos-da-cena';
import type { ElementoDaCena } from './elemento-da-cena';
import { CORES_DA_FOLHA, FOLHA } from './folha-seca';
import { espelhar, pintarTracos } from './pincel-da-cena';
import type { MarcosDaCena, PincelDaCena } from './pincel-da-cena';

const RAJADAS = 14;
const FOLHAS = 18;
const VELOCIDADE = { rajada: 380, folha: 230 };
const ALTURA = { rajada: { topo: 225, faixa: 205 }, folha: { topo: 265, faixa: 160 } };
const RESPOSTA = 260;
const COR_DA_RAJADA = '#fff3d6';

export class VentoNaCena implements ElementoDaCena {
  private forca = 0;
  private presenca = 0;
  private percurso = 0;
  private tempo = 0;

  avancar(intervalo: number, cena: CenaDoDesafio | undefined): void {
    const ventando = cena?.tipo === 'vento';
    const resposta = 1 - Math.exp(-intervalo / RESPOSTA);
    this.tempo += intervalo;
    this.forca += ((ventando ? cena.forca : 0) - this.forca) * resposta;
    this.presenca += (Number(ventando) - this.presenca) * resposta;
    this.percurso += (this.forca * intervalo) / 1000;
  }

  desenhar(pincel: PincelDaCena, marcos: MarcosDaCena): void {
    if (this.presenca < 0.03) return;
    for (let rajada = 0; rajada < RAJADAS; rajada++) this.desenharRajada(pincel, marcos, rajada);
    for (let folha = 0; folha < FOLHAS; folha++) this.desenharFolha(pincel, marcos, folha);
  }

  private desenharRajada(pincel: PincelDaCena, marcos: MarcosDaCena, indice: number): void {
    const comprimento = Math.round(Math.abs(this.forca) * (26 + ruido(indice, 51) * 34));
    const { topo, faixa } = ALTURA.rajada;
    const x = this.percorrer(marcos, indice, VELOCIDADE.rajada * (0.8 + ruido(indice, 52) * 0.5));
    if (comprimento > 5) pincel.pintar(Math.round(x), Math.round(topo + (indice / RAJADAS) * faixa), comprimento, 2, COR_DA_RAJADA, this.presenca * Math.min(0.6, Math.abs(this.forca)));
  }

  private desenharFolha(pincel: PincelDaCena, marcos: MarcosDaCena, indice: number): void {
    const { topo, faixa } = ALTURA.folha;
    const x = this.percorrer(marcos, indice + RAJADAS, VELOCIDADE.folha * (0.7 + ruido(indice, 53) * 0.8));
    const y = topo + ruido(indice, 54) * faixa + Math.sin(this.tempo / 420 + indice * 1.7) * 9;
    const virada = Math.sin(this.tempo / 160 + indice) > 0;
    pintarTracos(pincel, virada ? FOLHA : espelhar(FOLHA), { x, y }, CORES_DA_FOLHA[indice % CORES_DA_FOLHA.length] ?? {}, { opacidade: this.presenca });
  }

  private percorrer({ esquerda, direita }: MarcosDaCena, indice: number, velocidade: number): number {
    const largura = direita - esquerda + 60;
    const x = (ruido(indice, 55) * largura + this.percurso * velocidade) % largura;
    return esquerda - 30 + (x < 0 ? x + largura : x);
  }
}
