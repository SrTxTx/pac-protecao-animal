import { z } from 'zod';
import encerramentoJson from './encerramento.json';
import { idDaZona } from './esquema-da-zona';

const texto = z.string().min(1);

const esquemaDoEncerramento = z.object({
  cenas: z.array(z.object({ zonaId: idDaZona, quem: z.enum(['coordenadora', 'colega', 'equipe', 'tratadora']), texto })).min(1),
  canais: z.array(z.object({ assunto: texto, contato: texto, detalhe: texto })).min(1),
  formasDeAjudar: z.array(z.object({ nome: texto, texto })).min(3),
  pagina: z.object({ rotulo: texto, endereco: z.url({ protocol: /^https$/ }) }),
  conferidoEm: texto
});

export type Encerramento = z.infer<typeof esquemaDoEncerramento>;
export type CenaDeDespedida = Encerramento['cenas'][number];

export const encerramento: Encerramento = esquemaDoEncerramento.parse(encerramentoJson);
