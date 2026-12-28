import type { Animal, Sinal } from '../conteudo/esquemas';
import type { NomeDoEfeito } from './efeitos';
import type { Tocar } from './som-do-jogo';

interface Vozes {
  readonly doSinal: Readonly<Partial<Record<Sinal['id'], NomeDoEfeito>>>;
  readonly susto: NomeDoEfeito;
  readonly festa: NomeDoEfeito;
  readonly aviso: NomeDoEfeito;
}

const VOZES: Readonly<Record<Animal['especie'], Vozes>> = {
  Cão: { doSinal: { rosnando: 'rosnado', acuado: 'rosnado', encolhido: 'choro', recuando: 'choro' }, susto: 'choro', festa: 'latidoFeliz', aviso: 'latido' },
  Gato: { doSinal: { rosnando: 'bufo', acuado: 'bufo', encolhido: 'miado', recuando: 'miado' }, susto: 'miado', festa: 'miado', aviso: 'bufo' }
};
const DESCANSO_MS = 2600;

export class VozDoAnimal {
  private sinal: Sinal['id'] | undefined;
  private ultimaFala = -Infinity;

  constructor(private readonly tocar: Tocar, private readonly especie: Animal['especie'], private readonly afinacao = 1, private readonly agora: () => number = () => performance.now()) {}

  expressar(sinal: Sinal['id']): void {
    if (sinal === this.sinal) return;
    this.sinal = sinal;
    const efeito = VOZES[this.especie].doSinal[sinal];
    if (efeito) this.falarSemInsistir(efeito);
  }

  assustar(): void {
    this.falarSemInsistir(VOZES[this.especie].susto);
  }

  festejar(): void {
    this.falar(VOZES[this.especie].festa);
  }

  avisar(): void {
    this.falar(VOZES[this.especie].aviso);
  }

  private falarSemInsistir(efeito: NomeDoEfeito): void {
    if (this.agora() - this.ultimaFala >= DESCANSO_MS) this.falar(efeito);
  }

  private falar(efeito: NomeDoEfeito): void {
    this.ultimaFala = this.agora();
    this.tocar(efeito, { afinacao: this.afinacao });
  }
}
