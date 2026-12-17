import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import { localTiles, type Size, type View } from '@/lib/viewport';

// Draw a flat inset with the same cached vector tiles as the large map.
// No extra WebGL context, global map instance or directions request per inset.
export async function drawTiles(
  canvas: HTMLCanvasElement,
  view: View,
  size: Size,
  signal: AbortSignal,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx || view.zoom < 9) throw Error('Map preview unavailable');
  const tiles = localTiles(view, size, 14);
  const data = await Promise.all(
    tiles.map(async ({ id }) => {
      const result = await fetch('/api/tiles/' + id, { signal });
      if (!result.ok || result.status === 204) throw Error('Tile unavailable');
      return new VectorTile(new PbfReader(await result.arrayBuffer()));
    }),
  );
  if (signal.aborted) return;
  ctx.setTransform(canvas.width / size.width, 0, 0, canvas.height / size.height, 0, 0);
  ctx.fillStyle = '#f2e4c7';
  ctx.fillRect(0, 0, size.width, size.height);
  tiles.forEach(({ x, y, tile }, index) => {
    const layers = data[index].layers;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, tile + 0.3, tile + 0.3);
    ctx.clip();
    ctx.translate(x, y);
    ctx.lineJoin = ctx.lineCap = 'round';
    for (const name of ['landcover', 'park', 'water', 'waterway', 'transportation']) {
      const layer = layers[name];
      if (!layer) continue;
      for (let i = 0; i < layer.length; i++) {
        const item = layer.feature(i);
        const road = name === 'transportation',
          water = name.startsWith('water');
        const code = String(item.properties.class);
        if (
          road &&
          (item.type !== 2 || ['service', 'path', 'track', 'transit', 'rail'].includes(code))
        )
          continue;
        const factor = tile / item.extent;
        const [w, n, e, s] = item.bbox();
        if (
          x + w * factor > size.width ||
          x + e * factor < 0 ||
          y + n * factor > size.height ||
          y + s * factor < 0
        )
          continue;
        ctx.beginPath();
        for (const ring of item.loadGeometry()) {
          ring.forEach((pt, j) => {
            if (j === 0) ctx.moveTo(pt.x * factor, pt.y * factor);
            else ctx.lineTo(pt.x * factor, pt.y * factor);
          });
        }
        if (item.type === 3) {
          ctx.fillStyle = water ? '#98c7d7' : '#c9d8a4';
          ctx.fill('evenodd');
        } else if (item.type === 2) {
          const major = ['primary', 'secondary', 'trunk', 'motorway'].includes(code);
          ctx.strokeStyle = water ? '#98c7d7' : major ? '#f1c36e' : '#fffdf4';
          ctx.lineWidth = water || major ? 3 : 1.6;
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  });
}
