import type { Sentido } from '../../dominio/comando';
import type { Ponto } from '../../dominio/deslocamento';
import { prenderEntreZeroEUm, suavizarTrecho } from '../../dominio/suavidade';
import { CORES_DAS_SETAS } from '../cartao-do-desafio';
import type { CenaDoDesafio } from './acontecimentos-da-cena';
import { Ciscos } from './ciscos';
import type { ElementoDaCena } from './elemento-da-cena';
import { espelhar, pintarTracos } from './pincel-da-cena';
import type { MarcosDaCena, PincelDaCena, Tracos } from './pincel-da-cena';
import { ASA_ERGUIDA, BICO, BICO_ABERTO, PLUMAGEM, SABIA } from './tracos-do-sabia';

const NOTA: Tracos = ['...###', '...#.#', '...#..', '...#..', '.###..', '####..', '.##...'];
const PARTIDA: Ponto = { x: 95, y: -150 };
const POUSO = { duracao: 950, meioDoCaminho: 0.5, frenteDoChao: 9 };
const LARGURA = 28;
const PULINHO = { duracao: 230, altura: 5 };
const BATER_DE_ASAS = 70;
const NOTA_NO_AR = { vida: 1500, subida: -26, balanco: 3 };

export class Sabia implements ElementoDaCena {
  private readonly notas = new Ciscos();
  private pousado = 0;
  private tempo = 0;
  private desdeONota = Infinity;
  private canto: Sentido | undefined;
  private assobio: Sentido | undefined;

  avancar(intervalo: number, cena: CenaDoDesafio | undefined, marcos: MarcosDaCena): void {
    const presente = cena?.tipo === 'melodia';
    this.tempo += intervalo;
    this.desdeONota += intervalo;
    this.pousado = prenderEntreZeroEUm(this.pousado + ((presente ? 1 : -1) * intervalo) / POUSO.duracao);
    this.notas.avancar(intervalo);
    if (presente) this.ouvir(cena, marcos);
  }

  desenhar(pincel: PincelDaCena, marcos: MarcosDaCena): void {
    this.notas.desenhar(pincel);
    if (this.pousado === 0) return;
    const { x, y } = this.localizar(marcos);
    const olhandoParaPessoa = this.assobio !== undefined;
    const pintar = (tracos: Tracos, dx: number, dy: number): void => {
      const espelhado = olhandoParaPessoa ? LARGURA - dx - (tracos[0]?.length ?? 0) : dx;
      pintarTracos(pincel, olhandoParaPessoa ? espelhar(tracos) : tracos, { x: x + espelhado, y: y + dy }, PLUMAGEM);
    };
    pintar(SABIA, 0, 0);
    if (this.canto) pintar(BICO_ABERTO, 1, 2);
    else pintar(BICO, 1, 3);
    if (this.pousado < 1 && Math.floor(this.tempo / BATER_DE_ASAS) % 2 === 0) pintar(ASA_ERGUIDA, 11, -2);
  }

  private ouvir({ canto, assobio }: Extract<CenaDoDesafio, { tipo: 'melodia' }>, marcos: MarcosDaCena): void {
    if (canto && canto !== this.canto) {
      this.desdeONota = 0;
      this.soltarNota(canto, this.localizar(marcos), 8);
    }
    if (assobio && assobio !== this.assobio) this.soltarNota(assobio, marcos.boca, -20);
    this.canto = canto;
    this.assobio = assobio;
  }

  private soltarNota(sentido: Sentido, { x, y }: Ponto, paraOLado: number): void {
    this.notas.soltar({ lugar: { x: x - 6, y: y - 16 }, velocidade: { x: paraOLado, y: NOTA_NO_AR.subida }, vida: NOTA_NO_AR.vida, balanco: NOTA_NO_AR.balanco, cor: CORES_DAS_SETAS[sentido], tracos: NOTA, tamanho: 2 });
  }

  private localizar({ animal, boca, chao }: MarcosDaCena): Ponto {
    const falta = 1 - suavizarTrecho(this.pousado);
    const pulinho = this.desdeONota < PULINHO.duracao ? Math.sin((this.desdeONota / PULINHO.duracao) * Math.PI) * PULINHO.altura : 0;
    const x = animal.x + 40 + (boca.x - animal.x - 40) * POUSO.meioDoCaminho;
    return { x: x - LARGURA / 2 + PARTIDA.x * falta, y: chao + POUSO.frenteDoChao - SABIA.length + PARTIDA.y * falta - pulinho };
  }
}
