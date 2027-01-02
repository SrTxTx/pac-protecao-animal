import { DatabaseSync } from 'node:sqlite';
import type { SQLOutputValue, StatementSync } from 'node:sqlite';
import { FAIXAS_ETARIAS, TEMAS } from '../../../packages/shared/src/evento-de-aprendizagem.ts';
import type { EventoDeAprendizagem } from '../../../packages/shared/src/evento-de-aprendizagem.ts';

export interface GuardaDeEventos {
  guardar(eventos: readonly EventoDeAprendizagem[]): number;
  listar(): readonly EventoDeAprendizagem[];
  contar(): number;
}

const ESPERA_PELO_BANCO_MS = 5_000;

type LinhaDoBanco = Record<string, SQLOutputValue>;

const CRIAR_TABELA = `
  CREATE TABLE IF NOT EXISTS evento_aprendizagem (
    id TEXT PRIMARY KEY,
    sessao_id TEXT NOT NULL,
    caso_id TEXT NOT NULL,
    oa INTEGER NOT NULL CHECK (oa BETWEEN 1 AND 6),
    tema TEXT NOT NULL,
    item TEXT NOT NULL,
    acao TEXT NOT NULL,
    correta INTEGER NOT NULL CHECK (correta IN (0, 1)),
    tentativa INTEGER NOT NULL CHECK (tentativa >= 1),
    tempo_decisao_ms INTEGER NOT NULL CHECK (tempo_decisao_ms >= 0),
    faixa TEXT,
    versao_conteudo TEXT NOT NULL,
    ts TEXT NOT NULL
  ) STRICT;
  CREATE INDEX IF NOT EXISTS evento_por_sessao ON evento_aprendizagem (sessao_id, ts);
`;
const INSERIR = 'INSERT OR IGNORE INTO evento_aprendizagem VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
const CONTAR = 'SELECT count(*) AS total FROM evento_aprendizagem';
const LISTAR = 'SELECT * FROM evento_aprendizagem ORDER BY ts, rowid';

export class BancoDeEventos implements GuardaDeEventos {
  private readonly banco: DatabaseSync;
  private readonly inserir: StatementSync;

  constructor(caminho: string) {
    this.banco = new DatabaseSync(caminho, { timeout: ESPERA_PELO_BANCO_MS });
    this.banco.exec(CRIAR_TABELA);
    this.inserir = this.banco.prepare(INSERIR);
  }

  guardar(eventos: readonly EventoDeAprendizagem[]): number {
    this.banco.exec('BEGIN');
    try {
      const novos = eventos.reduce((total, evento) => total + Number(this.inserir.run(...listarColunas(evento)).changes), 0);
      this.banco.exec('COMMIT');
      return novos;
    } catch (erro) {
      this.banco.exec('ROLLBACK');
      throw erro;
    }
  }

  listar(): readonly EventoDeAprendizagem[] {
    return this.banco.prepare(LISTAR).all().map(montarEvento);
  }

  contar(): number {
    return Number(this.banco.prepare(CONTAR).get()?.total ?? 0);
  }

  copiarPara(caminho: string): void {
    this.banco.prepare('VACUUM INTO ?').run(caminho);
  }

  fechar(): void {
    this.banco.close();
  }
}

const listarColunas = (evento: EventoDeAprendizagem): (string | number | null)[] => [
  evento.id, evento.sessaoId, evento.casoId, evento.oa, evento.tema, evento.item, evento.acaoEscolhida, Number(evento.correta),
  evento.tentativa, evento.tempoDecisaoMs, evento.faixa, evento.versaoConteudo, evento.ocorridoEm
];

function montarEvento(linha: LinhaDoBanco): EventoDeAprendizagem {
  const tema = TEMAS.find(conhecido => conhecido === linha.tema);
  if (!tema) throw new Error(`Tema desconhecido no banco: ${String(linha.tema)}`);
  return {
    id: String(linha.id), sessaoId: String(linha.sessao_id), casoId: String(linha.caso_id), oa: Number(linha.oa), tema,
    item: String(linha.item), acaoEscolhida: String(linha.acao), correta: linha.correta === 1, tentativa: Number(linha.tentativa),
    tempoDecisaoMs: Number(linha.tempo_decisao_ms), faixa: FAIXAS_ETARIAS.find(conhecida => conhecida === linha.faixa) ?? null,
    versaoConteudo: String(linha.versao_conteudo), ocorridoEm: String(linha.ts)
  };
}
