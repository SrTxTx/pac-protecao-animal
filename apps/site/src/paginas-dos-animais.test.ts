import { expect, it } from 'vitest';
import { listarForaDoSite, montarAcervo, moradoresDaFujama } from './acervo';
import { CADASTRO_VAZIO } from './cadastro/esquema';
import { criarEnderecoParaDivulgar, montarPaginaDeQuemSaiu, montarPaginaDoAnimal } from './paginas-dos-animais';

const pedro = montarAcervo(moradoresDaFujama, CADASTRO_VAZIO).find(({ id }) => id === 'pedro');
if (!pedro) throw new Error('Pedro precisa estar no acervo');

it('a página do animal mostra o nome e a foto dele na prévia e leva à ficha', () => {
  const pagina = montarPaginaDoAnimal(pedro, 'assets/pedro-abc.jpg');
  expect(pagina).toContain('property="og:title" content="Pedro espera uma família"');
  expect(pagina).toContain('property="og:image" content="https://srtxtx.github.io/pac-protecao-animal/assets/pedro-abc.jpg"');
  expect(pagina).toContain("location.replace('../#animal/pedro')");
});

it('o que a equipe escreve não vira código na página', () => {
  const pagina = montarPaginaDoAnimal({ ...pedro, nome: '"><script>alert(1)</script>' }, 'assets/pedro.jpg');
  expect(pagina).not.toContain('<script>alert');
  expect(pagina).toContain('&quot;&gt;&lt;script&gt;alert(1)');
});

it('quem saiu do site continua com página, sem abrir uma ficha que não existe', () => {
  const retirados = [{ id: 'pedro', em: '01/01/2027', motivo: 'adotado' }, { id: 'chawli', em: '01/01/2027', motivo: 'outro' }, { id: 'ninguem', em: '01/01/2027', motivo: 'outro' }] as const;
  const [adotado, retirado, ...resto] = listarForaDoSite(moradoresDaFujama, { ...CADASTRO_VAZIO, retirados: [...retirados] }).map(montarPaginaDeQuemSaiu);
  expect(adotado).toContain('<h1>Pedro já encontrou uma família</h1>');
  expect(adotado).not.toContain('location.replace');
  expect(retirado).toContain('<h1>Chawli não está mais na lista de adoção</h1>');
  expect(resto).toEqual([]);
});

it('o endereço para divulgar sai da página aberta', () => {
  expect(criarEnderecoParaDivulgar('pedro', 'https://exemplo.test/site/?x=1#animal/pedro')).toBe('https://exemplo.test/site/animal/pedro.html');
});
