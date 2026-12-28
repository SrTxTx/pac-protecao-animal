import type { Ponto } from '../dominio/deslocamento';
import { PeNoChao, revezarPisadas } from '../dominio/pe-no-chao';
import type { NomeDaPata } from './animal';
import type { Pose } from './animal-poses';

const PATAS_NO_AR = 2;
const ALTURA_DO_CHAO = 88;
const ACERTO_DO_PASSO = 80;

export class PatasNoChao {
  private readonly pes: Readonly<Record<NomeDaPata, PeNoChao>>;

  constructor({ dianteira, traseira }: Pose) {
    const [frente, tras] = [dianteira[2].x, traseira[2].x];
    this.pes = { dianteiraPerto: new PeNoChao(frente), traseiraLonge: new PeNoChao(tras), dianteiraLonge: new PeNoChao(frente), traseiraPerto: new PeNoChao(tras) };
  }

  avancar(intervalo: number, pose: Pose, andando: boolean): void {
    const { dianteiraPerto, traseiraLonge, dianteiraLonge, traseiraPerto } = this.pes;
    const [frente, tras] = [pose.dianteira[2].x, pose.traseira[2].x];
    const pes = [dianteiraPerto, traseiraLonge, dianteiraLonge, traseiraPerto];
    const alvos = [frente, tras, frente, tras];
    if (andando) pes.forEach((pe, indice) => pe.levarAte(pe.x + ((alvos[indice] ?? pe.x) - pe.x) * (1 - Math.exp(-intervalo / ACERTO_DO_PASSO))));
    else revezarPisadas(pes, alvos, intervalo, PATAS_NO_AR);
  }

  trocarApoio(): void {
    const { dianteiraPerto } = this.pes;
    if (!dianteiraPerto.pisando) dianteiraPerto.pisarEm(dianteiraPerto.x);
  }

  recomecar({ dianteira, traseira }: Pose): void {
    [this.pes.dianteiraPerto, this.pes.dianteiraLonge].forEach(pe => pe.levarAte(dianteira[2].x));
    [this.pes.traseiraPerto, this.pes.traseiraLonge].forEach(pe => pe.levarAte(traseira[2].x));
  }

  medirPisadas({ dianteira, traseira }: Pose): Readonly<Record<NomeDaPata, Ponto>> {
    const medir = ({ x, elevacao }: PeNoChao, pata: Ponto): Ponto => ({ x: x - pata.x, y: ALTURA_DO_CHAO - pata.y - elevacao });
    const { dianteiraPerto, dianteiraLonge, traseiraPerto, traseiraLonge } = this.pes;
    return { dianteiraPerto: medir(dianteiraPerto, dianteira[2]), dianteiraLonge: medir(dianteiraLonge, dianteira[2]), traseiraPerto: medir(traseiraPerto, traseira[2]), traseiraLonge: medir(traseiraLonge, traseira[2]) };
  }
}
