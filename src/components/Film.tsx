'use client';
import CityPaper from './CityPaper';
import { useEffect, useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import type { Locale } from '@/lib/types';
import { brand, translator } from '@/lib/locale-copy';
export default function Film({ lang, end }: { lang: Locale; end: () => void }) {
  const title = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef<HTMLElement>(null);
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
    const folder = '/images/intro/' + (small ? 'mobile' : 'desktop') + '/';
    const last = 239,
      ahead = small ? 12 : 18;
    const cache = new Map<number, HTMLImageElement>();
    const pending = new Set<number>(),
      failed = new Set<number>();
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
      exitTimer = 0;
    function paint(n: number, img: HTMLImageElement) {
      ctx.drawImage(img, 0, 0, el.width, el.height);
      el.style.opacity = '1';
      title.current!.style.opacity = String(Math.max(0, 1 - n / 6));
      painted = n;
      el.dataset.frame = String(n);
    }
    function load(n: number) {
      if (
        n < 0 ||
        n > last ||
        cache.has(n) ||
        pending.has(n) ||
        failed.has(n) ||
        pending.size >= 6
      )
        return;
      pending.add(n);
      const img = new Image();
      img.src = folder + String(n).padStart(3, '0') + '.webp';
      img
        .decode()
        .then(
          () => {
            if (alive) cache.set(n, img);
          },
          () => failed.add(n),
        )
        .finally(() => {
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
        : pos + (target - pos) * (1 - Math.exp(-dt / 78));
      if (Math.abs(target - pos) < 0.08) pos = target;
      const n = Math.round(pos);
      for (const k of cache.keys())
        if (Math.abs(k - n) > ahead + 3 && k !== Math.round(target))
          cache.delete(k);
      load(n);
      load(Math.round(target));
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
        painted === last &&
        !exitTimer
      )
        exitTimer = window.setTimeout(() => finish.current(), 650);
      if (pos !== target) request();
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
      const ratio = Math.min(
        devicePixelRatio || 1,
        2,
        1920 / Math.max(el.clientWidth, el.clientHeight),
      );
      el.width = Math.round(el.clientWidth * ratio);
      el.height = Math.round(el.clientHeight * ratio);
      ctx.fillStyle = '#efe5ce';
      ctx.fillRect(0, 0, el.width, el.height);
      painted = -1;
      limit = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      scroll();
    }
    resize();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(exitTimer);
      cache.clear();
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', resize);
      history.scrollRestoration = prior;
    };
  }, []);
  return (
    <section
      className="film"
      aria-label={t(
        'Sài Gòn qua từng khung hình',
        'Saigon in motion',
        '西贡印象',
      )}
    >
      <div className="scroll-scene">
        <canvas ref={canvas} />
        <CityPaper />
        <div className="scroll-title" ref={title}>
          <h1>{brand(lang)}</h1>
          <span>
            {t('Thành phố Hồ Chí Minh', 'Ho Chi Minh City', '胡志明市')}
          </span>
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
          {t('Cuộn để khám phá', 'Scroll to explore', '滚动探索')}
          <ArrowDown size={17} />
        </button>
        <i ref={progress} />
      </div>
    </section>
  );
}
