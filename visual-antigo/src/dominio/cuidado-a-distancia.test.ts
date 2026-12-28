import { describe, expect, it } from 'vitest';
import { buscarCaso, buscarSinal, montarRegras } from '../conteudo/biblioteca';
import { acaoDisponivel, avaliarAcao, chamarApoio, contarPatinhas, executarAcao, identificarSentimento, iniciarCaso, podeReceberApoio } from './cuidado-a-distancia';
import type { EstadoDoCaso } from './cuidado-a-distancia';
import { acaoAoFalar, acaoAoSeAproximar, classificarDistancia } from './distancia';
import { escolherSinal, sinaisPossiveis } from './sinais';

const regras = montarRegras(buscarCaso('C01'));
const SEGURAS = ['esperar', 'falarBaixo', 'agachar', 'oferecerAgua'];
const INSEGURAS = ['aproximarDevagar', 'aproximarRapido', 'gritar', 'tentarPegar'];
const jogar = (...acoes: string[]): EstadoDoCaso =>
  acoes.reduce((estado, acao) => executarAcao(regras, estado, acao, 'boa'), iniciarCaso(regras));
const ler = (estado: EstadoDoCaso): EstadoDoCaso => identificarSentimento(regras, estado, buscarSinal(estado.sinal).sentimento);

function jogarAteOApoio(escolher: (estado: EstadoDoCaso) => string, tentativa = 1): EstadoDoCaso {
  let estado = iniciarCaso(regras, tentativa);
  while (!podeReceberApoio(regras, estado) && estado.acoesUsadas.length < 40) estado = executarAcao(regras, ler(estado), escolher(estado), 'boa');
  return estado;
}

function lerOSinal(estado: EstadoDoCaso): string {
  const melhor = buscarSinal(estado.sinal).melhoresAcoes.find(id => acaoDisponivel(regras, estado, id));
  if (!melhor) throw new Error(`Nenhuma ação responde ao sinal ${estado.sinal}`);
  return melhor;
}

describe('sinais do animal', () => {
  it('oferece ao menos dois sinais para qualquer valor de medo', () => {
    for (let medo = 0; medo <= 100; medo++) expect(sinaisPossiveis(regras, medo).length, `medo ${medo}`).toBeGreaterThan(1);
  });

  it('não repete o sinal na rodada seguinte', () => {
    for (let rodada = 0; rodada < 6; rodada++) expect(escolherSinal(regras, 80, rodada, 'encolhido')).not.toBe('encolhido');
  });

  it('rosna depois de uma ação insegura', () => {
    expect(jogar('aproximarDevagar').sinal).toBe('rosnando');
  });
});

