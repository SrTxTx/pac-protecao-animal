const TAMANHO_DO_CAMPO = 256;
const POLINOMIO_DO_CAMPO = 0x11d;

const potencias: number[] = [];
const logaritmos: number[] = [];

for (let expoente = 0, valor = 1; expoente < TAMANHO_DO_CAMPO - 1; expoente++) {
  potencias[expoente] = valor;
  logaritmos[valor] = expoente;
  valor = valor * 2 >= TAMANHO_DO_CAMPO ? (valor * 2) ^ POLINOMIO_DO_CAMPO : valor * 2;
}

const elevar = (expoente: number): number => potencias[expoente % (TAMANHO_DO_CAMPO - 1)] ?? 0;

function multiplicar(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : elevar((logaritmos[a] ?? 0) + (logaritmos[b] ?? 0));
}

function criarGerador(grau: number): readonly number[] {
  let gerador = [1];
  for (let raiz = 0; raiz < grau; raiz++) {
    const deslocado = [...gerador, 0];
    gerador = deslocado.map((coeficiente, indice) => coeficiente ^ multiplicar(gerador[indice - 1] ?? 0, elevar(raiz)));
  }
  return gerador;
}

export function calcularCorrecao(dados: readonly number[], quantidade: number): readonly number[] {
  const gerador = criarGerador(quantidade).slice(1);
  let resto = Array.from({ length: quantidade }, () => 0);
  for (const dado of dados) {
    const fator = dado ^ (resto[0] ?? 0);
    resto = [...resto.slice(1), 0].map((valor, indice) => valor ^ multiplicar(gerador[indice] ?? 0, fator));
  }
  return resto;
}
