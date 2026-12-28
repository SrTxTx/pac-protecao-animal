import type { Indicadores } from '../../../packages/shared/src/indicadores.ts';
import './estilos.css';
import { criarTelaDeFalha, criarTelaDosIndicadores } from './telas-do-painel';

const INTERVALO_MS = 10_000;
const painel = document.getElementById('painel');
let ultimoTexto: string | undefined;

async function atualizar(): Promise<void> {
  try {
    const resposta = await fetch('/analytics/agregados');
    if (!resposta.ok) throw new Error(`O servidor respondeu ${resposta.status}`);
    const texto = await resposta.text();
    if (texto === ultimoTexto) return;
    const indicadores: Indicadores = JSON.parse(texto);
    painel?.replaceChildren(...criarTelaDosIndicadores(indicadores));
    ultimoTexto = texto;
  } catch {
    ultimoTexto = undefined;
    painel?.replaceChildren(criarTelaDeFalha());
  }
}

void atualizar();
window.setInterval(() => void atualizar(), INTERVALO_MS);
