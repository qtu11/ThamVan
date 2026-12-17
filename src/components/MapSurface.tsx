'use client';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import type { Map as VectorMap } from 'maplibre-gl';
import { cityMap } from '@/lib/map-style';
import { type View, type Size, type Pixel, localTiles, shift, clamp, screen } from '@/lib/viewport';
import s from './PlacesMap.module.css';

type Props = {
  engine: RefObject<VectorMap | null>;
  view: View;
  size: Size;
  change: (v: View) => void;
  interact: () => void;
  offline: (status: boolean) => void;
};
export default function MapSurface(props: Props) {
  const { engine, view, size, change } = props;
  const node = useRef<HTMLDivElement>(null);
  const [relay, setRelay] = useState(false);
  const [raster, fallback] = useState(false);
  const current = useEffectEvent(() => view);
  const manual = useEffectEvent(() => props.interact());
  useEffect(() => {
    if (raster) return;
    let disposed = false,
      usable = false,
      timer: ReturnType<typeof setTimeout>,
      trial: ReturnType<typeof setTimeout> | undefined;
    const fail = () => {
      if (disposed || usable) return;
      const map = engine.current;
      const center = map?.getCenter();
      if (
        !relay &&
        !process.env.NEXT_PUBLIC_MAP_STYLE_URL &&
        map &&
        map.getZoom() >= 9 &&
        center &&
        center.lat > 9.5 &&
        center.lat < 12 &&
        center.lng > 105.5 &&
        center.lng < 108
      )
        setRelay(true);
      else fallback(true);
    };
    import('maplibre-gl')
      .then((m) => {
        if (disposed || !node.current) return;
        m.setWorkerUrl('/images/journey/map-worker.js');
        m.setWorkerCount(2);
        const first = current();
        const map = new m.Map({
          container: node.current,
          style: process.env.NEXT_PUBLIC_MAP_STYLE_URL || cityMap(location.origin, relay),
          center: [first.lng, first.lat],
          zoom: first.zoom - 1,
          minZoom: 2,
          maxZoom: 18,
          pitch: 0,
          maxPitch: 0,
          dragRotate: false,
          touchPitch: false,
          attributionControl: process.env.NEXT_PUBLIC_MAP_STYLE_URL ? { compact: true } : false,
          renderWorldCopies: true,
          keyboard: false,
          fadeDuration: 150,
        });
        engine.current = map;
        map.touchZoomRotate.disableRotation();
        map.on('move', () => {
          if (disposed) return;
          const { lat, lng } = map.getCenter();
          change({ lat, lng, zoom: map.getZoom() + 1 });
        });
        map.on('movestart', (e) => {
          if (e.originalEvent) manual();
        });
        map.on('webglcontextlost', () => {
          if (!disposed) fallback(true);
        });
        // A missing label font or one failed tile must not discard a working map.
        map.on('sourcedata', (e) => {
          if (e.tile?.state === 'loaded') {
            usable = true;
            if (node.current) node.current.dataset.loaded = 'true';
            clearTimeout(timer);
            clearTimeout(trial);
          }
        });
        map.on('error', (e) => {
          if (usable || disposed || trial) return;
          if (!('sourceId' in e) && !e.error.message.includes('fetch')) return;
          trial = setTimeout(fail, relay ? 5500 : 1600);
        });
        // A slow external tile host must not leave a blank planner while the
        // built-in city tile cache is reachable.
        const local =
          !relay &&
          !process.env.NEXT_PUBLIC_MAP_STYLE_URL &&
          first.zoom >= 10 &&
          first.lat > 9.5 &&
          first.lat < 12 &&
          first.lng > 105.5 &&
          first.lng < 108;
        timer = setTimeout(fail, local ? 2600 : 10500);
      })
      .catch(fail);
    return () => {
      disposed = true;
      clearTimeout(timer);
      clearTimeout(trial);
      const map = engine.current;
      if (map) delete map.getContainer().dataset.loaded;
      engine.current = null;
      map?.remove();
    };
  }, [engine, raster, change, relay]);
  useEffect(() => {
    engine.current?.resize();
  }, [size, engine]);
  if (raster) return <StreetTiles {...props} />;
  return <div ref={node} className={s.canvas} data-basemap="vector" data-relay={relay} />;
}