describe('cuidado à distância no caso C01', () => {
  it('começa com medo alto, sem confiança e encolhido', () => {
    expect(iniciarCaso(regras)).toMatchObject({ medo: 70, confianca: 0, tentativa: 1, sinal: 'encolhido', sinalLido: false, situacao: 'emAndamento' });
  });

  it.each(SEGURAS)('%s reduz o medo e aumenta a confiança', acao => {
    const estado = jogar(acao);
    expect(estado.medo).toBeLessThan(70);
    expect(estado.confianca).toBeGreaterThan(0);
  });

  it.each(INSEGURAS)('%s aumenta o medo e conta como tentativa', acao => {
    const estado = jogar(acao);
    expect(estado.medo).toBeGreaterThan(70);
    expect(estado.tentativa).toBe(2);
  });

  it('recompensa quem observa antes de agir', () => {
    const observou = executarAcao(regras, ler(iniciarCaso(regras)), 'esperar', 'boa');
    expect(observou.confianca).toBeGreaterThan(2 * jogar('esperar').confianca);
    expect(observou).toMatchObject({ rodada: 1, sinalLido: false });
  });

  it('aumenta a confiança conforme as patinhas do desafio', () => {
    const lido = ler(iniciarCaso(regras));
    const [uma, duas, tres] = ([1, 2, 3] as const).map(patinhas => executarAcao(regras, lido, 'esperar', 'boa', patinhas).confianca);
    expect(uma).toBeLessThan(duas ?? 0);
    expect(duas).toBeLessThan(tres ?? 0);
  });

  it('guarda só o melhor resultado de cada ação', () => {
    const primeira = executarAcao(regras, ler(iniciarCaso(regras)), 'falarBaixo', 'boa', 3);
    const segunda = executarAcao(regras, ler(primeira), 'esperar', 'boa', 1);
    expect(contarPatinhas(executarAcao(regras, ler(segunda), 'falarBaixo', 'boa', 2))).toBe(4);
  });

  it('mantém o sinal lido quando a ação não combina com ele', () => {
    const lido = ler(iniciarCaso(regras));
    expect(executarAcao(regras, lido, 'falarBaixo', 'boa')).toMatchObject({ sinal: lido.sinal, sinalLido: true });
  });

  it('não aceita o sentimento errado e conta como tentativa', () => {
    expect(identificarSentimento(regras, iniciarCaso(regras), 'calma')).toMatchObject({ sinalLido: false, tentativa: 2 });
  });

  it.each([
    ['boa', 'acertou'], ['longe', 'longeDemais'], ['perto', 'pertoDemais']
  ] as const)('a distância %s resulta em %s', (zona, resultado) => {
    expect(avaliarAcao(regras, ler(iniciarCaso(regras)), 'esperar', zona)).toBe(resultado);
  });

  it('não muda nada ao repetir sem observar', () => {
    const umaVez = jogar('falarBaixo');
    expect(avaliarAcao(regras, umaVez, 'falarBaixo', 'boa')).toBe('repetiu');
    expect(jogar('falarBaixo', 'falarBaixo')).toMatchObject({ medo: umaVez.medo, confianca: umaVez.confianca });
  });

  it.each([1, 2, 3, 4])('acalma entre 3 e 6 rodadas quem lê os sinais, na tentativa %i', tentativa => {
    const { rodada } = jogarAteOApoio(lerOSinal, tentativa);
    expect(rodada).toBeGreaterThanOrEqual(3);
    expect(rodada).toBeLessThanOrEqual(6);
  });

  it('alternar ações sem observar nunca é o caminho mais curto', () => {
    const semObservar = jogar(...Array.from({ length: 12 }, (_, indice) => (indice % 2 ? 'falarBaixo' : 'esperar')));
    expect(podeReceberApoio(regras, semObservar)).toBe(false);
  });

  it('faz o animal fugir quando o medo chega ao máximo', () => {
    expect(jogar('tentarPegar').situacao).toBe('fugiu');
    expect(jogar('aproximarRapido').situacao).toBe('emAndamento');
  });

  it('permite cada ação de uso único somente uma vez', () => {
    const estado = jogar('oferecerAgua');
    expect(acaoDisponivel(regras, estado, 'oferecerAgua')).toBe(false);
    expect(executarAcao(regras, estado, 'oferecerAgua', 'boa')).toBe(estado);
  });

  it('não conclui e conta nova tentativa quando o apoio é chamado cedo', () => {
    expect(chamarApoio(regras, jogar('esperar'))).toMatchObject({ situacao: 'emAndamento', tentativa: 2 });
  });

  it('conclui quando a confiança alcançou o alvo', () => {
    expect(chamarApoio(regras, jogarAteOApoio(lerOSinal)).situacao).toBe('concluido');
  });

  it('ignora ações depois da fuga', () => {
    const fugiu = jogar('tentarPegar');
    expect(executarAcao(regras, fugiu, 'esperar', 'boa')).toBe(fugiu);
    expect(chamarApoio(regras, fugiu)).toBe(fugiu);
  });

  it('recusa ação desconhecida', () => {
    expect(() => jogar('colocarColeira')).toThrow('colocarColeira');
  });
});

describe('distância até o animal', () => {
  it.each([[30, 'contato'], [70, 'perto'], [100, 'boa'], [150, 'longe']] as const)('%i pixels é %s', (distancia, zona) => {
    expect(classificarDistancia(regras.distancias, distancia)).toBe(zona);
  });

  it('transforma a fala em grito quando está longe', () => {
    expect(acaoAoFalar('longe')).toBe('gritar');
    expect(acaoAoFalar('boa')).toBe('falarBaixo');
  });

  it('distingue chegar devagar, ir direto e tentar pegar', () => {
    expect(acaoAoSeAproximar('boa', 'perto')).toBe('aproximarDevagar');
    expect(acaoAoSeAproximar('longe', 'perto')).toBe('aproximarRapido');
    expect(acaoAoSeAproximar('perto', 'contato')).toBe('tentarPegar');
    expect(acaoAoSeAproximar('longe', 'boa')).toBeUndefined();
  });
});
