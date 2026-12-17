'use client';
import CityPaper from './CityPaper';
import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { Locale } from '@/lib/types';
import { brand, translator } from '@/lib/locale-copy';
export default function Film({
  lang,
  end,
  titles,
}: {
  titles: import('@/lib/site-copy').PageText;
  lang: Locale;
  end: () => void;
}) {
  const title = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef<HTMLElement>(null);
  const frameNumber = useRef<HTMLSpanElement>(null);
  const finish = useRef(end);
  const t = translator(lang);
  useEffect(() => {
    finish.current = end;
  }, [end]);
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext('2d', { alpha: false })!;
    const small = matchMedia('(max-width: 820px)').matches;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const net = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const thrifty = !!net?.saveData || /2g/.test(net?.effectiveType || '');
    const folder = '/images/intro/' + (small ? 'mobile' : 'desktop') + '/';
    const last = 239,
      ahead = small ? 10 : 16;
    const cache = new Map<number, HTMLImageElement>();
    const pending = new Map<number, HTMLImageElement>(),
      failures = new Map<number, number>();
    const prior = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    window.scrollTo({ top: 0, behavior: 'instant' });
    let alive = true,
      raf = 0,
      target = 0,
      pos = 0,
      painted = -1,
      previous = 0,
      dir = 1,
      limit = 1,
      exitTimer = 0,
      shown = false;
    function paint(n: number, img: HTMLImageElement) {
      ctx.drawImage(img, 0, 0, el.width, el.height);
      painted = n;
      if (!shown) {
        shown = true;
        el.style.opacity = '1';
        el.dataset.ready = 'true';
      }
      const fade = Math.max(0, 1 - n / 6);
      if (title.current!.style.opacity !== String(fade))
        title.current!.style.opacity = String(fade);
      el.dataset.frame = String(n);
      if (frameNumber.current) frameNumber.current.textContent = String(n + 1).padStart(3, '0');
    }
    function load(n: number, priority = false) {
      if (
        n < 0 ||
        n > last ||
        cache.has(n) ||
        pending.has(n) ||
        (failures.get(n) ?? 0) >= 2 ||
        pending.size >= (small ? 4 : 6)
      )
        return;
      const img = new Image();
      pending.set(n, img);
      img.decoding = 'async';
      img.fetchPriority = priority ? 'high' : 'low';
      img.src = folder + String(n).padStart(3, '0') + '.webp';
      img
        .decode()
        .then(
          () => {
            if (alive && pending.get(n) === img) cache.set(n, img);
          },
          () => {
            if (pending.get(n) === img) failures.set(n, (failures.get(n) ?? 0) + 1);
          },
        )
        .finally(() => {
          if (pending.get(n) !== img) return;
          pending.delete(n);
          if (alive) request();
        });
    }
    function request() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    function draw(now: number) {
      raf = 0;
      const dt = Math.min(48, now - previous);
      previous = now;
      pos = motion.matches
        ? target
        : pos + (target - pos) * (1 - Math.exp(-dt / (Math.abs(target - pos) > 40 ? 48 : 78)));
      if (Math.abs(target - pos) < 0.08) pos = target;
      const n = Math.round(pos);
      for (const k of cache.keys())
        if (Math.abs(k - n) > ahead + 3 && k !== Math.round(target)) cache.delete(k);
      const goal = Math.round(target);
      // Free slots on a large seek, keeping the final frame and nearby decodes.
      for (const [k, img] of pending) {
        if (Math.abs(k - n) <= ahead + 3 || k === goal) continue;
        pending.delete(k);
        img.removeAttribute('src');
      }
      load(n, true);
      load(goal, true);
      const stride = Math.min(6, Math.round(Math.abs(target - pos) / 5));
      if (stride > 1) {
        load(n + stride * dir);
        load(n + 2 * stride * dir);
      }
      for (let i = 1; i <= ahead; i++) {
        load(n + i * dir);
        if (i <= 4) load(n - i * dir);
      }
      let closest = -1;
      for (const k of cache.keys())
        if (closest < 0 || Math.abs(k - n) < Math.abs(closest - n)) closest = k;
      if (
        closest >= 0 &&
        closest !== painted &&
        (painted < 0 || Math.abs(closest - n) < Math.abs(painted - n))
      )
        paint(closest, cache.get(closest)!);
      progress.current!.style.transform = 'scaleX(' + pos / last + ')';
      if (
        target === last &&
        n === last &&
        (painted === last || (failures.get(last) ?? 0) >= 2) &&
        !exitTimer
      )
        exitTimer = window.setTimeout(() => finish.current(), 650);
      if (
        pos !== target ||
        (n === goal && painted !== goal && (failures.get(goal) ?? 0) < 2 && !pending.has(goal))
      )
        request();
    }
    function scroll() {
      const next = Math.min(1, Math.max(0, window.scrollY / limit)) * last;
      if (next !== target) dir = next > target ? 1 : -1;
      target = next;
      if (next < last) {
        clearTimeout(exitTimer);
        exitTimer = 0;
      }
      request();
    }
    function resize() {
      // Do not reallocate the canvas for every movement of the browser toolbar.
      const width = Math.min(
        small ? 800 : 1280,
        Math.round(el.clientWidth * (devicePixelRatio || 1)),
      );
      const height = Math.round((width * 9) / 16);
      if (el.width !== width || el.height !== height) {
        el.width = width;
        el.height = height;
        ctx.fillStyle = '#efe5ce';
        ctx.fillRect(0, 0, width, height);
        painted = -1;
      }
      limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scroll();
    }
    resize();
    // Fill the HTTP cache with a sparse set of frames during idle time so a
    // fast flick lands on decoded keyframes instead of a stale picture.
    const warm = window.setTimeout(() => {
      if (!alive || document.hidden || thrifty) return;
      const step = small ? 7 : 11;
      const queue: number[] = [];
      for (let i = step; i <= last; i += step) queue.push(i);
      let cursor = 0,
        active = 0;
      const pump = () => {
        while (alive && active < 2 && cursor < queue.length) {
          const n = queue[cursor++];
          if (cache.has(n) || pending.has(n)) continue;
          active++;
          fetch(folder + String(n).padStart(3, '0') + '.webp', {
            cache: 'force-cache',
            priority: 'low',
          })
            .then((res) => (res.ok ? res.blob() : null))
            .catch(() => null)
            .finally(() => {
              active--;
              if (alive) pump();
            });
        }
      };
      pump();
    }, 1400);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      alive = false;
      clearTimeout(warm);
      cancelAnimationFrame(raf);
      clearTimeout(exitTimer);
      for (const img of pending.values()) img.removeAttribute('src');
      pending.clear();
      cache.clear();
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', resize);
      history.scrollRestoration = prior;
    };
  }, []);
  return (
    <section
      className="film"
      aria-label={t('Sài Gòn qua từng khung hình', 'Saigon in motion', '西贡印象')}
    >
      <div className="scroll-scene">
        <canvas ref={canvas} />
        <CityPaper />
        <header className="film-controls">
          <span aria-hidden="true">
            <span ref={frameNumber}>001</span> / 240
          </span>
          <button onClick={end} type="button">
            {t('Bỏ qua mở đầu', 'Skip intro', '跳过片头')}
            <ArrowRight size={16} />
          </button>
        </header>
        <div className="scroll-title" ref={title}>
          <h1>{brand(lang)}</h1>
          <span>{titles.intro}</span>
        </div>
        <button
          className="scroll-cue"
          onClick={() =>
            window.scrollBy({
              top: Math.max(480, innerHeight * 0.84),
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                ? 'instant'
                : 'smooth',
            })
          }
        >
          {titles.cue}
          <ArrowDown size={17} />
        </button>
        <i ref={progress} />
      </div>
    </section>
  );
}
