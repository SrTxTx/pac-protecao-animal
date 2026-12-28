import { expect, it } from 'vitest';
import { APARENCIAS_DAS_PESSOAS, tonsDe } from './pessoa-aparencia';
import { criarTelaDaPessoa, desenharPerfil, emEscalaDeCena } from './pessoa-em-cena';
import { buscarPose } from './pessoa-poses';

const EXPRESSAO = { piscando: false, bocaAberta: false, sorrindo: true };
const ALTURAS_NO_PEITO = [-2.4, -1.6, -0.8];

it.each(['parado', 'abaixando', 'agachado', 'servindo'] as const)('a roupa cobre o pescoço quando a pessoa está: %s', gesto => {
  const tela = criarTelaDaPessoa();
  const pose = buscarPose(gesto, 0, 0);
  desenharPerfil(tela, pose, EXPRESSAO, APARENCIAS_DAS_PESSOAS.voluntario);
  const tons = ALTURAS_NO_PEITO.map(altura => {
    const { x, y } = emEscalaDeCena({ x: pose.ombro.x - 0.4, y: pose.ombro.y + altura });
    return tela.lerTom(x, y);
  });
  const pele: readonly number[] = Object.values(tonsDe('pele'));
  expect(tons.filter(tom => pele.includes(tom))).toEqual([]);
});
