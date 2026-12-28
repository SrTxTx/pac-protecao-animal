import { describe, expect, it, vi } from 'vitest';
import { SomDoJogo } from './som-do-jogo';

const LUGAR = { musica: 'centro', zona: 'centro' } as const;

function criarSomSemAudio() {
  const criarContexto = vi.fn((): AudioContext => { throw new Error('sem áudio neste aparelho'); });
  return { criarContexto, som: new SomDoJogo(criarContexto) };
}

describe('SomDoJogo', () => {
  it('não abre o áudio antes do primeiro toque do jogador', () => {
    const { criarContexto, som } = criarSomSemAudio();
    som.usar('ligado');
    som.ambientar(LUGAR);
    som.tocar('botao');
    expect(criarContexto).not.toHaveBeenCalled();
    som.liberar();
    expect(criarContexto).toHaveBeenCalled();
  });

  it('com o som desligado, nem abre o áudio', () => {
    const { criarContexto, som } = criarSomSemAudio();
    som.usar('desligado');
    som.liberar();
    expect(criarContexto).not.toHaveBeenCalled();
  });

  it('o jogo segue sem som quando o aparelho não tem áudio', () => {
    const { som } = criarSomSemAudio();
    som.liberar();
    expect(() => {
      som.ambientar(LUGAR);
      som.tocar('latido');
      som.definirTensao(0.5);
      som.baixarMusica('pausa', 0.3);
      som.voltarMusica('pausa');
      som.mostrarPagina(false);
    }).not.toThrow();
  });
});
