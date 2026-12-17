'use client';
import { memo, useEffect, useRef, useState } from 'react';
import type { Profile } from '@/lib/journey';
import MascotArt, { Garment, type Pose } from './MascotArt';
import type { Studio } from './may-mesh';
import styles from './May3D.module.css';

interface Props {
  profile: Profile;
  pose: Pose;
  angle?: number;
  studio?: boolean;
  onReady?: (ok: boolean) => void;
}
function May3D({ profile, pose, angle = 0, studio = false, onReady }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fabric = useRef<HTMLSpanElement>(null);
  const painter = useRef<Studio | null>(null);
  const redraw = useRef<() => void>(() => {});
  const latest = useRef({ profile, pose, angle });
  const [ready, setReady] = useState(false);
  const [texture, setTexture] = useState(false);
  useEffect(() => {
    latest.current = { profile, pose, angle };
    redraw.current();
  }, [profile, pose, angle]);

  useEffect(() => {
    const el = canvas.current!;
    let disposed = false,
      frame = 0,
      shown = studio || !document.querySelector('dialog[open]');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const lose = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      redraw.current = () => {};
      if (!disposed) {
        setReady(false);
        setTexture(false);
        onReady?.(false);
      }
    };
    el.addEventListener('webglcontextlost', lose);
    void Promise.all([import('./may-mesh'), import('./may-rig')])
      .then(([{ createStudio }, { drawMay }]) => {
        if (disposed) return;
        const renderer = createStudio(el);
        if (!renderer) return;
        painter.current = renderer;
        const width = studio ? 480 : 288;
        el.width = width;
        el.height = Math.round((width * 310) / 240);
        let last = 0;
        function render(now: number) {
          frame = 0;
          if (disposed || !shown || document.hidden || !renderer || !painter.current) return;
          const { profile: r, pose: action, angle: yaw } = latest.current;
          const animated = !reduce.matches && r.motion !== 'still' && r.motion !== 'hidden';
          if (animated) frame = requestAnimationFrame(render);
          // A small guide at the edge needs fewer frames than the large fitting mirror.
          if (last && now - last < (studio ? 32 : 47)) return;
          last = now;
          drawMay(
            renderer,
            r,
            action,
            now * 0.001 * (r.motion === 'soft' ? 0.55 : 1),
            (yaw * Math.PI) / 180,
            animated,
          );
        }
        redraw.current = () => {
          cancelAnimationFrame(frame);
          last = 0;
          frame = requestAnimationFrame(render);
        };
        redraw.current();
        setReady(true);
      })
      .catch(lose);
    const visibility = () => {
      shown = !document.hidden && (studio || !document.querySelector('dialog[open]'));
      redraw.current();
    };
    const observer = new MutationObserver((changes) => {
      if (
        changes.some(
          (change) =>
            change.type === 'attributes' ||
            Array.from(change.removedNodes).some(
              (n) =>
                n instanceof HTMLDialogElement ||
                (n instanceof HTMLElement && n.querySelector('dialog')),
            ),
        )
      )
        visibility();
    });
    if (!studio)
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['open'],
      });
    document.addEventListener('visibilitychange', visibility);
    reduce.addEventListener('change', visibility);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduce.removeEventListener('change', visibility);
      document.removeEventListener('visibilitychange', visibility);
      el.removeEventListener('webglcontextlost', lose);
      painter.current?.dispose();
      painter.current = null;
      redraw.current = () => {};
    };
  }, [studio, onReady]);

  useEffect(() => {
    if (!ready || !fabric.current) return;
    const svg = fabric.current.querySelector('svg');
    if (!svg) return;
    const img = new Image();
    const src = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([src], { type: 'image/svg+xml' }));
    img.onload = () => {
      if (!painter.current) return;
      try {
        painter.current.dress(img);
        setTexture(true);
        onReady?.(true);
        redraw.current();
      } catch {
        setTexture(false);
        onReady?.(false);
      }
    };
    img.onerror = () => {
      setTexture(false);
      onReady?.(false);
    };
    img.src = url;
    return () => {
      img.onload = img.onerror = null;
      URL.revokeObjectURL(url);
    };
  }, [ready, profile.coat, profile.outfit, onReady]);
  const display = ready && texture;
  return (
    <span
      className={styles.rig}
      data-pose={pose}
      data-renderer={display ? '3d' : 'svg'}
      aria-hidden
    >
      {!display && (
        <span className={styles.art}>
          <MascotArt profile={profile} pose={pose} />
        </span>
      )}
      <canvas ref={canvas} className={styles.canvas} />
      <span ref={fabric} hidden>
        <Garment profile={profile} />
      </span>
    </span>
  );
}
export default memo(May3D);
