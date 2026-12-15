import { writeFileSync } from 'node:fs';

const ENDPOINT = 'https://tngo.vn/Station/GetStations';

function decodeEntities(str) {
  return str
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function splitTitle(rawTitle) {
  const match = rawTitle.match(/^(\d+)\s*-\s*(.+)$/);
  if (!match) return { code: '', name: rawTitle };
  return { code: match[1].trim(), name: match[2].trim() };
}

const res = await fetch(ENDPOINT, {
  headers: { 'user-agent': 'Mozilla/5.0 (ThamVan Sync)' },
  signal: AbortSignal.timeout(15000),
});
if (!res.ok) throw new Error(`Failed to fetch TNGo stations: HTTP ${res.status}`);
const html = await res.text();

const sections = [...html.matchAll(/<div class="accordion-item">([\s\S]*?)<\/tbody>/gi)];
const stations = [];
const seen = new Set();

for (const sec of sections) {
  const block = sec[1];
  const cityMatch = block.match(/<strong>([\s\S]*?)<\/strong>/i);
  const city = cityMatch ? decodeEntities(cityMatch[1].replace(/<[^>]+>/g, '')) : 'Khác';
  const rows = [...block.matchAll(/<tr>([\s\S]*?)<\/tr>/gi)];
  for (const row of rows) {
    const r = row[1];
    const titleM = r.match(/<div><b>([\s\S]*?)<\/b><\/div>\s*<div>([\s\S]*?)<\/div>/i);
    const latM = r.match(/data-lat="([^"]+)"/i);
    const lngM = r.match(/data-lng="([^"]+)"/i);
    const idM = r.match(/data-id="([^"]+)"/i);
    if (!titleM || !latM || !lngM || !idM) continue;

    const stationId = idM[1].trim();
    const id = `TNGO-${stationId}`;
    if (seen.has(id)) continue;

    const lat = Number(latM[1]);
    const lng = Number(lngM[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat === 0 || lng === 0) continue;

    const rawTitle = decodeEntities(titleM[1]);
    const address = decodeEntities(titleM[2]);
    const { code, name } = splitTitle(rawTitle);

    seen.add(id);
    stations.push({
      id,
      stationId,
      code,
      name,
      title: rawTitle,
      address: address || city,
      city,
      lat,
      lng,
      sourceUrl: 'https://tngo.vn/station',
    });
  }
}

writeFileSync('src/data/tngo-stations.json', JSON.stringify(stations, null, 2) + '\n', 'utf8');
console.log(`Synced ${stations.length} TNGo stations to src/data/tngo-stations.json`);
