import cuidadosJson from './cuidados-de-saude.json';
import { esquemaCuidadosDeSaude } from './esquemas';
import type { Morador } from './esquemas';

const explicacoes = esquemaCuidadosDeSaude.parse(cuidadosJson);

export type CuidadoDeSaude = (typeof explicacoes)[Morador['cuidados'][number]];
export const listarCuidados = ({ cuidados }: Pick<Morador, 'cuidados'>): readonly CuidadoDeSaude[] => cuidados.map(codigo => explicacoes[codigo]);
