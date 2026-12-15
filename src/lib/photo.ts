export async function imageData(source: HTMLVideoElement | File) {
  const canvas = document.createElement('canvas');
  const img = source instanceof File ? await createImageBitmap(source) : source;
  const w = img instanceof HTMLVideoElement ? img.videoWidth : img.width,
    h = img instanceof HTMLVideoElement ? img.videoHeight : img.height;
  if (!w || !h) throw Error('frame');
  // Send only the visible camera crop, including when the phone rotates.
  let width = w,
    height = h;
  if (
    img instanceof HTMLVideoElement &&
    img.clientWidth &&
    img.clientHeight &&
    getComputedStyle(img).objectFit === 'cover'
  ) {
    const aspect = img.clientWidth / img.clientHeight;
    width = Math.min(w, h * aspect);
    height = Math.min(h, w / aspect);
  }
  const scale = Math.min(1, 1024 / Math.max(width, height));
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(
    img,
    (w - width) / 2,
    (h - height) / 2,
    width,
    height,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  if (img instanceof ImageBitmap) img.close();
  return canvas;
}
export async function qr(canvas: HTMLCanvasElement) {
  const { width: w, height: h } = canvas;
  const data = canvas.getContext('2d')!.getImageData(0, 0, w, h);
  const decode = (await import('jsqr')).default;
  return decode(data.data, w, h)?.data;
}
