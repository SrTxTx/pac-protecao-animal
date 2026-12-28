export const prenderEntreZeroEUm = (valor: number): number => Math.max(0, Math.min(1, valor));

export function suavizarTrecho(valor: number): number {
  const avanco = prenderEntreZeroEUm(valor);
  return avanco * avanco * (3 - 2 * avanco);
}

export const subirEDescer = (avanco: number, rampa = 0.25): number => suavizarTrecho(Math.min(avanco, 1 - avanco) / rampa);

export function acelerarEFrear(avanco: number, rampa: number): number {
  const velocidade = 1 / (1 - rampa);
  if (avanco < rampa) return (velocidade * avanco ** 2) / (2 * rampa);
  if (avanco > 1 - rampa) return 1 - (velocidade * (1 - avanco) ** 2) / (2 * rampa);
  return velocidade * (avanco - rampa / 2);
}

export const oscilarSemRepetir = (tempo: number, periodo: number): number =>
  (Math.sin(tempo / periodo) + Math.sin(tempo / (periodo * 1.618) + 1.3) * 0.6) / 1.6;
