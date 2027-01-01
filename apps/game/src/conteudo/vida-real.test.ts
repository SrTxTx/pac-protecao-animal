import { describe, expect, it } from 'vitest';
import { anunciarFamilia, apresentarAnimalDeVerdade, convidarAConhecer, resumirVidaReal } from '../textos-dos-moradores';
import { buscarMorador } from './biblioteca';
import { lerSituacoesReais } from './vida-real';

const CHAWLI = buscarMorador('chawli');
const PEDRO = buscarMorador('pedro');

describe('o que a equipe registrou no site', () => {
  it('separa quem foi adotado de quem saiu por outro motivo', () => {
    const situacoes = lerSituacoesReais({ retirados: [{ id: 'chawli', em: '01/01/2027', motivo: 'adotado' }, { id: 'pedro', em: '01/01/2027' }], novos: [] });
    expect([...situacoes]).toEqual([['chawli', 'adotado'], ['pedro', 'foraDaLista']]);
  });

  it('aceita um cadastro sem retiradas', () => {
    expect(lerSituacoesReais({}).size).toBe(0);
  });
});

describe('o que o jogo conta sobre a vida real', () => {
  it('comemora quem foi adotado, no gênero certo', () => {
    expect(apresentarAnimalDeVerdade(CHAWLI, 'adotado')).toContain('Ela já foi adotada e tem uma família.');
    expect(apresentarAnimalDeVerdade(PEDRO, 'adotado')).toContain('Ele já foi adotado e tem uma família.');
    expect(anunciarFamilia(CHAWLI, 0, 'adotado').join(' ')).toContain('De verdade, ela também já foi adotada!');
  });

  it.each(['adotado', 'foraDaLista'] as const)('não diz que procura família quem está como %s', situacao => {
    const falas = [apresentarAnimalDeVerdade(CHAWLI, situacao), convidarAConhecer(CHAWLI, situacao), ...anunciarFamilia(CHAWLI, 0, situacao)].join(' ');
    expect(falas).not.toMatch(/procura uma família|pode estar esperando|esperando a sua/);
  });

  it.each([[0, 'esperam uma família'], [1, 'Um deles já foi adotado'], [3, '3 deles já foram adotados']])('resume %i adoções', (adotados, trecho) => {
    expect(resumirVidaReal(adotados)).toContain(trecho);
  });
});
