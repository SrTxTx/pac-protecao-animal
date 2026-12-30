import { describe, expect, it } from 'vitest';
import { ensinarGuardaResponsavel } from '../textos-dos-moradores';
import { buscarMorador } from './biblioteca';
import { listarCuidados } from './cuidados-de-saude';
import { esquemaMoradores } from './esquemas';
import moradoresJson from './moradores.json';

const { animais } = esquemaMoradores.parse(moradoresJson);
const listarComCuidado = (codigo: string): readonly string[] => animais.filter(({ cuidados }) => cuidados.some(cuidado => cuidado === codigo)).map(({ id }) => id);

describe('cuidados de saúde', () => {
  it('seguem o que a página da FUJAMA informa', () => {
    expect(listarComCuidado('felv')).toEqual(['capuccino', 'pedro', 'juninho', 'cafu', 'emilia', 'escurinho', 'boulos', 'rincon', 'perigo', 'limonada', 'butter', 'alfajor']);
    expect(listarComCuidado('fiv')).toEqual(['inox', 'bergamota', 'ze', 'tunico', 'blipi']);
    expect(listarComCuidado('tresPatas')).toEqual(['aquiles', 'filomena', 'omalley']);
    expect(listarComCuidado('especial')).toEqual(['wanda', 'clovis', 'kibe']);
  });

  it('só gato tem FeLV ou FIV, e a explicação diz que pessoas não pegam', () => {
    [...listarComCuidado('felv'), ...listarComCuidado('fiv')].map(buscarMorador).forEach(morador => {
      expect(morador.especie).toBe('Gato');
      expect(listarCuidados(morador).map(({ texto }) => texto).join(' ')).toContain('não para pessoas');
    });
  });

  it('um animal pode ter mais de um cuidado', () => {
    expect(listarCuidados(buscarMorador('emilia')).map(({ rotulo }) => rotulo)).toEqual(['Vive com um olho', 'FeLV+']);
  });

  it('quem precisa de cuidado especial recebe a orientação de falar com a equipe', () => {
    animais.forEach(morador => expect(ensinarGuardaResponsavel(morador).includes('converse com a equipe')).toBe(morador.cuidados.length > 0));
  });
});
