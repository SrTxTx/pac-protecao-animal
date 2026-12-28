import { describe, expect, it } from 'vitest';
import { gerarCodigoQr } from '../dominio/codigo-qr';
import { buscarAnimal, buscarCaso, listarCasosDaZona, zonas } from './biblioteca';
import { encerramento } from './encerramento';

describe('encerramento', () => {
  it('passa uma vez por cada zona da cidade', () => {
    expect(encerramento.cenas.map(({ zonaId }) => zonaId).sort()).toEqual(zonas.map(({ id }) => id).sort());
  });

  it.each(encerramento.cenas)('conta como estão os três animais de $zonaId', ({ zonaId, texto }) => {
    const nomes = listarCasosDaZona(zonaId).map(casoId => buscarAnimal(buscarCaso(casoId).animalId).nome);
    expect(nomes.filter(nome => !texto.includes(nome))).toEqual([]);
    expect(nomes).toHaveLength(3);
  });

  it('o endereço da página oficial é da prefeitura e cabe no QR Code', () => {
    const { endereco } = encerramento.pagina;
    expect(new URL(endereco).hostname).toBe('www.jaraguadosul.sc.gov.br');
    expect(gerarCodigoQr(endereco).length).toBeGreaterThan(21);
  });

  it('mostra o canal de maus-tratos antes dos outros', () => {
    expect(encerramento.canais[0]?.assunto).toBe('Maus-tratos');
  });
});
