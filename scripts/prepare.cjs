const fs = require('fs'),
  sharp = require('sharp'),
  { createCanvas } = require('../asset/build-tools/node_modules/@napi-rs/canvas');
const countries = require('../asset/build-tools/node_modules/world-countries');
const atlas = require('../asset/build-tools/node_modules/world-atlas/countries-50m.json');
const geo = require('../asset/build-tools/node_modules/topojson-client').feature(
  atlas,
  atlas.objects.countries,
);
const dest = 'public/images/journey';
for (const code of ['VN', 'GB', 'CN'])
  fs.copyFileSync(
    'asset/build-tools/node_modules/country-flag-icons/3x2/' + code + '.svg',
    dest + '/' + code + '.svg',
  );
for (let i = 2; i <= 4; i++)
  sharp('asset/character-originals/image(' + i + ').png')
    .webp({ quality: 96 })
    .toFile(dest + '/character' + i + '.webp');
let rows = countries.map((c) => [c.cca2, ...c.latlng]);
fs.writeFileSync(dest + '/countries.json', JSON.stringify(rows));
const ctx = createCanvas(2048, 1024).getContext('2d');
for (const country of geo.features) {
  const id = 1 + countries.findIndex((c) => c.ccn3 === country.id && country.id);
  const g = country.geometry;
  if (!g) continue;
  ctx.fillStyle = 'rgb(' + (id || 254) + ',0,0)';
  for (const rings of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
    ctx.beginPath();
    for (const ring of rings) {
      for (const [x, y] of ring) ctx.lineTo(((x + 180) * 2048) / 360, ((90 - y) * 1024) / 180);
      ctx.closePath();
    }
    ctx.fill('evenodd');
  }
}
const rgba = ctx.getImageData(0, 0, 2048, 1024).data;
const colors = Buffer.alloc(2048 * 1024);
for (let i = 0; i < colors.length; i++) colors[i] = rgba[4 * i + 3] > 120 ? rgba[4 * i] : 0;
sharp(colors, { raw: { width: 2048, height: 1024, channels: 1 } })
  .png()
  .toFile(dest + '/atlas.png');
const reviewed = require('../src/data/place-verification.json');
for (const v of Object.values(reviewed))
  if (v.photo) {
    const file = 'public/images/' + v.photo.image.split('/').at(-1);
    if (
      require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex') !==
      v.photo.sha256
    )
      throw Error(file);
  }
console.log('Checked all reviewed photos');
