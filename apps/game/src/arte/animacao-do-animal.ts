import type { Ponto } from '../dominio/deslocamento';
import { FeixeDeMolas } from '../dominio/mola';
import type { RitmoDaMola } from '../dominio/mola';
import { suavizarTrecho } from '../dominio/suavidade';
import type { Movimento } from './animal';
import type { Pose, Trio } from './animal-poses';
import type { AparenciaDoSinal } from './animal-sinais';

const MS_POR_QUADRO = 100;
const DURACAO_DA_TROCA = 420;
const PARADA: Ponto = { x: 0, y: 0 };
const RITMOS = {
  corpo: { rapidez: 9, amortecimento: 1 },
  cabeca: { rapidez: 11, amortecimento: 0.92 },
  orelhas: { rapidez: 15, amortecimento: 0.6 },
  rabo: { rapidez: 7.5, amortecimento: 0.62 }
} as const satisfies Record<string, RitmoDaMola>;

const misturar = (de = 0, ate = 0, avanco: number): number => de + (ate - de) * avanco;

export class AnimacaoDoAnimal {
  pose: Pose;
  private anterior: AparenciaDoSinal;
  private tempo = 0;
  private tempoDaTroca = DURACAO_DA_TROCA;
  private readonly molas = new FeixeDeMolas();

  constructor(private atual: AparenciaDoSinal) {
    this.anterior = atual;
    this.pose = this.conduzir(atual.pose, 0);
  }

  get aparencia(): AparenciaDoSinal {
    return this.atual;
  }

  get expressao(): AparenciaDoSinal['expressao'] {
    return this.atual.expressao;
  }

  get recuo(): number {
    return this.atual.recuo;
  }

  get movimento(): Movimento {
    const quadro = this.tempo / MS_POR_QUADRO;
    const destino = this.atual.animar(quadro);
    if (this.tempoDaTroca >= DURACAO_DA_TROCA) return destino;
    return misturarMovimentos(this.anterior.animar(quadro), destino, suavizarTrecho(this.tempoDaTroca / DURACAO_DA_TROCA));
  }

  mostrar(aparencia: AparenciaDoSinal): void {
    if (aparencia === this.atual) return;
    this.anterior = this.atual;
    this.atual = aparencia;
    this.tempoDaTroca = 0;
  }

  avancar(intervalo: number, destino: Pose = this.atual.pose, andamento = 1): void {
    this.tempo += intervalo * andamento;
    this.tempoDaTroca += intervalo;
    this.pose = this.conduzir(destino, intervalo);
  }

  recomecar(aparencia: AparenciaDoSinal): void {
    this.atual = aparencia;
    this.anterior = aparencia;
    this.molas.soltar();
    this.pose = this.conduzir(aparencia.pose, 0);
  }

  private conduzir(alvo: Pose, intervalo: number): Pose {
    const { corpo, cabeca, orelhas, rabo } = RITMOS;
    const numero = (valor: number, ritmo: RitmoDaMola): number => this.molas.puxar(valor, intervalo, ritmo);
    const ponto = ({ x, y }: Ponto, ritmo: RitmoDaMola): Ponto => ({ x: numero(x, ritmo), y: numero(y, ritmo) });
    const perna = ([raiz, joelho, pata]: Trio): Trio => [ponto(raiz, corpo), ponto(joelho, corpo), ponto(pata, corpo)];
    this.molas.recomecarContagem();
    return {
      quadril: ponto(alvo.quadril, corpo), dorso: ponto(alvo.dorso, corpo), peito: ponto(alvo.peito, corpo),
      cabeca: ponto(alvo.cabeca, cabeca), inclinacao: numero(alvo.inclinacao, cabeca),
      raizDoRabo: ponto(alvo.raizDoRabo, corpo), angulosDoRabo: ponto(alvo.angulosDoRabo, rabo), comprimentoDaPonta: numero(alvo.comprimentoDaPonta, corpo),
      orelhaPerto: ponto(alvo.orelhaPerto, orelhas), orelhaLonge: ponto(alvo.orelhaLonge, orelhas),
      dianteira: perna(alvo.dianteira), traseira: perna(alvo.traseira),
      raboEncolhido: numero(alvo.raboEncolhido, corpo), pelosEricados: numero(alvo.pelosEricados, corpo)
    };
  }
}

function misturarMovimentos(de: Movimento, ate: Movimento, avanco: number): Movimento {
  const { cabeca: origem = PARADA } = de;
  const { cabeca: destino = PARADA } = ate;
  return {
    ...ate,
    respiro: misturar(de.respiro, ate.respiro, avanco),
    folego: misturar(de.folego, ate.folego, avanco),
    abano: misturar(de.abano, ate.abano, avanco),
    abanoDaPonta: misturar(de.abanoDaPonta, ate.abanoDaPonta, avanco),
    tremor: misturar(de.tremor, ate.tremor, avanco),
    orelha: misturar(de.orelha, ate.orelha, avanco),
    cabeca: { x: misturar(origem.x, destino.x, avanco), y: misturar(origem.y, destino.y, avanco) }
  };
}
