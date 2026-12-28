import type { Ponto } from '../../dominio/deslocamento';
import { ruido } from '../pincel';
import type { CenaDoDesafio } from './acontecimentos-da-cena';
import { Ciscos } from './ciscos';
import type { ElementoDaCena } from './elemento-da-cena';
import { CORES_DA_FOLHA, FOLHA } from './folha-seca';
import { espelhar, pintarTracos } from './pincel-da-cena';
import type { MarcosDaCena, PincelDaCena } from './pincel-da-cena';

const QUANTIDADE = 13;
const RESPOSTA = 220;
const TREMOR = { duracao: 420, forca: 2 };
const PEDACOS = { quantidade: 12, vida: 620, peso: 190, cores: ['#d9762e', '#b9502c', '#e8a42f'] };
const DO_PEITO_AO_PE = -8;

export class FolhasNoChao implements ElementoDaCena {
  private readonly pedacos = new Ciscos();
  private presenca = 0;
  private pisadas = 0;
  private desdeAPisada = Infinity;

  avancar(intervalo: number, cena: CenaDoDesafio | undefined, marcos: MarcosDaCena): void {
    const presentes = cena?.tipo === 'folhas';
    this.desdeAPisada += intervalo;
    this.presenca += (Number(presentes) - this.presenca) * (1 - Math.exp(-intervalo / RESPOSTA));
    this.pedacos.avancar(intervalo);
    if (presentes && cena.pisadas > this.pisadas) this.pisar({ x: marcos.peito.x + DO_PEITO_AO_PE, y: marcos.chao + 6 });
    this.pisadas = presentes ? cena.pisadas : 0;
  }

  desenhar(pincel: PincelDaCena, marcos: MarcosDaCena): void {
    this.pedacos.desenhar(pincel);
    if (this.presenca < 0.03) return;
    for (let folha = this.pisadas; folha < QUANTIDADE; folha++) this.desenharFolha(pincel, marcos, folha);
  }

  private pisar({ x, y }: Ponto): void {
    this.desdeAPisada = 0;
    for (let pedaco = 0; pedaco < PEDACOS.quantidade; pedaco++) {
      const angulo = Math.PI * (1.1 + ruido(pedaco, this.pisadas + 61) * 0.8);
      const forca = 34 + ruido(pedaco, 62) * 46;
      this.pedacos.soltar({ lugar: { x, y }, velocidade: { x: Math.cos(angulo) * forca, y: Math.sin(angulo) * forca }, vida: PEDACOS.vida, peso: PEDACOS.peso, cor: PEDACOS.cores[pedaco % PEDACOS.cores.length] ?? '#d9762e', tamanho: 1 + (pedaco % 2) });
    }
  }

  private desenharFolha(pincel: PincelDaCena, { animal, peito, chao }: MarcosDaCena, indice: number): void {
    const inicio = animal.x + 46;
    const x = inicio + ((indice + ruido(indice, 63) * 0.7) / QUANTIDADE) * (peito.x + 26 - inicio);
    const tremor = this.desdeAPisada < TREMOR.duracao ? Math.sin(this.desdeAPisada / 28 + indice) * TREMOR.forca * (1 - this.desdeAPisada / TREMOR.duracao) : 0;
    pintarTracos(pincel, indice % 2 ? FOLHA : espelhar(FOLHA), { x: x + tremor, y: chao - 6 + ruido(indice, 64) * 20 }, CORES_DA_FOLHA[indice % CORES_DA_FOLHA.length] ?? {}, { opacidade: this.presenca });
  }
}
