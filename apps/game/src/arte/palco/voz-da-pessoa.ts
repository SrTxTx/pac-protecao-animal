import { ruido } from '../pincel';
import type { CenaDoDesafio } from './acontecimentos-da-cena';
import { Ciscos } from './ciscos';
import type { ElementoDaCena } from './elemento-da-cena';
import { OndasDeSom } from './ondas-de-som';
import type { MarcosDaCena, PincelDaCena } from './pincel-da-cena';

type CenaDaVoz = Extract<CenaDoDesafio, { tipo: 'voz' }>;

const VOLUME_QUE_SE_OUVE = 0.12;
const COR_DA_VOZ: Readonly<Record<CenaDaVoz['situacao'], string>> = { baixa: '#a9d3ea', calma: '#8ff0b4', alta: '#ff7a5c' };
const FALA = { espera: 430, duracao: 900, tamanho: 11, porVolume: 16 };
const BATIDA = { duracao: 760, tamanho: 17, cor: '#ff9fb2' };
const SOPRO = { espera: 55, vida: 1250, cor: '#fff8e6' };

export class VozDaPessoa implements ElementoDaCena {
  private readonly ondas = new OndasDeSom();
  private readonly sopro = new Ciscos();
  private desdeAOnda = 0;
  private desdeOSopro = 0;
  private batidas = 0;
  private soprados = 0;

  avancar(intervalo: number, cena: CenaDoDesafio | undefined, marcos: MarcosDaCena): void {
    this.desdeAOnda += intervalo;
    this.desdeOSopro += intervalo;
    this.ondas.avancar(intervalo);
    this.sopro.avancar(intervalo);
    if (cena?.tipo === 'voz') this.falar(cena, marcos);
    if (cena?.tipo === 'coracao') this.sentirBatida(cena.acertos, marcos);
    if (cena?.tipo === 'respiro' && cena.soprando) this.soprar(marcos);
  }

  desenhar(pincel: PincelDaCena): void {
    this.sopro.desenhar(pincel);
    this.ondas.desenhar(pincel);
  }

  private falar({ volume, situacao }: CenaDaVoz, { boca, animal }: MarcosDaCena): void {
    if (volume < VOLUME_QUE_SE_OUVE || this.desdeAOnda < FALA.espera) return;
    this.desdeAOnda = 0;
    this.ondas.lancar({ de: boca, ate: { x: animal.x + 40, y: animal.y - 8 }, cor: COR_DA_VOZ[situacao], tamanho: FALA.tamanho + volume * FALA.porVolume, duracao: FALA.duracao });
  }

  private sentirBatida(acertos: number, { peito, animal }: MarcosDaCena): void {
    if (acertos > this.batidas) this.ondas.lancar({ de: peito, ate: { x: animal.x + 22, y: animal.y }, ...BATIDA });
    this.batidas = acertos;
  }

  private soprar({ boca }: MarcosDaCena): void {
    if (this.desdeOSopro < SOPRO.espera) return;
    this.desdeOSopro = 0;
    const numero = this.soprados++;
    const velocidade = { x: -26 - ruido(numero, 3) * 26, y: (ruido(numero, 4) - 0.35) * 15 };
    this.sopro.soltar({ lugar: { x: boca.x - 4, y: boca.y + ruido(numero, 5) * 3 }, velocidade, vida: SOPRO.vida, cor: SOPRO.cor, tamanho: 2 + (numero % 3), balanco: 1.5 });
  }
}
