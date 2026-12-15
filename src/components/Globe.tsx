'use client';
import { useEffect, useRef, useState } from 'react';
import type { Locale } from '@/lib/types';
import { translator } from '@/lib/locale-copy';
import { fold } from '@/lib/journey';
import { Search, Check } from 'lucide-react';
type Country = [string, number, number];
const rad = Math.PI / 180,
  size = 420;
const limit = (a: number) => Math.max(-89, Math.min(89, a));
export default function Globe({
  value,
  lang,
  choose,
}: {
  value: string;
  lang: Locale;
  choose: (code: string) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    [list, setList] = useState<Country[]>([]),
    [query, setQuery] = useState(''),
    [open, setOpen] = useState(false);
  const view = useRef({ lat: 14, lng: 108 }),
    redraw = useRef(() => {}),
    hit = useRef(new Uint8Array(size * size)),
    pointer = useRef({ x: 0, y: 0, lat: 0, lng: 0, id: -1 });
  const t = translator(lang),
    names = new Intl.DisplayNames([lang], { type: 'region' });
  const label = (code: string) => names.of(code) || code;
  useEffect(() => {
    let active = true;
    fetch('/images/journey/countries.json')
      .then((r) => r.json())
      .then((rows) => {
        if (active) setList(rows);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    const el = canvas.current;
    if (!el || !list.length) return;
    const center = list.find((a) => a[0] === value);
    if (center) view.current = { lat: center[1], lng: center[2] };
    const map = new Image();
    map.src = '/images/journey/atlas.png';
    let alive = true,
      raf = 0;
    map.decode().then(() => {
      if (!alive) return;
      const c = document.createElement('canvas');
      c.width = 2048;
      c.height = 1024;
      const flat = c.getContext('2d')!;
      flat.drawImage(map, 0, 0);
      const atlas = flat.getImageData(0, 0, 2048, 1024).data;
      const ctx = el.getContext('2d')!,
        out = ctx.createImageData(size, size),
        data = out.data,
        sel = list.findIndex((x) => x[0] === value) + 1;
      const vectors: number[] = [];
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const a = (x / size) * 2 - 1,
            b = 1 - (y / size) * 2,
            z = 1 - a * a - b * b;
          if (z <= 0) continue;
          vectors.push(y * size + x, a, b, Math.sqrt(z));
        }
      function draw() {
        const lat = rad * view.current.lat,
          sl = Math.sin(lat),
          cl = Math.cos(lat);
        for (let i = 0; i < vectors.length; i += 4) {
          const idx = vectors[i],
            x = vectors[i + 1],
            y = vectors[i + 2],
            z = vectors[i + 3];
          const lng = Math.atan2(x, z * cl - y * sl) / rad + view.current.lng,
            angle = Math.asin(y * cl + z * sl) / rad;
          const u = ((Math.floor(((lng + 180) * 2048) / 360) % 2048) + 2048) % 2048,
            v = Math.min(1023, Math.floor(((90 - angle) * 1024) / 180));
          const id = atlas[(v * 2048 + u) * 4];
          hit.current[idx] = id;
          const l = 0.62 + 0.35 * z + 0.15 * y - 0.16 * x,
            shine = 46 * (1 - z) ** 3;
          const grid = Math.abs(angle % 20) < 0.32 || Math.abs(lng % 20) < 0.32 ? 15 : 0;
          const rgb =
            id === sel
              ? [254, 173, 51]
              : id
                ? atlas[(v * 2048 + ((u + 2) % 2048)) * 4] !== id
                  ? [235, 242, 199]
                  : [137, 194, 122]
                : [58 + grid, 163 + grid, 193 + grid];
          const j = idx * 4;
          for (let k = 0; k < 3; k++) data[j + k] = rgb[k] * l + shine;
          data[j + 3] = 255;
        }
        ctx.putImageData(out, 0, 0);
        if (center) {
          const dl = (center[2] - view.current.lng) * rad,
            phi = center[1] * rad;
          const cos = Math.cos(phi),
            sin = Math.sin(phi);
          if (cl * cos * Math.cos(dl) + sl * sin > 0) {
            const a = 210 * (1 + cos * Math.sin(dl)),
              b = 210 * (1 - cl * sin + sl * cos * Math.cos(dl));
            ctx.fillStyle = '#c74320';
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(a, b, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      }
      redraw.current = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(draw);
      };
      draw();
    });
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [list, value]);
  function select(code: string) {
    choose(code);
    setOpen(false);
    setQuery('');
    const row = list.find((x) => x[0] === code);
    if (row) {
      view.current = { lat: row[1], lng: row[2] };
      redraw.current();
    }
  }
  return (
    <div className="globe-picker">
      <canvas
        ref={canvas}
        width={size}
        height={size}
        tabIndex={0}
        aria-label={t(
          'Kéo địa cầu, chạm vào quốc gia',
          'Drag the globe, tap a country',
          '拖动地球，点选国家',
        )}
        onKeyDown={(e) => {
          if (e.key.startsWith('Arrow')) {
            e.preventDefault();
            view.current.lng += e.key === 'ArrowLeft' ? -14 : e.key === 'ArrowRight' ? 14 : 0;
            view.current.lat = limit(
              view.current.lat + (e.key === 'ArrowUp' ? 10 : e.key === 'ArrowDown' ? -10 : 0),
            );
            redraw.current();
          }
          if (e.key === 'Enter') {
            const row = list[hit.current[210 * size + 210] - 1];
            if (row) select(row[0]);
          }
        }}
        onPointerDown={(e) => {
          pointer.current = { x: e.clientX, y: e.clientY, ...view.current, id: e.pointerId };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const p = pointer.current;
          if (p.id !== e.pointerId) return;
          const ratio = 152 / e.currentTarget.clientWidth;
          view.current = {
            lng: p.lng - (e.clientX - p.x) * ratio,
            lat: limit(p.lat + (e.clientY - p.y) * ratio),
          };
          redraw.current();
        }}
        onPointerCancel={() => (pointer.current.id = -1)}
        onPointerUp={(e) => {
          const p = pointer.current;
          p.id = -1;
          if (Math.hypot(p.x - e.clientX, p.y - e.clientY) > 6) return;
          const r = e.currentTarget.getBoundingClientRect(),
            row =
              list[
                hit.current[
                  Math.floor(((e.clientY - r.y) * size) / r.height) * size +
                    Math.floor(((e.clientX - r.x) * size) / r.width)
                ] - 1
              ];
          if (row) select(row[0]);
        }}
      />
      <div
        className="country-input"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <label className="field">
          <Search size={19} />
          <input
            aria-label={t('Quốc gia hoặc vùng lãnh thổ', 'Country or region', '国家或地区')}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            value={open ? query : label(value)}
            placeholder={label(value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false);
              if (e.key === 'Enter' && open) {
                e.preventDefault();
                e.currentTarget
                  .closest('.country-input')
                  ?.querySelector<HTMLButtonElement>('.country-list button')
                  ?.click();
              }
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
          />
          <b>{value}</b>
        </label>
        {open && (
          <div className="country-list">
            {list
              .filter(([c]) => fold(label(c) + ' ' + c).includes(fold(query)))
              .sort((a, b) => label(a[0]).localeCompare(label(b[0]), lang))
              .map(([c]) => (
                <button type="button" onClick={() => select(c)} key={c}>
                  {label(c)} {value === c && <Check size={16} />}
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
