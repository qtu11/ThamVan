import type { StyleSpecification } from 'maplibre-gl';
export function cityMap(origin: string, relay = false): StyleSpecification {
  return {
    version: 8,
    glyphs: origin + '/images/journey/fonts/{fontstack}/{range}.pbf',
    sources: {
      city: {
        type: 'vector',
        ...(relay
          ? { tiles: [origin + '/api/tiles/{z}/{x}/{y}'] }
          : { url: 'https://tiles.openfreemap.org/planet/latest' }),
        minzoom: relay ? 9 : 0,
        maxzoom: 14,
        attribution:
          '<a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://www.openstreetmap.org/fixthemap">Fix the map</a>',
      },
    },
    layers: [
      { id: 'paper', type: 'background', paint: { 'background-color': '#efe5cf' } },
      {
        id: 'park',
        type: 'fill',
        source: 'city',
        'source-layer': 'park',
        paint: { 'fill-color': '#c8dba3' },
      },
      {
        id: 'greenery',
        type: 'fill',
        source: 'city',
        'source-layer': 'landcover',
        paint: { 'fill-color': '#deebbf' },
      },
      {
        id: 'water',
        type: 'fill',
        source: 'city',
        'source-layer': 'water',
        paint: { 'fill-color': '#9dccd7' },
      },
      {
        id: 'canals',
        type: 'line',
        source: 'city',
        'source-layer': 'waterway',
        paint: { 'line-color': '#9dccd7', 'line-width': 2.8 },
      },
      {
        id: 'block',
        type: 'fill',
        minzoom: 14,
        source: 'city',
        'source-layer': 'building',
        paint: { 'fill-color': '#e7d9bb', 'fill-outline-color': '#e4d1ae' },
      },
      {
        id: 'road-borders',
        type: 'line',
        source: 'city',
        'source-layer': 'transportation',
        filter: ['!in', 'class', 'path', 'rail', 'transit', 'service', 'track'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#e1ceae',
          'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1, 13, 3.5, 16, 9, 18, 20],
        },
      },
      {
        id: 'roads',
        filter: ['!in', 'class', 'path', 'rail', 'transit', 'service', 'track'],
        type: 'line',
        source: 'city',
        'source-layer': 'transportation',
        paint: {
          'line-color': '#ffffff',
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.7, 13, 2.3, 16, 7, 18, 17],
        },
      },
      {
        id: 'lanes',
        type: 'line',
        source: 'city',
        'source-layer': 'transportation',
        minzoom: 14,
        filter: ['in', 'class', 'path', 'service', 'track'],
        paint: {
          'line-color': '#fff',
          'line-width': ['interpolate', ['linear'], ['zoom'], 14, 1, 18, 6],
        },
      },
      {
        id: 'major',
        type: 'line',
        source: 'city',
        'source-layer': 'transportation',
        filter: ['in', 'class', 'primary', 'secondary', 'motorway', 'trunk'],
        paint: {
          'line-color': '#f9d78b',
          'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1, 13, 3.3, 16, 9, 18, 18],
        },
      },
      {
        id: 'water-names',
        type: 'symbol',
        source: 'city',
        'source-layer': 'water_name',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 12,
          'symbol-placement': 'line',
        },
        paint: { 'text-color': '#247498', 'text-halo-color': '#e6f7ff', 'text-halo-width': 1 },
      },
      {
        id: 'streets',
        type: 'symbol',
        source: 'city',
        'source-layer': 'transportation_name',
        minzoom: 13,
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Regular'],
          'symbol-placement': 'line',
          'text-size': 12,
        },
        paint: { 'text-color': '#725d4c', 'text-halo-color': '#fffdfa', 'text-halo-width': 1.7 },
      },
      {
        id: 'neighborhoods',
        type: 'symbol',
        source: 'city',
        'source-layer': 'place',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 13,
          'text-letter-spacing': 0.04,
          'text-padding': 24,
        },
        paint: { 'text-color': '#4f697d', 'text-halo-color': '#fff', 'text-halo-width': 2 },
      },
    ],
  };
}
