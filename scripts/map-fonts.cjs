const fs = require('fs');
const folder = 'public/images/journey/fonts/Noto Sans Regular';
fs.mkdirSync(folder, { recursive: true });
fs.copyFileSync(
  'node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs',
  'public/images/journey/map-worker.js',
);
async function fetchRange(n) {
  const name = n + '-' + (n + 255) + '.pbf';
  const res = await fetch('https://tiles.openfreemap.org/fonts/Noto%20Sans%20Regular/' + name, {
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw Error(String(res.status));
  fs.writeFileSync(folder + '/' + name, Buffer.from(await res.arrayBuffer()));
}
Promise.all([0, 256, 512, 768, 7680, 8192].map(fetchRange)).catch(console.error);
