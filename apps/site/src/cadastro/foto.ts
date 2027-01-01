import { codificarBytes } from './base64';

const LARGURA_MAXIMA = 1200;
const QUALIDADE = 0.85;

export async function prepararFoto(arquivo: File): Promise<string> {
  const imagem = await createImageBitmap(arquivo).catch(() => { throw new Error(`Não deu para abrir a foto ${arquivo.name}. Use uma foto em JPG ou PNG.`); });
  const escala = Math.min(1, LARGURA_MAXIMA / Math.max(imagem.width, imagem.height));
  const tela = Object.assign(document.createElement('canvas'), { width: Math.round(imagem.width * escala), height: Math.round(imagem.height * escala) });
  tela.getContext('2d')?.drawImage(imagem, 0, 0, tela.width, tela.height);
  const jpeg = await new Promise<Blob | null>(resolver => tela.toBlob(resolver, 'image/jpeg', QUALIDADE));
  if (!jpeg) throw new Error('Não deu para preparar a foto');
  return codificarBytes(new Uint8Array(await jpeg.arrayBuffer()));
}
