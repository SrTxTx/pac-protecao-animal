import { encerramento } from '../conteudo/encerramento';
import type { Progresso } from '../dominio/progresso';
import { TEXTOS } from '../textos';
import { abrirCatalogo } from './catalogo-aberto';
import type { GuardaDasPreferencias } from './guarda-das-preferencias';
import type { Janela } from './janela';
import { criarAvisoDeSaida, criarTelaDePausa, descreverOpcaoDoMenu, mostrarOpcoes } from './telas-de-pausa';
import { criarRelatorio, criarTelaDeAjuda } from './telas-do-final';

export interface JogoPausavel {
  readonly foraDoMapa: boolean;
  pausar(): void;
  continuar(): void;
  irParaOMapa(): void;
}

export class MenuDePausa {
  constructor(private readonly janela: Janela, private readonly progresso: Progresso, private readonly preferencias: GuardaDasPreferencias, private readonly jogo: JogoPausavel, private readonly enviaEstatisticas = false) {}

  async abrir(): Promise<void> {
    if (this.janela.aberta) return;
    const { activeElement } = document;
    this.jogo.pausar();
    const querSair = await this.percorrer();
    this.jogo.continuar();
    if (querSair) this.jogo.irParaOMapa();
    else if (activeElement instanceof HTMLElement) activeElement.focus({ preventScroll: true });
  }

  private async percorrer(): Promise<boolean> {
    const saida = this.jogo.foraDoMapa ? [TEXTOS.voltarAoMapa] : [];
    const telas = [TEXTOS.catalogo, TEXTOS.relatorio, TEXTOS.opcoes, TEXTOS.comoAjudar, ...saida].map(descreverOpcaoDoMenu);
    const escolha = await this.janela.escolher(criarTelaDePausa(this.progresso), [TEXTOS.voltarAoJogo, ...telas], TEXTOS.voltarAoJogo);
    if (escolha === TEXTOS.voltarAoJogo) return false;
    if (escolha === TEXTOS.voltarAoMapa && (await this.confirmarSaida())) return true;
    await this.mostrarTela(escolha);
    return this.percorrer();
  }

  private async mostrarTela(escolha: string): Promise<void> {
    if (escolha === TEXTOS.catalogo) await abrirCatalogo(this.janela, this.progresso, TEXTOS.voltarAoMenu);
    if (escolha === TEXTOS.relatorio) await this.janela.abrir(criarRelatorio(this.progresso), TEXTOS.voltarAoMenu);
    if (escolha === TEXTOS.comoAjudar) await this.janela.abrir(criarTelaDeAjuda(encerramento), TEXTOS.voltarAoMenu);
    if (escolha === TEXTOS.opcoes) await mostrarOpcoes(this.janela, this.preferencias, this.enviaEstatisticas);
  }

  private async confirmarSaida(): Promise<boolean> {
    const escolha = await this.janela.escolher(criarAvisoDeSaida(), [TEXTOS.ficarAqui, TEXTOS.voltarAoMapa], TEXTOS.ficarAqui);
    return escolha === TEXTOS.voltarAoMapa;
  }
}
