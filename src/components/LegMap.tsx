'use client';
import { useEffect, useRef, useState, useMemo } from 'react';
import type { Point } from '@/lib/journey';
import type { SpotlightLeg } from '@/lib/journey-editorial';
import { fit, screen } from '@/lib/viewport';
import { PlaceImage } from './MapCard';

const size = { width: 320, height: 172 };
export default function LegMap({
  leg,
  path,
  focus,
}: {
  leg: SpotlightLeg;
  path?: Point[];
  focus: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const node = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [failed, fail] = useState<Point[]>();
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        watcher.disconnect();
      }
    });
    watcher.observe(node.current!);
    return () => watcher.disconnect();
  }, []);
  const label = leg.from.name + ' → ' + leg.to.name;
  const canDraw = visible && path && path.length > 1 && failed !== path;
  // Match the margins in fit() to a postcard with room for two numbered pins.
  const view = useMemo(
    () =>
      canDraw ? fit(path, { width: size.width + 150 - 64, height: size.height + 170 - 62 }) : null,
    [canDraw, path],
  );
  useEffect(() => {
    if (!view || !canvas.current) return;
    const screen = canvas.current;
    const control = new AbortController();
    import('./draw-tiles')
      .then(({ drawTiles }) => drawTiles(screen, view, size, control.signal))
      .catch(() => {
        if (!control.signal.aborted) fail(path);
      });
    return () => control.abort();
  }, [view, path]);
  const line = canDraw && view ? path.map((p) => screen(p, view, size)) : [];
  const trace = line.map(({ x, y }) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');
  return (
    <div ref={node} className="leg-preview">
      {view && path ? (
        <>
          <button type="button" className="leg-map" onClick={focus} aria-label={label}>
            <canvas ref={canvas} width="640" height="344" aria-hidden="true" />
            <svg viewBox="0 0 320 172" aria-hidden="true">
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                <polyline points={trace} stroke="white" strokeWidth="7" />
                <polyline
                  points={trace}
                  stroke={leg.mode !== 'ride' ? '#145542' : '#175999'}
                  strokeWidth="4"
                  strokeDasharray={leg.mode !== 'ride' ? undefined : '8 5'}
                />
              </g>
              {[line[0], line.at(-1)!].map(({ x, y }, i) => (
                <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
                  <circle r="14" fill="#bb3428" stroke="#fffdf6" strokeWidth="2.5" />
                  <text y="5" fill="#fff" fontSize="15" fontWeight="800" textAnchor="middle">
                    {leg.fromIndex + i}
                  </text>
                </g>
              ))}
            </svg>
          </button>
          <small>
            <a href="https://openfreemap.org" target="_blank" rel="noreferrer">
              OpenFreeMap
            </a>{' '}
            ·{' '}
            <a href="https://openmaptiles.org" target="_blank" rel="noreferrer">
              OpenMapTiles
            </a>{' '}
            ·{' '}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
              © OSM
            </a>
          </small>
        </>
      ) : (
        <button type="button" className="leg-photos" onClick={focus} aria-label={label}>
          {[leg.from, leg.to].map((p, i) => (
            <span key={p.id}>
              <PlaceImage place={p} />
              <b>{leg.fromIndex + i}</b>
            </span>
          ))}
        </button>
      )}
    </div>
  );
}
