'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Footprints,
  MessageCircle,
  Shirt,
  Pause,
  Play,
  ArrowLeftRight,
  X,
  Heart,
} from 'lucide-react';
import type { Profile } from '@/lib/journey';
import { translator } from '@/lib/locale-copy';
import { clamp, constrain, landing, inFlight, type Position } from '@/lib/flight';
import MascotArt, { type Pose } from './MascotArt';
import s from './Flight.module.css';

import type { MascotQuestion } from './session';

type Tools = { dress: () => void; ask: () => void; update: (change: Partial<Profile>) => void };
type Menu = { left: number; top?: number; bottom?: number; width?: number };
const play: Pose[] = [
  'jump',
  'love',
  'wave',
  'happy',
  'star',
  'coffee',
  'lotus',
  'guitar',
  'camera',
  'flag',
];
const idle: Pose[] = [
  'wave',
  'walk',
  'happy',
  'jump',
  'think',
  'fly',
  'love',
  'star',
  'camera',
  'map',
  'book',
  'flag',
  'point',
  'travel',
  'coffee',
  'banhmi',
  'pho',
  'lotus',
  'coconut',
  'lantern',
  'guitar',
  'laptop',
  'kite',
];
const noOp = () => {};
function pickRandomPose(list: readonly Pose[], avoid?: Pose | null): Pose {
  const pool = avoid ? list.filter((p) => p !== avoid) : list;
  const source = pool.length ? pool : list;
  return source[Math.floor(Math.random() * source.length)];
}
export default function Flight({
  user: r,
  page,
  question,
  tools,
}: {
  user: Profile;
  page: string;
  question?: MascotQuestion | null;
  tools?: Tools;
}) {
  const t = translator(r.lang);
  const root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    speech = useRef<HTMLDivElement>(null),
    panel = useRef<HTMLDivElement>(null);
  const lastDraw = useRef<{ point: Position; tilt: number; width: number } | null>(null);
  const switchSide = useRef(noOp),
    dance = useRef(noOp);
  const [base, setBase] = useState<Pose>('stand'),
    [act, reactTo] = useState<Pose | null>(null);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [flying, setFlying] = useState(false);
  useLayoutEffect(() => {
    if (!menu || !panel.current || menu.bottom !== undefined) return;
    const rect = panel.current.getBoundingClientRect();
    if (rect.bottom > innerHeight - 8)
      setMenu({ ...menu, top: Math.max(68, innerHeight - rect.height - 10) });
  }, [menu]);
  const lastAction = useRef<Pose | null>(null),
    dragged = useRef(false),
    lastTouch = useRef(-Infinity);
  const { size, motion } = r;
  const welcome = page === 'welcome';
  const progress = useRef([r.saved.length, r.done.length, r.quiz.length, r.route.length]);
  useEffect(() => {
    const now = [r.saved.length, r.done.length, r.quiz.length, r.route.length];
    const event = now.findIndex((v, i) => v > progress.current[i]);
    if (event >= 0) {
      const next = (['love', 'jump', 'star', 'flag'] as const)[event];
      lastAction.current = next;
      reactTo(next);
    }
    progress.current = now;
  }, [r.saved.length, r.done.length, r.quiz.length, r.route.length]);
  useEffect(() => {
    if (!act) return;
    const id = setTimeout(() => reactTo(null), 4600);
    return () => clearTimeout(id);
  }, [act]);
  useEffect(() => {
    if (!menu) return;
    const dismiss = (event: Event) => {
      if (event.type === 'pointerdown' && root.current?.contains(event.target as Node)) return;
      if (event.type === 'keydown') {
        if ((event as KeyboardEvent).key !== 'Escape') return;
        trigger.current?.focus({ preventScroll: true });
      }
      setMenu(null);
    };
    panel.current?.querySelector('button')?.focus({ preventScroll: true });
    window.addEventListener('pointerdown', dismiss);
    window.addEventListener('keydown', dismiss);
    window.addEventListener('scroll', dismiss, { passive: true });
    window.addEventListener('resize', dismiss);
    return () => {
      window.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('keydown', dismiss);
      window.removeEventListener('scroll', dismiss);
      window.removeEventListener('resize', dismiss);
    };
  }, [menu]);
  useLayoutEffect(() => {
    setMenu(null);
    const el = root.current!,
      button = trigger.current!;
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    let strength = 0,
      frame = 0,
      prev = 0,
      scrollAt = 0,
      speed = 0,
      scroll = scrollY;
    let current: Position | undefined, target: Position;
    let box = { top: 0, bottom: 0, width: 0 },
      small = 0;
    let left = false,
      level = 0.83,
      home = false,
      pinned = false,
      hover = false;
    let perch: HTMLElement | null = null,
      cycle = 0,
      flightStart = 0,
      lastActivity = performance.now();
    let drag: { x: number; y: number; id: number; origin: Position } | null = null;
    let mode = false;
    setFlying(false);
    const scenery = document.querySelector(welcome ? '.welcome' : '.travel')!;
    const active = () => !document.hidden && !document.querySelector('dialog[open]');
    const positionSpeech = (point: Position, tilt = 0, viewWidth = box.width || innerWidth) => {
      lastDraw.current = { point, tilt, width: viewWidth };
      if (!speech.current) return;
      const stageRect = home ? perch?.closest('.winter-stage')?.getBoundingClientRect() : undefined;
      const halfW = Math.min(174, Math.max(115, (stageRect ? stageRect.width : viewWidth) * 0.44));
      const minX = stageRect ? stageRect.left + halfW + 10 : halfW + 12;
      const maxX = stageRect ? stageRect.right - halfW - 10 : viewWidth - halfW - 12;
      const sx =
        minX <= maxX
          ? clamp(point.x, minX, maxX)
          : stageRect
            ? stageRect.left + stageRect.width / 2
            : viewWidth / 2;
      const sy = Math.max(122, point.y - point.height * 0.48);
      const tailShift = clamp(point.x - sx, -halfW + 26, halfW - 26);
      speech.current.style.setProperty('--tail-x', `${tailShift}px`);
      speech.current.style.transform = `translate3d(${sx}px,${sy}px,0) translate(-50%,-100%) rotate(${clamp(tilt * 0.25, -4, 4)}deg)`;
    };
    const draw = (point: Position, tilt = 0) => {
      current = point;
      button.style.transform =
        'translate3d(' +
        point.x +
        'px,' +
        point.y +
        'px,0) translate(-50%,-50%) rotate(' +
        tilt +
        'deg) scale(' +
        point.height / 465 +
        ')';
      positionSpeech(point, tilt);
    };
    function airborne(next: boolean) {
      if (mode !== next) {
        mode = next;
        setFlying(next);
      }
    }
    function tick(time: number) {
      frame = 0;
      if (drag || !current || document.hidden) return;
      const dt = clamp(time - prev, 1, 48);
      prev = time;
      speed *= Math.exp(-dt / 230);
      const progress = flightStart ? clamp((time - flightStart) / 1950, 0, 1) : 0;
      const arc = Math.sin(progress * Math.PI);
      if (progress >= 1) flightStart = 0;
      const aim = inFlight(target, speed, strength, box);
      if (flightStart) {
        aim.x += (left ? 1 : -1) * Math.min(box.width * 0.35, 350) * arc;
        aim.y -= arc * Math.min(145, box.bottom * 0.19);
        aim.height *= 1 - 0.34 * arc;
      }
      const a = 1 - Math.exp(-dt / (home ? 108 : 142));
      const mix = (from: number, to: number) => from + (to - from) * a;
      const delta =
        Math.abs(current.x - aim.x) +
        Math.abs(current.y - aim.y) +
        Math.abs(current.height - aim.height);
      if (delta < 0.36 && Math.abs(speed) < 0.015 && !flightStart) {
        draw(target);
        airborne(false);
        return;
      }
      airborne(delta > 34 || Math.abs(speed) > 0.22 || !!flightStart);
      draw(
        constrain(
          {
            x: mix(current.x, aim.x),
            y: mix(current.y, aim.y),
            height: mix(current.height, aim.height),
          },
          box,
        ),
        clamp((aim.x - current.x) * 0.16 - speed * 4, -14, 14),
      );
      frame = requestAnimationFrame(tick);
    }
    function run() {
      if (!strength || !current) {
        cancelAnimationFrame(frame);
        frame = 0;
        speed = 0;
        flightStart = 0;
        airborne(false);
        draw(target);
      } else if (!frame) {
        prev = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    function dock() {
      if (drag) return;
      const rect = perch?.getBoundingClientRect();
      home =
        !!rect &&
        !pinned &&
        rect.width > 0 &&
        rect.height > 0 &&
        rect.top + rect.height * 0.42 > box.top &&
        rect.bottom - rect.height * 0.42 < box.bottom;
      if (el.dataset.home !== String(home)) el.dataset.home = String(home);
      setBase(home ? (perch!.dataset.perch as Pose) : page === 'lens' ? 'camera' : 'stand');
      if (home && rect) {
        target = constrain(
          {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            height: Math.min(rect.height, (rect.width * 310) / 240),
          },
          box,
        );
      } else {
        target = landing(box, left, level, small);
        // Avoid pinning over small controls, including bookmarks and map tools.
        if (performance.now() - scrollAt < 105) {
          run();
          return;
        }
        const mapTools = Array.from(document.querySelectorAll('[data-map-tools]'), (item) =>
          item.getBoundingClientRect(),
        );
        const blocked = (at: Position) =>
          mapTools.some(
            (rect) =>
              at.x + small * 0.4 > rect.left &&
              at.x - small * 0.4 < rect.right &&
              at.y + small * 0.53 > rect.top &&
              at.y - small * 0.53 < rect.bottom,
          ) ||
          document
            .elementsFromPoint(at.x, at.y)
            .some(
              (node) =>
                !el.contains(node) &&
                node.closest(
                  'input,textarea,select,button:not(.place-btn),a,.maplibregl-ctrl,.viewfinder,[data-map-tools]',
                ),
            );
        if (blocked(target)) {
          for (const y of [0.65, 0.46, 0.32, 0.86, 0.22, 0.12, 0.38, 0.55]) {
            const candidate = landing(box, left, y, small);
            if (!blocked(candidate)) {
              target = candidate;
              break;
            }
          }
        }
      }
      run();
    }
    function resize() {
      strength = mq.matches || motion === 'still' ? 0 : motion === 'soft' ? 0.36 : 1;
      el.dataset.motion = strength === 0 ? 'still' : motion;
      const nav = document.querySelector('.nav-wrap nav')?.getBoundingClientRect();
      const top = document
        .querySelector(welcome ? '.canopy' : '.travel .top')
        ?.getBoundingClientRect().bottom;
      box = {
        width: document.documentElement.clientWidth,
        top: Math.max(0, top || 0) + 8,
        bottom: (nav && nav.top > innerHeight / 2 ? nav.top : innerHeight) - 14,
      };
      small = (box.width < 600 ? 74 : 102) * { small: 0.8, medium: 1, large: 1.24 }[size];
      if (current && !drag) current = constrain(current, box);
      dock();
    }
    let layoutFrame = 0,
      settle = 0,
      dragFrame = 0;
    const queueLayout = () => {
      if (layoutFrame) return;
      layoutFrame = requestAnimationFrame(() => {
        layoutFrame = 0;
        findHome();
      });
    };
    const observer = new ResizeObserver(queueLayout);
    function findHome() {
      const next = scenery.querySelector<HTMLElement>('[data-perch]');
      if (next !== perch) {
        if (perch) observer.unobserve(perch);
        perch = next;
        if (perch) observer.observe(perch);
      }
      resize();
    }
    // Observe the content area only. The traveller itself changes SVG nodes
    // as it moves and must not trigger layout measurements on pose changes.
    const changes = new MutationObserver((records) => {
      if (
        records.some(
          (record) =>
            record.type === 'attributes' ||
            [...record.addedNodes, ...record.removedNodes].some(
              (node) =>
                node instanceof HTMLElement &&
                (node.hasAttribute('data-perch') || node.querySelector('[data-perch]')),
            ),
        )
      )
        queueLayout();
    });
    changes.observe(scenery.querySelector(welcome ? '.stage' : '.wrap')!, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-perch'],
    });
    observer.observe(scenery);
    findHome();
    function onScroll() {
      const now = performance.now(),
        dy = scrollY - scroll;
      scroll = scrollY;
      lastActivity = now;
      if (drag || !dy) return;
      hover = false;
      flightStart = 0;
      if (strength) speed = clamp(dy / clamp(now - scrollAt, 16, 75), -2.5, 2.5);
      scrollAt = now;
      // While moving, only follow the perch. Resolve control collisions once at rest.
      clearTimeout(settle);
      settle = window.setTimeout(queueLayout, 125);
      if (!home && (pinned || !perch || dy > 0)) run();
      else queueLayout();
    }
    function look(e: PointerEvent) {
      if (!strength || !current || !e.isPrimary || e.pointerType === 'touch' || drag || !active())
        return;
      lastActivity = performance.now();
      const x = clamp((e.clientX - current.x) / 75, -4, 4),
        y = clamp((e.clientY - current.y) / 90, -3, 3);
      button.style.setProperty('--look-x', x + 'px');
      button.style.setProperty('--look-y', y + 'px');
    }
    function down(e: PointerEvent) {
      if (!current || e.button !== 0 || !e.isPrimary) return;
      if (drag) return;
      if (e.pointerType !== 'touch') lastTouch.current = -Infinity;
      dragged.current = false;
      lastActivity = performance.now();
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId, origin: current };
      if (!button.hasPointerCapture(e.pointerId)) button.setPointerCapture(e.pointerId);
    }
    function move(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!dragged.current && Math.hypot(dx, dy) < 7) return;
      if (!dragged.current) {
        dragged.current = true;
        flightStart = 0;
        speed = 0;
        setMenu(null);
        airborne(true);
        el.dataset.dragging = 'true';
      }
      cancelAnimationFrame(dragFrame);
      dragFrame = requestAnimationFrame(() => {
        if (!drag) return;
        // Keep the grab point under the pointer when shrinking from a large illustration.
        const ratio = Math.min(1, small / drag.origin.height);
        draw(
          constrain(
            {
              x: e.clientX + (drag.origin.x - drag.x) * ratio,
              y: e.clientY + (drag.origin.y - drag.y) * ratio,
              height: small,
            },
            box,
          ),
        );
      });
    }
    function release(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      const origin = drag.origin,
        offsetX = origin.x - drag.x,
        offsetY = origin.y - drag.y;
      drag = null;
      cancelAnimationFrame(dragFrame);
      delete el.dataset.dragging;
      if (dragged.current && current && e.type === 'pointerup') {
        const ratio = Math.min(1, small / origin.height);
        const position = constrain(
          { x: e.clientX + offsetX * ratio, y: e.clientY + offsetY * ratio, height: small },
          box,
        );
        draw(position);
        left = position.x < box.width / 2;
        level = clamp((position.y - box.top) / (box.bottom - box.top), 0.15, 0.9);
        pinned = true;
        reactTo('happy');
      }
      dock();
    }
    function enter(e: PointerEvent) {
      if (e.pointerType === 'touch' || drag || !strength) return;
      hover = true;
      if (!mode) reactTo('wave');
    }
    function leave() {
      hover = false;
    }
    function visibility() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        speed = 0;
        flightStart = 0;
        resize();
      }
    }
    switchSide.current = () => {
      left = (current?.x ?? 0) > box.width / 2;
      pinned = true;
      level = 0.8;
      dock();
    };
    dance.current = () => {
      if (!strength) {
        reactTo('happy');
        return;
      }
      left = (current?.x ?? 0) < box.width / 2;
      pinned = true;
      level = 0.8;
      flightStart = performance.now();
      dock();
    };
    const timer =
      strength === 0 && motion === 'still'
        ? undefined
        : setInterval(
            () => {
              if (
                !strength ||
                !active() ||
                mode ||
                drag ||
                hover ||
                panel.current ||
                button.matches(':focus-visible')
              )
                return;
              if (performance.now() - lastActivity > 38000) {
                reactTo('sleep');
                return;
              }
              if (!home && !pinned && strength === 1) {
                level = [0.61, 0.77, 0.49, 0.84, 0.36][Math.floor(Math.random() * 5)];
                if (Math.random() < 0.2) left = !left;
                dock();
              } else if (home && strength === 1 && Math.random() < 0.1) {
                flightStart = performance.now();
                run();
              }
              button.style.setProperty('--look-x', `${(Math.random() * 6 - 3).toFixed(1)}px`);
              button.style.setProperty('--look-y', `${(Math.random() * 4 - 2).toFixed(1)}px`);
              const next = pickRandomPose(idle, lastAction.current);
              lastAction.current = next;
              reactTo(next);
            },
            motion === 'soft' ? 14000 : 8000,
          );
    window.addEventListener('resize', queueLayout);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', look, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    mq.addEventListener('change', resize);
    button.addEventListener('pointerdown', down);
    button.addEventListener('pointermove', move);
    button.addEventListener('pointerup', release);
    button.addEventListener('lostpointercapture', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('pointerenter', enter);
    button.addEventListener('pointerleave', leave);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(frame);
      changes.disconnect();
      observer.disconnect();
      window.removeEventListener('resize', queueLayout);
      clearTimeout(settle);
      cancelAnimationFrame(layoutFrame);
      cancelAnimationFrame(dragFrame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', look);
      document.removeEventListener('visibilitychange', visibility);
      mq.removeEventListener('change', resize);
      button.removeEventListener('pointerdown', down);
      button.removeEventListener('pointermove', move);
      button.removeEventListener('pointerup', release);
      button.removeEventListener('lostpointercapture', release);
      button.removeEventListener('pointercancel', release);
      button.removeEventListener('pointerenter', enter);
      button.removeEventListener('pointerleave', leave);
    };
  }, [page, welcome, motion, size]);
  useLayoutEffect(() => {
    if (!question || !speech.current || !lastDraw.current) return;
    const { point, tilt, width } = lastDraw.current;
    const viewWidth = width || document.documentElement.clientWidth;
    const stageRect = document.querySelector('.winter-stage')?.getBoundingClientRect();
    const withinStage =
      stageRect &&
      point.x >= stageRect.left - 40 &&
      point.x <= stageRect.right + 40 &&
      stageRect.width > 0;
    const halfW = Math.min(174, Math.max(115, (withinStage ? stageRect.width : viewWidth) * 0.44));
    const minX = withinStage ? stageRect.left + halfW + 10 : halfW + 12;
    const maxX = withinStage ? stageRect.right - halfW - 10 : viewWidth - halfW - 12;
    const sx =
      minX <= maxX
        ? clamp(point.x, minX, maxX)
        : withinStage
          ? stageRect.left + stageRect.width / 2
          : viewWidth / 2;
    const sy = Math.max(122, point.y - point.height * 0.48);
    const tailShift = clamp(point.x - sx, -halfW + 26, halfW - 26);
    speech.current.style.setProperty('--tail-x', `${tailShift}px`);
    speech.current.style.transform = `translate3d(${sx}px,${sy}px,0) translate(-50%,-100%) rotate(${clamp(tilt * 0.25, -4, 4)}deg)`;
  }, [question]);
  function open() {
    const next = pickRandomPose(play, lastAction.current);
    lastAction.current = next;
    reactTo(next);
    if (!tools) return;
    if (menu) {
      setMenu(null);
      return;
    }
    const b = trigger.current!.getBoundingClientRect();
    const gap = 10;
    // Phones have no room beside the traveller: dock the controls above the
    // bottom bar so the menu never hides the character that opened it.
    if (innerWidth < 560) {
      const nav = document.querySelector('.nav-wrap nav')?.getBoundingClientRect();
      const bottom = nav && nav.top > innerHeight / 2 ? innerHeight - nav.top + 10 : 18;
      setMenu({ left: 12, bottom, width: innerWidth - 24 });
      return;
    }
    const w = Math.min(254, innerWidth - 24);
    const h = Math.min(panel.current?.offsetHeight || 300, innerHeight - 128);
    let left: number;
    if (b.right + gap + w <= innerWidth - 12) left = b.right + gap;
    else if (b.left - gap - w >= 12) left = b.left - gap - w;
    else left = clamp(b.left + b.width / 2 - w / 2, 12, innerWidth - w - 12);
    // If neither side fits, stack the menu above or below the traveller.
    const overlaps = left < b.right && left + w > b.left;
    const top = overlaps
      ? b.top - h - gap >= 68
        ? b.top - h - gap
        : b.bottom + gap
      : b.top + b.height / 2 - h / 2;
    setMenu({ left, top: clamp(top, 68, Math.max(68, innerHeight - h - 12)), width: w });
  }
  const label = welcome
    ? t('Chạm để chào', 'Tap to say hello', '点击打招呼')
    : t('Chơi cùng ', 'Play with ', '互动 · ') + r.name;
  return (
    <div className={s.host} ref={root} data-flight="">
      <div ref={speech} className={s.speechHost} hidden={!question} aria-live="polite">
        {question && (
          <div className={s.speechMotion}>
            <div className={s.speechBubble} role="status">
              {question.progress && <span className={s.speechTag}>{question.progress}</span>}
              <p>{question.text}</p>
            </div>
          </div>
        )}
      </div>
      <button
        ref={trigger}
        className={s.traveller}
        type="button"
        aria-label={label}
        aria-expanded={tools ? !!menu : undefined}
        title={label}
        onPointerUp={(e) => {
          if (e.pointerType !== 'touch' || !e.isPrimary) return;
          // A drag can suppress the next compatibility click on touch screens.
          lastTouch.current = performance.now();
          if (!dragged.current) open();
        }}
        onClick={(e) => {
          if (e.detail && (dragged.current || performance.now() - lastTouch.current < 700)) return;
          open();
        }}
      >
        <span className={s.breeze}>
          <MascotArt profile={r} pose={flying ? 'fly' : act || base} />
        </span>
      </button>
      {menu && tools && (
        <div
          className={s.menu}
          style={menu}
          ref={panel}
          role="group"
          aria-label={label}
          onBlur={(e) => {
            if (e.relatedTarget && !root.current?.contains(e.relatedTarget)) setMenu(null);
          }}
          onClick={() => setMenu(null)}
        >
          <header>
            <strong>{r.name}</strong>
            <button
              aria-label={t('Đóng', 'Close', '关闭')}
              onClick={() => trigger.current?.focus()}
            >
              <X size={17} />
            </button>
          </header>
          <button onClick={tools.ask}>
            <MessageCircle />
            {t('Hỏi ', 'Ask ', '问问') + r.name}
          </button>
          <button onClick={tools.dress}>
            <Shirt />
            {t('Tủ đồ và chuyển động', 'Looks and motion', '衣橱与动作')}
          </button>
          <button onClick={() => dance.current()}>
            <Footprints />
            {t('Bay một vòng', 'Fly a lap', '飞一圈')}
          </button>
          <div>
            <button
              onClick={() => reactTo('love')}
              aria-label={t('Thả tim', 'Send love', '送爱心')}
            >
              <Heart />
            </button>
            <button
              onClick={() => switchSide.current()}
              aria-label={t('Đổi bên', 'Switch sides', '换边')}
            >
              <ArrowLeftRight />
            </button>
            <button
              onClick={() => tools.update({ motion: motion === 'still' ? 'lively' : 'still' })}
            >
              {motion === 'still' ? <Play /> : <Pause />}
              {motion === 'still'
                ? t('Tiếp tục', 'Resume', '继续')
                : t('Tạm dừng', 'Pause', '暂停')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
