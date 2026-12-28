export const MUNDO = { largura: 720, altura: 560 };
export const SOL = { x: 345, y: 279, raio: 13 };
export const HORIZONTE = 300;
export const MURO = { fim: 290, topo: 282, base: 378 };
export const CALCADA = 376;
export const CHAO = { animal: 420, pessoas: 430 };

export const distanciaDoSol = (x: number, y: number): number => Math.hypot(x - SOL.x, y - SOL.y);
export const brilhoDoSol = (x: number, y: number, alcance: number): number => Math.exp(-distanciaDoSol(x, y) / alcance);
