import { describe, expect, it } from 'vitest';
import { acrescentar, buscarRetirada, criarId, devolver, formatarData, lerPeso, montarNovo, retirar } from './alteracoes';
import { CADASTRO_VAZIO, escreverCadastro, lerCadastro } from './esquema';

const montarCampos = (valores: Record<string, string>): FormData => {
  const campos = new FormData();
  Object.entries(valores).forEach(([nome, valor]) => campos.set(nome, valor));
  return campos;
};

const CAMPOS_DA_LUNA = { nome: 'Luna', especie: 'Gato', sexo: 'fêmea', idade: '3 anos', peso: '4,5', porte: 'pequeno', temperamento: 'Dócil', foto: 'luna.jpg' };

describe('identificador', () => {
  it('vem do nome, sem acento nem espaço', () => {
    expect(criarId("O'Malley Júnior", [])).toBe('o-malley-junior');
  });

  it('ganha um número quando o nome já existe', () => {
    expect(criarId('Luna', ['luna', 'luna-2'])).toBe('luna-3');
  });

  it('nunca fica vazio', () => {
    expect(criarId('***', [])).toBe('animal');
  });
});

describe('retirar e devolver', () => {
  it('guarda a data da retirada e deixa devolver', () => {
    const retirado = retirar(CADASTRO_VAZIO, 'chawli', '30/12/2026');
    expect(buscarRetirada(retirado, 'chawli')).toEqual({ id: 'chawli', em: '30/12/2026' });
    expect(buscarRetirada(devolver(retirado, 'chawli'), 'chawli')).toBeUndefined();
  });

  it('não repete quem já foi retirado', () => {
    const duasVezes = retirar(retirar(CADASTRO_VAZIO, 'chawli', '29/12/2026'), 'chawli', '30/12/2026');
    expect(duasVezes.retirados).toEqual([{ id: 'chawli', em: '30/12/2026' }]);
  });
});

describe('cadastro de um animal novo', () => {
  it('monta a ficha a partir do formulário', () => {
    const resultado = montarNovo(montarCampos({ ...CAMPOS_DA_LUNA, cuidados: 'felv' }), ['luna'], '30/12/2026');
    expect(resultado).toEqual({ ok: true, animal: { ...CAMPOS_DA_LUNA, id: 'luna-2', peso: 4.5, cuidados: ['felv'], foto: 'luna-2.jpg', cadastradoEm: '30/12/2026' } });
  });

  it('explica em português o que faltou', () => {
    expect(montarNovo(montarCampos({ ...CAMPOS_DA_LUNA, idade: 'três anos' }), [], '30/12/2026')).toEqual({ ok: false, erro: 'Escreva a idade como "2 meses" ou "3 anos"' });
    expect(montarNovo(montarCampos({ ...CAMPOS_DA_LUNA, peso: 'pesado' }), [], '30/12/2026')).toMatchObject({ ok: false, erro: expect.stringContaining('peso') });
    expect(montarNovo(montarCampos({ ...CAMPOS_DA_LUNA, foto: '' }), [], '30/12/2026')).toEqual({ ok: false, erro: 'Escolha uma foto' });
  });

  it('vai e volta do arquivo sem perder nada', () => {
    const resultado = montarNovo(montarCampos(CAMPOS_DA_LUNA), [], '30/12/2026');
    if (!resultado.ok) throw new Error(resultado.erro);
    const cadastro = acrescentar(retirar(CADASTRO_VAZIO, 'paquito', '30/12/2026'), resultado.animal);
    expect(lerCadastro(escreverCadastro(cadastro))).toEqual(cadastro);
    expect(escreverCadastro(cadastro).endsWith('\n')).toBe(true);
  });
});

it('lê peso com vírgula e escreve a data por extenso', () => {
  expect(lerPeso(' 4,5 ')).toBe(4.5);
  expect(formatarData(new Date(2026, 11, 30))).toBe('30/12/2026');
});
