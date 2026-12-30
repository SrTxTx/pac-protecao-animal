const PEDACO = 0x8000;

export function codificarBytes(bytes: Uint8Array): string {
  let binario = '';
  for (let inicio = 0; inicio < bytes.length; inicio += PEDACO) binario += String.fromCharCode(...bytes.subarray(inicio, inicio + PEDACO));
  return btoa(binario);
}

export const codificarTexto = (texto: string): string => codificarBytes(new TextEncoder().encode(texto));

export const decodificarTexto = (base64: string): string => new TextDecoder().decode(Uint8Array.from(atob(base64.replace(/\s/g, '')), letra => letra.charCodeAt(0)));

export const decodificarBytes = (base64: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(base64), letra => letra.charCodeAt(0));
