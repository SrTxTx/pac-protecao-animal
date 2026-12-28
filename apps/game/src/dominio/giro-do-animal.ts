import type { Ponto } from './deslocamento';
import { escolherVista } from './vistas-do-animal';
import type { VistaDoAnimal } from './vistas-do-animal';

const DURACAO = 150;
const DESVIO_MINIMO = 8;
const PERFIL = { largo: 0, estreito: 1 } as const;

export class GiroDoAnimal {
  private desejada: VistaDoAnimal = 'lado';
  private atual: VistaDoAnimal = 'lado';
  private anterior: VistaDoAnimal = 'lado';
  private restante = 0;

  constructor(private paraEsquerda: boolean, private readonly semMovimento: boolean) {}

  get vista(): VistaDoAnimal {
    return this.atual;
  }

  get girando(): boolean {
    return this.restante > 0;
  }

  get trocandoDeVista(): boolean {
    return this.girando && this.anterior !== this.atual;
  }

  get sentido(): -1 | 1 {
    return this.paraEsquerda ? -1 : 1;
  }

  get avanco(): number {
    return 1 - this.restante / DURACAO;
  }

  get espelhado(): boolean {
    if (this.atual !== 'lado' && !this.girando) return false;
    const aindaDoOutroLado = this.girando && !this.trocandoDeVista && this.avanco < 0.5;
    return aindaDoOutroLado ? !this.paraEsquerda : this.paraEsquerda;
  }

  get perfil(): number {
    if (!this.trocandoDeVista) return Math.abs(this.avanco - 0.5) < 0.25 ? PERFIL.estreito : PERFIL.largo;
    const pertoDoPerfil = this.atual === 'lado' ? this.avanco >= 0.5 : this.anterior === 'lado' && this.avanco < 0.5;
    return pertoDoPerfil ? PERFIL.largo : PERFIL.estreito;
  }

  virarPara(desvio: Ponto): void {
    if (this.girando) return;
    if (Math.hypot(desvio.x, desvio.y) >= DESVIO_MINIMO) this.desejada = escolherVista(desvio, this.desejada);
    if (Math.abs(desvio.x) < DESVIO_MINIMO || desvio.x < 0 === this.paraEsquerda) return;
    this.paraEsquerda = desvio.x < 0;
    if (this.atual === 'lado' && this.desejada === 'lado') this.girarPara('lado');
  }

  avancar(intervalo: number, podeMudarDeVista: boolean): void {
    this.restante = Math.max(0, this.restante - intervalo);
    const vista = podeMudarDeVista ? this.desejada : 'lado';
    if (!this.girando && vista !== this.atual) this.girarPara(vista);
  }

  private girarPara(vista: VistaDoAnimal): void {
    this.anterior = this.atual;
    this.atual = vista;
    this.restante = this.semMovimento ? 0 : DURACAO;
  }
}
