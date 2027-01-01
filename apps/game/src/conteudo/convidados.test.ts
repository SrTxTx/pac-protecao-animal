import { describe, expect, it } from 'vitest';
import { Progresso } from '../dominio/progresso';
import { aconselhar, anunciarFamilia, despedirDaRua, explicarProximoPasso, liberarCarinho, ROTULO_DA_APROXIMACAO } from '../textos-dos-moradores';
import { moradores } from './biblioteca';
import { aceitaCarinho, aproximarDe, buscarConvidado } from './convidados';

const COMO_BICHO_PERDIDO = ['carinho', 'conhecendo', 'desconfiado', 'assustado', 'temperamental', 'semContato', 'especial', 'dormindo'];

describe.each(moradores.animais)('$nome', morador => {
  const { aproximacao, carinho } = buscarConvidado(morador.id);

  it('pode ser resgatado sem ninguém encostar nele antes da equipe chegar', () => {
    expect(aproximacao?.desafio.tipo).toBe(aproximarDe(morador));
    expect(aproximacao?.desafio.tipo).not.toBe('carinho');
    expect(aproximacao?.convite.join(' ')).toContain(morador.nome);
    expect(aproximacao?.despedida).toContain('chame a equipe');
    expect(ROTULO_DA_APROXIMACAO[aproximarDe(morador)]).toBeTruthy();
  });

  it('só recebe carinho se for dócil, e com a equipe por perto', () => {
    expect(carinho !== undefined).toBe(['carinho', 'conhecendo'].includes(morador.convivio));
    if (carinho) expect(carinho.convite.join(' ')).toContain('Estou aqui do lado');
  });

  it('segue da rua para a feira e da feira para uma família', () => {
    const progresso = new Progresso();
    expect(explicarProximoPasso(morador, progresso)).toContain('feira de adoção');
    progresso.fazerAmizade(morador.id);
    expect(explicarProximoPasso(morador, progresso)).toContain('Chame a equipe');
    progresso.resgatar(morador.id);
    expect(explicarProximoPasso(morador, progresso)).toContain('família');
    expect(aconselhar(morador, true)).not.toBe(aconselhar(morador, false));
    expect(despedirDaRua(morador)).toContain('no Centro');
    expect(anunciarFamilia(morador, 0, 'procurando').join(' ')).toContain('(47) 3409-0290');
  });
});

it('há animais de todos os jeitos para resgatar', () => {
  expect(new Set(moradores.animais.map(({ convivio }) => convivio))).toEqual(new Set(COMO_BICHO_PERDIDO));
});

it('os dóceis não pedem todos a mesma aproximação', () => {
  const doceis = moradores.animais.filter(aceitaCarinho);
  expect(new Set(doceis.map(aproximarDe)).size).toBeGreaterThanOrEqual(4);
  doceis.forEach(morador => expect(liberarCarinho(morador)).toContain(morador.nome));
});

it('nenhum animal é cópia de outro', () => {
  const aparencias = moradores.animais.map(({ especie, porte, visual }) => JSON.stringify([especie, porte, visual]));
  expect(new Set(aparencias).size).toBe(moradores.animais.length);
});
