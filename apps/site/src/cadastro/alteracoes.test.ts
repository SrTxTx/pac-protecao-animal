import { describe, expect, it } from 'vitest';
import { acrescentar, buscarRetirada, contarAdotados, criarId, devolver, editar, formatarData, lerPeso, montarEdicao, montarNovo, retirar } from './alteracoes';
import type { FotoEscolhida } from './alteracoes';
import { CADASTRO_VAZIO, escreverCadastro, lerCadastro } from './esquema';
import { buscarFicha, listarFotos } from './fichas';
import { moradoresDaFujama } from '../acervo';

const montarCampos = (valores: Record<string, string>): FormData => {
  const campos = new FormData();
  Object.entries(valores).forEach(([nome, valor]) => campos.set(nome, valor));
  return campos;
};

const CAMPOS_DA_LUNA = { nome: 'Luna', especie: 'Gato', sexo: 'fêmea', idade: '3 anos', peso: '4,5', porte: 'pequeno', temperamento: 'Dócil' };
const FOTO_NOVA = new File(['foto'], 'da-camera.jpg', { type: 'image/jpeg' });
const HOJE = new Date(2026, 11, 30);
const MARCA_DO_ENVIO = HOJE.getTime().toString(36);
const montarEnvio = (valores: Record<string, string>, fotos: readonly FotoEscolhida[]) => ({ campos: montarCampos(valores), fotos });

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
    expect(buscarRetirada(retirado, 'chawli')).toEqual({ id: 'chawli', em: '30/12/2026', motivo: 'outro' });
    expect(buscarRetirada(devolver(retirado, 'chawli'), 'chawli')).toBeUndefined();
  });

  it('não repete quem já foi retirado', () => {
    const duasVezes = retirar(retirar(CADASTRO_VAZIO, 'chawli', '29/12/2026'), 'chawli', '30/12/2026');
    expect(duasVezes.retirados).toEqual([{ id: 'chawli', em: '30/12/2026', motivo: 'outro' }]);
  });

  it('conta quem foi adotado, e só quem foi', () => {
    const cadastro = retirar(retirar(CADASTRO_VAZIO, 'chawli', '30/12/2026', 'adotado'), 'paquito', '30/12/2026');
    expect(contarAdotados(cadastro)).toBe(1);
    expect(buscarRetirada(cadastro, 'chawli')?.motivo).toBe('adotado');
  });
});

describe('cadastro de um animal novo', () => {
  it('monta a ficha a partir do formulário', () => {
    const resultado = montarNovo(montarEnvio({ ...CAMPOS_DA_LUNA, cuidados: 'felv' }, [FOTO_NOVA]), ['luna'], HOJE);
    const foto = `luna-2-${MARCA_DO_ENVIO}-1.jpg`;
    expect(resultado).toEqual({ ok: true, valor: { animal: { ...CAMPOS_DA_LUNA, id: 'luna-2', peso: 4.5, cuidados: ['felv'], descricao: '', foto, outrasFotos: [], cadastradoEm: '30/12/2026' }, paraEnviar: [{ nome: foto, arquivo: FOTO_NOVA }] } });
  });

  it.each([[{ idade: 'três anos' }, 'Escreva a idade como "2 meses" ou "3 anos"'], [{ peso: 'pesado' }, 'Escreva o peso em quilos, como 4,5'], [{ descricao: 'a'.repeat(601) }, 'A descrição pode ter até 600 letras']])('explica em português o que faltou: %o', (errado, erro) => {
    expect(montarNovo(montarEnvio({ ...CAMPOS_DA_LUNA, ...errado }, [FOTO_NOVA]), [], HOJE)).toEqual({ ok: false, erro });
  });

  it('pede pelo menos uma foto', () => {
    expect(montarNovo(montarEnvio(CAMPOS_DA_LUNA, []), [], HOJE)).toEqual({ ok: false, erro: 'Escolha uma foto' });
  });

  it('vai e volta do arquivo sem perder nada', () => {
    const resultado = montarNovo(montarEnvio({ ...CAMPOS_DA_LUNA, descricao: 'Gosta de colo.\nDorme muito.' }, [FOTO_NOVA, FOTO_NOVA]), [], HOJE);
    if (!resultado.ok) throw new Error(resultado.erro);
    const cadastro = acrescentar(retirar(CADASTRO_VAZIO, 'paquito', '30/12/2026'), resultado.valor.animal);
    expect(lerCadastro(escreverCadastro(cadastro))).toEqual(cadastro);
    expect(escreverCadastro(cadastro).endsWith('\n')).toBe(true);
  });
});

describe('edição de uma ficha', () => {
  it('guarda a ordem das fotos e envia só as novas', () => {
    const resultado = montarEdicao(montarEnvio(CAMPOS_DA_LUNA, [FOTO_NOVA, 'chawli.jpg']), 'chawli', HOJE);
    const nova = `chawli-${MARCA_DO_ENVIO}-1.jpg`;
    expect(resultado).toEqual({ ok: true, valor: { edicao: { ...CAMPOS_DA_LUNA, peso: 4.5, cuidados: [], descricao: '', foto: nova, outrasFotos: ['chawli.jpg'] }, paraEnviar: [{ nome: nova, arquivo: FOTO_NOVA }] } });
  });

  it('explica o que faltou do mesmo jeito que no cadastro', () => {
    expect(montarEdicao(montarEnvio({ ...CAMPOS_DA_LUNA, nome: ' ' }, ['chawli.jpg']), 'chawli', HOJE)).toEqual({ ok: false, erro: 'Escreva o nome do animal' });
    expect(montarEdicao(montarEnvio(CAMPOS_DA_LUNA, []), 'chawli', HOJE)).toEqual({ ok: false, erro: 'Escolha uma foto' });
  });
});

describe('ficha que abre para editar', () => {
  it('a da FUJAMA vem com a foto dela e sem descrição', () => {
    expect(listarFotos(CADASTRO_VAZIO, moradoresDaFujama, 'chawli')).toEqual(['chawli.jpg']);
    expect(buscarFicha(CADASTRO_VAZIO, moradoresDaFujama, 'chawli')).toMatchObject({ nome: 'Chawli', descricao: '' });
  });

  it('a edição vale por cima do cadastro, mesmo quando apaga a descrição', () => {
    const novo = montarNovo(montarEnvio({ ...CAMPOS_DA_LUNA, descricao: 'Gosta de colo' }, [FOTO_NOVA, FOTO_NOVA]), [], HOJE);
    const edicao = montarEdicao(montarEnvio(CAMPOS_DA_LUNA, ['luna-b.jpg']), 'luna', HOJE);
    if (!novo.ok || !edicao.ok) throw new Error('a ficha da Luna precisa valer');
    const cadastro = editar(acrescentar(CADASTRO_VAZIO, novo.valor.animal), 'luna', edicao.valor.edicao);
    expect(listarFotos(cadastro, moradoresDaFujama, 'luna')).toEqual(['luna-b.jpg']);
    expect(buscarFicha(cadastro, moradoresDaFujama, 'luna')?.descricao).toBe('');
  });
});

it('lê peso com vírgula e escreve a data por extenso', () => {
  expect(lerPeso(' 4,5 ')).toBe(4.5);
  expect(formatarData(new Date(2026, 11, 30))).toBe('30/12/2026');
});
