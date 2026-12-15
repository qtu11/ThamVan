'use client';
import { useEffect, useRef } from 'react';
import styles from './CityPaper.module.css';

export default function CityPaper() {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = layer.current!,
      area = root.parentElement!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      frame = 0,
      previous = 0,
      timeout = 0;
    function follow(now: number) {
      const factor = 1 - Math.exp(-Math.min(48, now - previous) / 85);
      previous = now;
      x += (tx - x) * factor;
      y += (ty - y) * factor;
      root.style.setProperty('--mx', x.toFixed(1) + 'px');
      root.style.setProperty('--my', y.toFixed(1) + 'px');
      frame =
        Math.abs(tx - x) + Math.abs(ty - y) > 0.35
          ? requestAnimationFrame(follow)
          : 0;
    }
    function hide() {
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      frame = 0;
      delete root.dataset.active;
    }
    function move(e: PointerEvent) {
      if (motion.matches || !e.isPrimary) return;
      const rect = root.getBoundingClientRect();
      tx = e.clientX - rect.left;
      ty = e.clientY - rect.top;
      if (!root.dataset.active) {
        x = tx;
        y = ty;
        root.dataset.active = 'true';
      }
      if (!frame) frame = requestAnimationFrame(follow);
      clearTimeout(timeout);
      timeout = window.setTimeout(hide, e.pointerType === 'touch' ? 950 : 3500);
    }
    function leave(e: PointerEvent) {
      if (e.pointerType !== 'touch') hide();
    }
    area.addEventListener('pointermove', move, { passive: true });
    area.addEventListener('pointerdown', move, { passive: true });
    area.addEventListener('pointerleave', leave);
    window.addEventListener('blur', hide);
    motion.addEventListener('change', hide);
    return () => {
      hide();
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerdown', move);
      area.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', hide);
      motion.removeEventListener('change', hide);
    };
  }, []);
  return (
    <div
      className={styles.paper}
      aria-hidden="true"
      ref={layer}
      data-city-paper=""
    />
  );
}