// A browser-rendered street map also works on devices without WebGL.
// Only visible tiles are requested. The browser manages caching and attribution stays on-screen.
function StreetTiles({ view, size, change, interact, offline }: Props) {
  const pointers = useRef(new Map<number, Pixel>());
  const node = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const [moving, setMoving] = useState(false);
  const [settled, setSettled] = useState(view);
  useEffect(() => {
    if (!moving) setSettled(view);
  }, [moving, view]);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  function status() {
    if (!alive.current || !node.current) return;
    const pics = Array.from(node.current.querySelectorAll('img'));
    if (pics.some((img) => img.naturalWidth > 0)) offline(false);
    else if (pics.length && pics.every((img) => img.complete)) offline(true);
  }
  const onPointerEnd = (id: number) => {
    pointers.current.delete(id);
    if (!pointers.current.size) setMoving(false);
  };
  const render = localTiles(moving ? settled : view, size);
  const delta = moving ? shiftOffset(view, settled, size) : { x: 0, y: 0, scale: 1 };
  return (
    <div
      ref={node}
      className={s.street}
      data-basemap="street"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        e.currentTarget.setPointerCapture(e.pointerId);
        setMoving(true);
        interact();
      }}
      onPointerMove={(e) => {
        const prev = pointers.current.get(e.pointerId);
        if (!prev) return;
        const next = { x: e.clientX, y: e.clientY };
        pointers.current.set(e.pointerId, next);
        const second = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1];
        if (!second) {
          change(shift(view, prev.x - next.x, prev.y - next.y));
          return;
        }
        const from = Math.hypot(second.x - prev.x, second.y - prev.y);
        const to = Math.hypot(second.x - next.x, second.y - next.y);
        if (from < 1 || to < 1) return;
        const zoom = clamp(view.zoom + Math.log2(to / from), 3, 19),
          scale = 2 ** (zoom - view.zoom);
        const rect = e.currentTarget.getBoundingClientRect();
        const anchorX = (second.x + prev.x - size.width) / 2 - rect.left,
          anchorY = (second.y + prev.y - size.height) / 2 - rect.top;
        change(
          shift(
            { ...view, zoom },
            anchorX * (scale - 1) + (prev.x - next.x) / 2,
            anchorY * (scale - 1) + (prev.y - next.y) / 2,
          ),
        );
      }}
      onDoubleClick={() => {
        interact();
        change({ ...view, zoom: clamp(view.zoom + 1, 3, 19) });
      }}
      onPointerUp={(e) => onPointerEnd(e.pointerId)}
      onPointerCancel={(e) => onPointerEnd(e.pointerId)}
      onLostPointerCapture={(e) => onPointerEnd(e.pointerId)}
    >
      <div
        className={s.tiles}
        style={{
          transform: 'translate(' + delta.x + 'px,' + delta.y + 'px) scale(' + delta.scale + ')',
        }}
      >
        {render.map((tile) => (
          <img
            key={tile.id}
            alt=""
            draggable="false"
            style={{ left: tile.x, top: tile.y, width: tile.tile + 0.4, height: tile.tile + 0.4 }}
            src={'https://tile.openstreetmap.org/' + tile.id + '.png'}
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={(e) => {
              e.currentTarget.style.visibility = 'visible';
              status();
            }}
            onError={(e) => {
              e.currentTarget.style.visibility = 'hidden';
              status();
            }}
          />
        ))}
      </div>
    </div>
  );
}
function shiftOffset(view: View, previous: View, size: Size) {
  const scale = 2 ** (view.zoom - previous.zoom);
  const offset = screen(previous, view, size);
  return { x: offset.x - size.width / 2, y: offset.y - size.height / 2, scale };
}
