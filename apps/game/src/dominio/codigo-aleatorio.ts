const TAMANHOS_DAS_PARTES = [8, 4, 4, 4, 12] as const;
const MARCA_DA_VERSAO = { indice: 6, limpar: 0x0f, marcar: 0x40 };
const MARCA_DA_VARIANTE = { indice: 8, limpar: 0x3f, marcar: 0x80 };

export function gerarCodigoAleatorio(): string {
  const numeros = crypto.getRandomValues(new Uint8Array(16));
  [MARCA_DA_VERSAO, MARCA_DA_VARIANTE].forEach(({ indice, limpar, marcar }) => { numeros[indice] = ((numeros[indice] ?? 0) & limpar) | marcar; });
  const digitos = [...numeros].map(numero => numero.toString(16).padStart(2, '0')).join('');
  let inicio = 0;
  return TAMANHOS_DAS_PARTES.map(tamanho => digitos.slice(inicio, inicio += tamanho)).join('-');
}
