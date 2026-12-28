import { describe, expect, it } from 'vitest';
import { Progresso } from './progresso';
import { resumirPorTema, TEMAS } from './relatorio';

const responder = (progresso: Progresso, item: string, ...acertos: readonly boolean[]): void =>
  acertos.forEach(acertou => progresso.registrarResposta({ tema: 'sinais', casoId: 'C01', item }, acertou));
const resumirSinais = (progresso: Progresso) => resumirPorTema(progresso.listarPrimeirasRespostas()).find(({ tema }) => tema === 'sinais');

describe('relatório de aprendizagem', () => {
  it('conta só a primeira resposta de cada item', () => {
    const progresso = new Progresso();
    responder(progresso, 'encolhido', false, true);
    responder(progresso, 'relaxado', true, false);
    expect(resumirSinais(progresso)).toEqual({ tema: 'sinais', dePrimeira: 1, total: 2 });
  });

  it('separa o mesmo item em casos diferentes', () => {
    const progresso = new Progresso();
    ['C01', 'C04'].forEach(casoId => progresso.registrarResposta({ tema: 'sinais', casoId, item: 'encolhido' }, true));
    expect(resumirSinais(progresso)?.total).toBe(2);
  });

  it('mostra todos os temas, mesmo sem nenhuma resposta', () => {
    expect(resumirPorTema({})).toEqual(TEMAS.map(tema => ({ tema, dePrimeira: 0, total: 0 })));
  });

  it('guarda as respostas com a partida e apaga ao começar de novo', () => {
    const progresso = new Progresso();
    responder(progresso, 'encolhido', true);
    const retomado = new Progresso();
    retomado.retomar(progresso.registrar());
    expect(resumirSinais(retomado)?.dePrimeira).toBe(1);
    retomado.recomecar();
    expect(resumirSinais(retomado)?.total).toBe(0);
  });
});
