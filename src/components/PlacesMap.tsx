'use client';
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Map as VectorMap } from 'maplibre-gl';
import {
  Check,
  LocateFixed,
  Maximize2,
  Minimize2,
  Plus,
  Minus,
  Scan,
  RefreshCw,
  X,
  LoaderCircle,
  MapPin,
  MapPinned,
} from 'lucide-react';
import { type Place, type Point, centre, distance } from '@/lib/journey';
import {
  type View,
  type Size,
  centerOn,
  screen,
  metersPerPixel,
  groupsFor,
  journeyGroups,
  shift,
  fit,
  clamp,
} from '@/lib/viewport';
import { useTrip } from './session';
import { locationHint } from './useDeviceLocation';
import MapCard, { PlaceImage, distanceLabel } from './MapCard';
import { SourceInfo, MapFilters, Suggestions, type Filter } from './MapDiscovery';
import { TopicIcon } from './Welcome';
import MapSurface from './MapSurface';
import s from './PlacesMap.module.css';

type Props = {
  rows: Place[];
  planner?: boolean;
  route?: boolean;
  allowNoImage?: boolean;
  allPlaces?: boolean;
  resetToken?: number;
  scheduledIds?: string[];
  append?: (id: string) => void;
  paths?: Point[][];
  target?: { id: string; ride?: boolean };
  replace?: (id: string) => void;
};
export default function PlacesMap({
  rows,
  planner = false,
  route = false,
  allowNoImage = false,
  allPlaces = false,
  resetToken = 0,
  scheduledIds,
  target,
  replace,
  append,
  paths,
}: Props) {
  const { catalog, user, spot, t, tracking, locate, clearLocation, problem, locationRequest } =
    useTrip();
  const shell = useRef<HTMLElement>(null),
    engine = useRef<VectorMap | null>(null),
    expand = useRef<HTMLButtonElement>(null);
  const [size, resize] = useState<Size>({ width: 0, height: 0 });
  const [view, setView] = useState<View>({ ...centre, zoom: 15 });
  const [full, maximize] = useState(false),
    [offline, setOffline] = useState(false),
    [attempt, reload] = useState(0);
  const [selected, select] = useState(''),
    [cluster, group] = useState<Place[]>([]);
  const [filter, category] = useState<Filter>('all');
  const [suggesting, suggest] = useState(false);
  const [anchor, pin] = useState<Point>(centre);
  const [limit, more] = useState(40);
  const [autoRide, setAutoRide] = useState<{ id: string; seq: number } | null>(null);
  useEffect(() => more(40), [cluster]);
  const overview = useRef(true);
  const following = useRef(!allPlaces);
  const [follow, setFollow] = useState(!allPlaces);
  const followDevice = (value: boolean) => {
    following.current = value;
    setFollow(value);
  };
  const points = useMemo(
    () =>
      rows.flatMap((p, index) =>
        p.point && (p.image || allowNoImage) ? [{ p, index, point: p.point }] : [],
      ),
    [rows, allowNoImage],
  );
  const stopOrder = useMemo(
    () =>
      new Map((scheduledIds ?? (route ? rows.map((p) => p.id) : [])).map((id, i) => [id, i + 1])),
    [scheduledIds, route, rows],
  );
  const signature = useMemo(() => rows.map((p) => p.id).join(','), [rows]);
  const stopSignature = route ? Array.from(stopOrder.keys()).join(',') : '';
  const candidates = useMemo(() => {
    if (!append) return [];
    return catalog.filter(
      (p) =>
        p.point &&
        (p.image || allowNoImage) &&
        !stopOrder.has(p.id) &&
        (filter === 'all' || p.topic === filter),
    );
  }, [catalog, append, stopOrder, filter, allowNoImage]);
  const picks = useMemo(
    () =>
      suggesting
        ? candidates
            .map((p) => ({
              p,
              score: distance(anchor, p.point!) + (p.image ? 0 : 0.24),
            }))
            .sort((a, b) => a.score - b.score)
            .map((x) => x.p)
        : [],
    [candidates, anchor, suggesting],
  );
  const places =
    append && !route && !allPlaces && filter !== 'all' ? rows.filter((p) => p.topic === filter) : rows;
  const closest = useMemo(() => {
    if (!spot) return;
    let best = Infinity,
      found: Place | undefined;
    for (const { p, point } of points) {
      const km = distance(spot, point);
      if (km < best) {
        best = km;
        found = p;
      }
    }
    return found && best < 2 ? { place: found, km: best } : undefined;
  }, [points, spot]);
  const index = places.findIndex((p) => p.id === selected);
  const place = places[index] ?? candidates.find((p) => p.id === selected);
  const reserve = size.width < 480 ? 175 : 180;
  const markers = useMemo(() => {
    const visible = points.flatMap(({ point, p, index }) => {
          if (append && !route && !allPlaces && filter !== 'all' && p.topic !== filter) return [];
          const { x, y } = screen(point, view, size);
          if (x < 19 || x > size.width - 19 || y < 36 || y > size.height + 15) return [];
          return [{ p, index, x, y }];
        });
    return allPlaces
      ? journeyGroups(visible, selected, stopOrder)
      : groupsFor(visible, selected, route);
  }, [view, size, points, selected, route, append, filter, allPlaces, stopOrder]);
  const extras = useMemo(() => {
    if (allPlaces || !route || !append || (planner && !full)) return [];
    const spots: { p: Place; x: number; y: number }[] = [];
    const busy = markers.map(([m]) => m);
    const options = candidates.flatMap((p) => {
      const { x, y } = screen(p.point!, view, size);
      if (
        x < 18 ||
        x > size.width - 18 ||
        y < 22 ||
        y > size.height - 28 ||
        (x > size.width - 68 && y < 220) ||
        (x < 240 && y < 75) ||
        (place && x < Math.min(450, size.width) && y > size.height - reserve - 42)
      )
        return [];
      return [{ x, y, p }];
    });
    options.sort(
      (a, b) =>
        Number(b.p.id === selected) - Number(a.p.id === selected) ||
        Number(!!b.p.image) - Number(!!a.p.image),
    );
    for (const m of options) {
      if (
        m.p.id !== selected &&
        (busy.some((pt) => Math.hypot(pt.x - m.x, pt.y - 22 - m.y) < 55) ||
          spots.some((pt) => Math.hypot(pt.x - m.x, pt.y - m.y) < (size.width < 450 ? 65 : 86)))
      )
        continue;
      spots.push(m);
      if (spots.length >= Math.max(7, Math.round((size.width * size.height) / 24000))) break;
    }
    return spots;
  }, [allPlaces, route, append, candidates, size, markers, view, place, selected, reserve, planner, full]);
  function browse(value: Filter) {
    overview.current = false;
    category(value);
    group([]);
    select('');
    followDevice(false);
    pin({ lat: view.lat, lng: view.lng });
    suggest(true);
    more(20);
  }
  function insert(id: string) {
    suggest(false);
    group([]);
    maximize(false);
    append?.(id);
  }
  const gps = spot && screen(spot, view, size);
  const meters = metersPerPixel(view);
  const bar = Math.pow(10, Math.floor(Math.log10(70 * meters)));
  const scale = bar * (5 * bar <= 70 * meters ? 5 : 2 * bar <= 70 * meters ? 2 : 1);
  const move = useCallback((next: View, animate = true) => {
    const map = engine.current;
    if (map) {
      map.stop();
      map.easeTo({
        center: [next.lng, next.lat],
        zoom: next.zoom - 1,
        duration: animate ? 360 : 0,
      });
    } else setView(next);
  }, []);
  useLayoutEffect(() => {
    const root = shell.current!;
    function measure() {
      const { clientWidth: width, clientHeight: height } = root;
      if (width && height)
        resize((prev) =>
          prev.width === width && prev.height === height ? prev : { width, height },
        );
    }
    const obs = new ResizeObserver(measure);
    obs.observe(root);
    measure();
    return () => obs.disconnect();
  }, []);

  const routeBounds = () => [
    ...points.filter((m) => !allPlaces || !route || stopOrder.has(m.p.id)).map((m) => m.point),
    ...(paths?.flat() ?? []),
  ];
  // Keep the right edge clear for the zoom controls and photo badges.
  function fitRoute(bounds: Point[], reserved = 0) {
    if (!planner || size.width < 320) return fit(bounds, size, reserved);
    return shift(fit(bounds, { ...size, width: size.width - 24 }, reserved), 12, 0);
  }
  function reset(animate = true) {
    overview.current = true;
    suggest(false);
    group([]);
    select('');
    followDevice(false);
    move(fitRoute(routeBounds()), animate);
  }
  function choose(p: Place) {
    overview.current = false;
    suggest(false);
    group([]);
    select(p.id);
    followDevice(false);
    if (p.point) move(centerOn(p.point, clamp(view.zoom, 15.5, 18), reserve / 2));
    const rect = shell.current?.getBoundingClientRect();
    if (rect && !full && (rect.top < 65 || rect.bottom > window.innerHeight - 72))
      shell.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  const initial = useEffectEvent(() => {
    if (!size.width) return;
    overview.current = true;
    if (allPlaces) followDevice(false);
    group([]);
    suggest(false);
    const first = route ? points.find((m) => stopOrder.has(m.p.id))?.p : (points[0]?.p ?? places[0]);
    const nearDevice = !!spot && following.current && !!closest;
    const showFirst =
      !planner && first && (!nearDevice || (first.point && distance(first.point, spot) < 1.8));
    select(showFirst ? first.id : '');
    if (nearDevice && closest && !route && !allPlaces) {
      move(centerOn(spot, 15.5, showFirst ? reserve / 2 : 0), false);
      return;
    }
    const limited = allPlaces || route || places.length <= 22;
    const bounds = route ? routeBounds() : limited ? points.map((m) => m.point) : points.slice(0, 7).map((m) => m.point);
    const origin = first?.point ?? centre;
    const nearby = bounds.filter((p) => distance(p, origin) < 2);
    move(
      limited
        ? fitRoute(bounds, showFirst ? reserve : 0)
        : fit(nearby.length > 1 ? nearby : [origin], size, showFirst ? reserve : 0),
      false,
    );
  });
  const measured = !!size.width;
  const previousSize = useRef(size);
  useEffect(() => {
    if (measured) initial();
  }, [signature, stopSignature, route, allPlaces, measured, resetToken]);
  const fitRoad = useEffectEvent(() => {
    if (route && overview.current && !(spot && following.current) && !suggesting)
      move(fitRoute(routeBounds(), place ? reserve : 0));
  });
  useEffect(() => {
    if (measured && paths?.length) fitRoad();
  }, [measured, paths]);
  const jump = useEffectEvent((id: string, ride?: boolean) => {
    const point = rows.find((p) => p.id === id);
    if (point) {
      choose(point);
      if (ride) setAutoRide((prev) => ({ id, seq: (prev?.seq ?? 0) + 1 }));
      shell.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  });
  useEffect(() => {
    if (measured && target) jump(target.id, target.ride);
  }, [target, measured]);
  const track = useEffectEvent((fix: Point) => {
    if (!following.current) return;
    overview.current = false;
    const depth = clamp(view.zoom, 15, 18);

    if (place?.point && distance(fix, place.point) > 1.8) select('');
    const keep = !!(place?.point && distance(fix, place.point) < 1.8);
    group([]);
    move(centerOn(fix, depth, keep ? reserve / 2 : 0));
  });
  useEffect(() => {
    if (locationRequest) {
      following.current = true;
      setFollow(true);
    }
  }, [locationRequest]);
  useEffect(() => {
    if (spot && measured) track(spot);
  }, [spot, measured, locationRequest]);
  useEffect(() => {
    if (!tracking && !allPlaces) {
      following.current = true;
      setFollow(true);
    }
  }, [tracking, allPlaces]);
  function gpsClick() {
    suggest(false);
    followDevice(true);
    select('');
    group([]);
    if (!spot) {
      locate();
      return;
    }
    move(centerOn(spot, 16));
  }
  const frame = useEffectEvent(() => {
    if (spot && following.current) move(centerOn(spot, view.zoom, place ? reserve / 2 : 0), false);
    else if (place?.point) move(centerOn(place.point, view.zoom, reserve / 2), false);
    else if (overview.current && (route || allPlaces)) move(fitRoute(routeBounds()), false);
  });
  useEffect(() => {
    if (previousSize.current.width && measured) frame();
    previousSize.current = size;
  }, [size, measured]);
  useEffect(() => {
    if (!full) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const root = shell.current!;
    const outside: HTMLElement[] = [];
    for (let el: HTMLElement | null = root; el && el !== document.body; el = el.parentElement) {
      for (const child of el.parentElement?.children ?? []) {
        if (child !== el && child instanceof HTMLElement && !child.inert) {
          child.setAttribute('inert', '');
          outside.push(child);
        }
      }
    }
    expand.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = old;
      outside.forEach((el) => {
        el.removeAttribute('inert');
      });
    };
  }, [full]);
  function zoom(delta: number) {
    overview.current = false;
    const z = clamp(view.zoom + delta, 3, 19);
    const anchor = spot && following.current ? spot : place?.point;
    move(anchor ? centerOn(anchor, z, place ? reserve / 2 : 0) : { ...view, zoom: z });
  }
  function next(delta: number) {
    if (places.length) choose(places[(index + delta + places.length) % places.length]);
  }
  function close() {
    suggest(false);
    group([]);
    select('');
  }
  const streets = useMemo(
    () =>
      paths?.map((path) =>
        path
          .map((pt, i) => {
            const { x, y } = screen(pt, view, size);
            return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
          })
          .join(''),
      ),
    [paths, view, size],
  );

  const gpsHint = tracking
    ? spot
      ? t('Vị trí của tôi', 'My location', '我的位置')
      : t('Đang định vị…', 'Locating…', '正在定位…')
    : t('Định vị tôi', 'Locate me', '定位');
  return (
    <>
      {append && !full && !planner && (
        <MapFilters active={filter} choose={browse} show={() => browse(filter)} />
      )}
      <section
        ref={shell}
        className={s.map}
        data-place-map=""
        data-route={route}
        data-place-count={places.length}
        data-pin-count={points.length}
        data-expanded={full}
        aria-label={t('Bản đồ địa điểm', 'Place map', '地点地图')}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            if (document.querySelector('dialog[open]')) return;
            const credits =
              shell.current?.querySelector<HTMLDetailsElement>('[data-sources][open]');
            if (credits) {
              credits.open = false;
              return;
            }
            if (suggesting) suggest(false);
            else if (cluster.length) group([]);
            else if (full) maximize(false);
            else close();
            return;
          }
          if (e.target !== shell.current) return;
          const direction: Record<string, [number, number]> = {
            ArrowLeft: [-80, 0],
            ArrowRight: [80, 0],
            ArrowUp: [0, -80],
            ArrowDown: [0, 80],
          };
          if (direction[e.key]) {
            e.preventDefault();
            followDevice(false);
            move(shift(view, ...direction[e.key]));
          } else if (e.key === '+' || e.key === '=') zoom(1);
          else if (e.key === '-') zoom(-1);
        }}
      >
        {measured && (
          <MapSurface
            key={attempt}
            size={size}
            engine={engine}
            view={view}
            change={setView}
            interact={() => {
              overview.current = false;
              suggest(false);
              followDevice(false);
              group([]);
              select('');
            }}
            offline={setOffline}
          />
        )}
        {offline && (
          <div className={s.offline} data-offline="">
            <button
              title={t('Tải lại bản đồ', 'Reload map', '重新加载地图')}
              onClick={() => {
                setOffline(false);
                reload((n) => n + 1);
              }}
            >
              <RefreshCw size={14} />
              {t('Chưa tải được nền đường · Thử lại', 'No streets · Retry', '未加载街道 · 重试')}
            </button>
          </div>
        )}
        {!!streets?.length && (
          <svg data-road="" className={s.path} width="100%" height="100%" aria-hidden="true">
            {streets.map((d, i) => (
              <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d={d} stroke="#ffffff" strokeWidth={9} />
                <path d={d} stroke="#124b3c" strokeWidth={6} />
                <path d={d} stroke="#24846b" strokeWidth={3} />
              </g>
            ))}
          </svg>
        )}
        {extras.map(({ x, y, p }) => (
          <button
            key={p.id}
            className={s.poi}
            data-poi={p.id}
            data-topic={p.topic}
            data-visited={user.done.includes(p.id)}
            aria-label={p.name}
            title={p.name}
            aria-pressed={selected === p.id}
            style={{ left: x, top: y }}
            onClick={() => choose(p)}
          >
            {p.image ? <PlaceImage place={p} compact /> : <TopicIcon name={p.topic} />}
          </button>
        ))}
        {gps && spot && (
          <div
            className={s.dot}
            style={{ left: gps.x, top: gps.y }}
            data-device-location=""
            role="img"
            aria-label={gpsHint + ' ± ' + Math.ceil(spot.accuracy) + ' m'}
          >
            <i
              style={{
                width: Math.min((2 * spot.accuracy) / meters, 8000),
                aspectRatio: '1',
              }}
            />
          </div>
        )}
        {markers.map((bin) => {
          const { p, x, y } = bin[0];
          const active = bin.some((m) => m.p.id === selected);
          const visited = user.done.includes(p.id);
          const nearbyCount = bin.filter((m) => !stopOrder.has(m.p.id)).length;
          const tripCount = bin.length - nearbyCount;
          return (
            <button
              key={p.id}
              className={s.marker}
              data-marker={p.id}
              data-marker-size={bin.length}
              data-nearby-count={nearbyCount}
              data-trip-count={tripCount}
              data-stop={stopOrder.has(p.id)}
              data-context={allPlaces && stopOrder.size > 0 && !stopOrder.has(p.id)}
              data-selected={active}
              data-visited={visited}
              data-topic={p.topic}
              style={{ left: x, top: y }}
              aria-label={
                bin.length > 1
                  ? tripCount
                    ? `${tripCount} ${t('điểm hành trình', 'trip stops', '行程站点')} · ${nearbyCount} ${t('điểm xung quanh', 'nearby places', '周边地点')}`
                    : bin.length + t(' địa điểm gần nhau', ' nearby places', ' 个相邻地点')
                  : p.name
              }
              aria-pressed={active}
              title={p.name}
              onClick={() => {
                if (bin.length > 1) {
                  suggest(false);
                  select('');
                  followDevice(false);
                  group(bin.map((m) => m.p));
                  return;
                }
                choose(p);
              }}
            >
              <span className={s.photo}>
                {allPlaces && stopOrder.size > 0 && !stopOrder.has(p.id)
                  ? <TopicIcon name={p.topic} />
                  : <PlaceImage place={p} compact />}
              </span>
              {stopOrder.has(p.id) && (
                <span className={s.number}>{stopOrder.get(p.id)}</span>
              )}
              {visited && bin.length === 1 && (
                <span className={s.visitedMark} aria-hidden="true">
                  <Check size={11} strokeWidth={3} />
                </span>
              )}
              {bin.length > 1 && <span className={s.count}>+{bin.length - 1}</span>}
              {active && x > 62 && x < size.width - 62 && y > 110 && (
                <span className={s.label}>{place?.name ?? p.name}</span>
              )}
            </button>
          );
        })}
        <div className={s.location} data-map-tools="">
          <button
            className={s.gps}
            onClick={gpsClick}
            data-gps=""
            aria-pressed={tracking && follow}
            aria-label={gpsHint}
          >
            {tracking && !spot ? (
              <LoaderCircle className="spin" size={17} />
            ) : (
              <LocateFixed size={18} />
            )}
            {spot ? (
              <span>
                {follow
                  ? t('Bạn ở đây', 'You are here', '您在这里')
                  : t('Về vị trí', 'Recenter', '返回定位')}{' '}
                · ±{Math.ceil(spot.accuracy)} m
              </span>
            ) : (
              gpsHint
            )}
          </button>
          {tracking && (
            <button
              className={s.stop}
              aria-label={t('Tắt định vị', 'Stop locating', '停止定位')}
              title={t('Tắt định vị', 'Stop locating', '停止定位')}
              onClick={clearLocation}
            >
              <X size={16} />
            </button>
          )}
        </div>
        {problem && (
          <div role="status" className={s.warning}>
            {locationHint(problem, t)}
            <button onClick={clearLocation} aria-label={t('Đóng', 'Close', '关闭')}>
              <X size={15} />
            </button>
          </div>
        )}
        <div className={s.controls} data-map-tools="">
          <button
            ref={expand}
            onClick={() => maximize(!full)}
            aria-label={
              full
                ? t('Thu nhỏ bản đồ', 'Exit full screen', '退出全屏')
                : t('Toàn màn hình', 'Full screen', '全屏')
            }
          >
            {full ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
          <div>
            <button
              onClick={() => zoom(1)}
              disabled={view.zoom >= 19}
              aria-label={t('Phóng to', 'Zoom in', '放大')}
            >
              <Plus size={18} />
            </button>
            <button
              onClick={() => zoom(-1)}
              disabled={view.zoom <= 3}
              aria-label={t('Thu nhỏ', 'Zoom out', '缩小')}
            >
              <Minus size={18} />
            </button>
            <button
              onClick={() => reset()}
              aria-label={route ? t('Xem toàn tuyến', 'Fit itinerary', '显示行程') : t('Xem tất cả các điểm', 'Show all places', '显示全部地点')}
              title={route ? t('Toàn tuyến', 'Fit itinerary', '显示行程') : t('Tất cả', 'Fit all', '显示全部')}
            >
              <Scan size={18} />
            </button>
          </div>
        </div>
        {!places.length && (
          <span className={s.empty}>
            {t('Không tìm thấy điểm phù hợp.', 'No matching places.', '未找到地点。')}
          </span>
        )}
        {!suggesting && !place && !cluster.length && closest && tracking && follow && (
          <button className={s.nearby} data-map-tools="" onClick={() => choose(closest.place)}>
            <span className={s.thumb}>
              <PlaceImage place={closest.place} compact />
            </span>
            <span>
              <small>
                {t('Gần bạn', 'Near you', '附近')} · {distanceLabel(closest.km)}
              </small>
              {closest.place.name}
            </span>
          </button>
        )}
        {!suggesting && !place && !cluster.length && places.length > 0 && (
          <button className={s.browse} data-map-tools="" onClick={() => group(places)}>
            <MapPinned size={17} />
            {t('Xem ', 'Browse ', '查看 ') + places.length + t(' điểm', ' places', ' 个地点')}
          </button>
        )}
        {suggesting && (
          <Suggestions
            key={filter}
            anchor={anchor}
            places={picks}
            select={choose}
            append={insert}
            close={close}
            count={limit}
            more={() => more((n) => n + 30)}
          />
        )}
        {cluster.length > 0 && (
          <div className={s.drawer} data-map-tools="">
            <header>
              <b>{cluster.length + t(' địa điểm', ' places', ' 个地点')}</b>
              <button onClick={close} aria-label={t('Đóng', 'Close', '关闭')}>
                <X size={18} />
              </button>
            </header>
            <div>
              {cluster.slice(0, limit).map((p) => (
                <button key={p.id} onClick={() => choose(p)}>
                  <span className={s.thumb}>
                    <PlaceImage place={p} compact />
                  </span>
                  <span>
                    {stopOrder.has(p.id) && <b>{stopOrder.get(p.id)} · </b>}{p.name}
                    <small>
                      <MapPin size={12} /> {p.area}
                      {!p.point && ' · ' + t('Chưa có tọa độ', 'No coordinates', '暂无坐标')}
                      {spot && p.point && ' · ' + distanceLabel(distance(spot, p.point))}
                    </small>
                  </span>
                </button>
              ))}
              {cluster.length > limit && (
                <button onClick={() => more(limit + 40)}>
                  {t('Xem thêm', 'More', '查看更多')}
                </button>
              )}
            </div>
          </div>
        )}
        {!suggesting && place && (
          <div className={s.bottom} data-map-tools="">
            <MapCard
              key={place.id + (autoRide && autoRide.id === place.id ? ':ride:' + autoRide.seq : '')}
              initialRide={!!(autoRide && autoRide.id === place.id)}
              browse={() => browse(filter)}
              place={place}
              index={index}
              total={index < 0 ? 1 : places.length}
              append={append && !stopOrder.has(place.id) ? insert : undefined}
              replace={stopOrder.has(place.id) ? replace : undefined}
              collapse={() => maximize(false)}
              close={close}
              step={next}
            />
          </div>
        )}
        <div className={s.scale} style={{ width: scale / meters }}>
          {distanceLabel(scale / 1000)}
        </div>
        {!process.env.NEXT_PUBLIC_MAP_STYLE_URL && <SourceInfo />}
        <a
          className={s.credit}
          data-custom={!!process.env.NEXT_PUBLIC_MAP_STYLE_URL}
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          © OpenStreetMap
        </a>
      </section>
    </>
  );
}
