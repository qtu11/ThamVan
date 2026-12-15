export async function imageData(source: HTMLVideoElement | File) {
  const canvas = document.createElement('canvas');
  const img = source instanceof File ? await createImageBitmap(source) : source;
  const w = img instanceof HTMLVideoElement ? img.videoWidth : img.width,
    h = img instanceof HTMLVideoElement ? img.videoHeight : img.height;
  if (!w || !h) throw Error('frame');
  const scale = Math.min(1, 1024 / Math.max(w, h));
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  if (img instanceof ImageBitmap) img.close();
  return canvas;
}
export async function qr(canvas: HTMLCanvasElement) {
  const { width: w, height: h } = canvas;
  const data = canvas.getContext('2d')!.getImageData(0, 0, w, h);
  const decode = (await import('jsqr')).default;
  return decode(data.data, w, h)?.data;
}
