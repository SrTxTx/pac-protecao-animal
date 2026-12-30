import { codificarBytes, decodificarBytes } from './base64';

export interface Cofre {
  readonly sal: string;
  readonly iv: string;
  readonly conteudo: string;
}

const VOLTAS_DA_DERIVACAO = 600_000;

async function derivarChave(senha: string, sal: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sal, iterations: VOLTAS_DA_DERIVACAO, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function trancar(texto: string, senha: string): Promise<Cofre> {
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const chave = await derivarChave(senha, sal);
  const cifrado = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chave, new TextEncoder().encode(texto));
  return { sal: codificarBytes(sal), iv: codificarBytes(iv), conteudo: codificarBytes(new Uint8Array(cifrado)) };
}

export async function destrancar({ sal, iv, conteudo }: Cofre, senha: string): Promise<string | undefined> {
  try {
    const chave = await derivarChave(senha, decodificarBytes(sal));
    const aberto = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decodificarBytes(iv) }, chave, decodificarBytes(conteudo));
    return new TextDecoder().decode(aberto);
  } catch {
    return undefined;
  }
}
