// Foto do celular (vários MB) vira WebP de até 1200px antes de subir: carrega rápido no site e cabe no limite de 2 MB do Storage.
export async function shrinkImage(file: File, max = 1200, quality = 0.82): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) {
    throw new Error('Escolha uma imagem (JPG, PNG ou WebP).');
  }
  if (file.size > 25 * 1024 * 1024) throw new Error('Foto muito grande (máximo 25 MB).');
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(file); } catch { throw new Error('Não deu para abrir essa foto. Tente outra, em JPG ou PNG.'); }
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * k); canvas.height = Math.round(bmp.height * k);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', quality));
  // Safari antigo não gera WebP: cai para JPEG
  if (blob && blob.type === 'image/webp') return blob;
  const jpg = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', quality));
  if (!jpg) throw new Error('Não deu para preparar a foto.');
  return jpg;
}

// foto relativa do site (img/...) vista de outra página (o painel fica em /admin/)
export const assetUrl = (u: string, base = document.baseURI) => (/^(https?:|data:)/.test(u) ? u : new URL(u, base).href);
