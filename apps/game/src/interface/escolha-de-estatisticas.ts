import { ENVIO_DAS_ESTATISTICAS } from '../dominio/preferencias';
import type { EstatisticasDaPartida } from '../dominio/estatisticas-da-partida';
import { IDADES, ROTULOS_DAS_OPCOES, TEXTOS, TITULOS_DAS_OPCOES } from '../textos';
import { criarElemento } from './elementos';
import { criarGrupoDeOpcoes } from './grupo-de-opcoes';
import type { GuardaDasPreferencias } from './guarda-das-preferencias';

export function criarEscolhaDeEstatisticas(preferencias: GuardaDasPreferencias, estatisticas: EstatisticasDaPartida): HTMLElement {
  const idade = criarGrupoDeOpcoes({ titulo: TEXTOS.suaIdade, opcoes: IDADES, emUso: estatisticas.faixa, aoEscolher: faixa => { estatisticas.faixa = faixa; } });
  const detalhes = criarElemento('div', {}, [idade, criarElemento('p', { texto: TEXTOS.oQueVai })]);
  detalhes.hidden = preferencias.atuais.estatisticas === 'naoEnviar';
  const envio = criarGrupoDeOpcoes({
    titulo: TITULOS_DAS_OPCOES.estatisticas,
    opcoes: ENVIO_DAS_ESTATISTICAS.map(valor => ({ valor, rotulo: ROTULOS_DAS_OPCOES.estatisticas[valor] })),
    emUso: preferencias.atuais.estatisticas,
    aoEscolher: valor => {
      preferencias.mudar({ estatisticas: valor });
      detalhes.hidden = valor === 'naoEnviar';
    }
  });
  return criarElemento('div', { classe: 'escolha-de-estatisticas' }, [criarElemento('p', { texto: TEXTOS.avisoEstatisticas }), envio, detalhes]);
}
