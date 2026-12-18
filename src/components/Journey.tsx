'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import {
  Clock,
  Plus,
  MapPin,
  ChevronUp,
  ChevronDown,
  Check,
  Trash2,
  Sparkles,
  Navigation,
  Search,
  Users,
  ArrowLeftRight,
  X,
  MessageCircle,
  SlidersHorizontal,
  CalendarClock,
  CarFront,
  Lock,
  Map as MapIcon,
} from 'lucide-react';
import {
  avoidMeals,
  centre,
  matches,
  timetable,
  distance,
  labels,
  modes,
  topics,
  type Place,
  type Profile,
  type Topic,
} from '@/lib/journey';
import {
  buildGoodToKnow,
  buildStorySteps,
  estimateBudgetVnd,
  mascotSummary,
  spotlightLegs,
  themeBanner,
} from '@/lib/journey-editorial';
import { clock, fromClock, hoursById } from '@/lib/hours';
import { useStreetRoute } from './useStreetRoute';
import { Preferences } from './Welcome';
import { useTrip, post } from './session';
import Brand from './Brand';
import { PlaceImage } from './MapCard';
import Companion from './Companion';
import Discovery from './Discovery';
import RouteChat from './RouteChat';
import LegMap from './LegMap';
import { themes, say } from '@/data/discovery';
const PlacesMap = dynamic(() => import('./PlacesMap'), { ssr: false });
function Timing({
  p,
  begin,
  finish,
  save,
  reset,
  locked,
}: {
  p: Place;
  begin: number;
  finish: number;
  save: (slot: [number, number]) => void;
  reset: () => void;
  locked: boolean;
}) {
  const { t } = useTrip();
  const ref = useRef<HTMLDetailsElement>(null);
  const [error, set] = useState(false);
  return (
    <details
      className="time-edit"
      ref={ref}
      onToggle={(e) => {
        if (!e.currentTarget.open) e.currentTarget.querySelector('form')?.reset();
      }}
    >
      <summary>
        <strong>{clock(begin)}</strong>
        <span>
          {clock(finish)}
          {finish >= 1440 ? ' +1' : ''}
        </span>
      </summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const a = fromClock(String(data.get('begin'))),
            b = data.get('end') === '00:00' ? 1440 : fromClock(String(data.get('end')));
          if (a >= b || !Number.isFinite(a + b)) {
            set(true);
            return;
          }
          set(false);
          save([a, b]);
          ref.current!.open = false;
        }}
      >
        <label>
          {t('Đến', 'Arrive', '到达')}
          <input type="time" name="begin" required defaultValue={clock(begin)} />
        </label>
        <label>
          {t('Rời đi', 'Leave', '离开')}
          <input type="time" name="end" required defaultValue={clock(finish)} />
        </label>
        <button type="submit" className="plain">
          {t('Lưu giờ', 'Apply', '保存')}
        </button>
        {locked && (
          <button
            type="button"
            className="plain"
            onClick={() => {
              reset();
              ref.current!.open = false;
            }}
          >
            {t('Tự động', 'Auto', '自动')}
          </button>
        )}
        {error && (
          <small role="alert">
            {p.name} ·{' '}
            {t(
              'Giờ rời đi phải sau giờ đến.',
              'Departure must follow arrival.',
              '离开时间应晚于到达。',
            )}
          </small>
        )}
      </form>
    </details>
  );
}
export default function Journey() {
  const {
    user: r,
    catalog,
    t,
    text,
    update,
    spot,
    locate,
    go,
    account,
    login,
    sync,
    show,
    notice,
    toggleDone,
  } = useTrip();
  const [survey, setSurvey] = useState<'initial' | 'edit' | null>(
    !r.route.length && !r.theme && !Object.keys(r.answers).length ? 'initial' : null,
  );
  const [edit, setEdit] = useState(false),
    [chat, setChat] = useState(false),
    [query, search] = useState(''),
    [replace, swap] = useState(''),
    [topicFilter, setTopicFilter] = useState<Topic | 'all'>('all'),
    [browseAdd, setBrowseAdd] = useState(false),
    [busy, wait] = useState(false),
    [source, setSource] = useState('');
  const [pane, setPane] = useState<'map' | 'schedule' | 'tips'>('map');
  const [controls, setControls] = useState(false);
  const [mapReset, setMapReset] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  const directory = useMemo(() => new Map(catalog.map((p) => [p.id, p])), [catalog]);
  const rows = useMemo(
    () => r.route.map((id) => directory.get(id)).filter((p): p is Place => !!p),
    [directory, r.route],
  );
  const [target, setTarget] = useState<{ id: string; ride?: boolean }>();
  const origin = useMemo(
    () => spot && catalog.some((p) => p.point && distance(p.point, spot) < 20) ? spot : centre,
    [spot, catalog],
  );
  function focusPoint(next: { id: string; ride?: boolean }) {
    setPane('map');
    setTarget(next);
  }
  function swapStop(id: string) {
    setPane('map');
    swap(id);
    search('');
    field.current?.scrollIntoView({ block: 'center' });
    field.current?.focus({ preventScroll: true });
  }
  const route = useMemo(() => rows.map((p) => p.id), [rows]);
  const suggestedView = r.mapView === 'suggested' && rows.length > 0;
  const routeSource = r.routeSource ?? (suggestedView ? 'ai' : 'manual');
  const mappedCount = useMemo(() => catalog.filter((p) => !!p.point).length, [catalog]);
  const road = useStreetRoute(rows, r.transport);
  const carPreview = r.transport === 1 || r.transport === 3;
  const schedule = timetable(
      rows,
      r,
      origin,
      carPreview ? undefined : road.legs,
    ),
    last = schedule.at(-1),
    end = r.startMinute + Math.round(r.hours * 60);
  const changes = 3 - r.changes;
  const destination = (p: Place) =>
    p.point ? [p.point.lat, p.point.lng].join(',') : p.name + ', ' + p.address;
  const directions =
    rows.length > 1 && rows.length <= 11
      ? 'https://www.google.com/maps/dir/?' +
        new URLSearchParams({
          api: '1',
          origin: destination(rows[0]),
          destination: destination(rows[rows.length - 1]),
          ...(rows.length > 2 ? { waypoints: rows.slice(1, -1).map(destination).join('|') } : {}),
          travelmode: ['walking', 'two-wheeler', 'driving', 'transit'][r.transport],
        })
      : '';

  const replaceIndex = route.indexOf(replace);
  const near = rows[replaceIndex - 1]?.point ?? (replace ? origin : (rows.at(-1)?.point ?? origin));
  const results =
    query.trim() || replace || browseAdd || topicFilter !== 'all'
      ? catalog
          .filter(
            (p) =>
              !route.includes(p.id) &&
              (topicFilter === 'all' || p.topic === topicFilter) &&
              (!query.trim() || matches(p, query)),
          )
          .map((p) => ({
            p,
            score:
              (p.point ? distance(near, p.point) : 8) +
              (replace && p.topic !== rows[replaceIndex]?.topic ? 5 : 0) -
              (p.verified ? 1 : 0) -
              (p.image ? 1.5 : 0) -
              (matches({ ...p, area: '', address: '' }, query) ? 3 : 0),
          }))
          .sort((a, b) => a.score - b.score)
          .slice(0, 8)
      : [];
  function closeSearch() {
    search('');
    swap('');
    setBrowseAdd(false);
    setTopicFilter('all');
  }
  function cancelPlanning() {
    pending.current?.abort();
    pending.current = null;
    wait(false);
  }
  // A result based on an earlier route or preference selection must never overwrite a newer edit.
  useEffect(() => {
    if (pending.current) {
      pending.current.abort();
      pending.current = null;
      wait(false);
    }
  }, [r.route, r.theme, r.answers, r.topics, r.hours, r.startMinute, r.transport, r.budget, r.party, r.pace, r.style, r.saved, account?.id, catalog]);
  function change(ids: string[], patch: Partial<Profile> = {}, append = false) {
    if (
      ids.length > 20 ||
      new Set(ids).size !== ids.length ||
      ids.some((id) => !directory.has(id))
    ) {
      notice(
        t(
          'Kiểm tra địa điểm trùng hoặc giới hạn 20 điểm.',
          'Check duplicates or the 20-stop limit.',
          '请检查重复或超出20个地点。',
        ),
      );
      return false;
    }
    const changed = !append && ids.join() !== r.route.join();
    if (changed && r.route.length && !changes) {
      go('passes');
      return false;
    }
    const slots = Object.fromEntries(Object.entries(r.slots).filter(([id]) => ids.includes(id)));
    cancelPlanning();
    update({
      route: ids,
      slots,
      mapView: ids.length ? r.mapView : 'all',
      routeSource: !ids.length ? 'manual' : routeSource === 'ai' || routeSource === 'edited' ? 'edited' : 'manual',
      changes: changed && r.route.length ? r.changes + 1 : r.changes,
      ...patch,
    });
    closeSearch();
    setSource('');
    return true;
  }
  function appendStop(id: string) {
    if (route.includes(id)) {
      focusPoint({ id });
      return;
    }
    if (change([...route, id], {}, true)) focusPoint({ id });
  }
  function choosePlace(id: string) {
    if (replaceIndex < 0) {
      appendStop(id);
      return;
    }
    const next = [...route];
    next[replaceIndex] = id;
    const slots = { ...r.slots };
    if (slots[replace]) slots[id] = slots[replace];
    delete slots[replace];
    if (change(next, { slots })) focusPoint({ id });
  }
  function arrange(i: number, j: number) {
    const ids = [...route];
    [ids[i], ids[j]] = [ids[j], ids[i]];
    change(ids);
  }
  function openTheme(patch: Partial<Profile>) {
    if (change([], { ...patch, slots: {}, mapView: 'all', routeSource: 'manual' })) {
      setPane('map');
      setTarget(undefined);
      setSurvey(null);
      setEdit(false);
      setChat(false);
      setControls(false);
      window.scrollTo(0, 0);
    }
  }
  async function build() {
    if (pending.current) return;
    if (r.route.length && !changes) {
      go('passes');
      return;
    }
    if (!account) {
      login();
      return;
    }
    const who = { ...r, slots: {} };
    const controller = new AbortController();
    pending.current = controller;
    wait(true);
    setSource('');
    setChat(false);
    setEdit(false);
    let next: string[];
    try {
      const res = await post('companion', {
        profile: who,
        origin: { lat: Math.round(origin.lat * 1000) / 1000, lng: Math.round(origin.lng * 1000) / 1000 },
      }, controller.signal);
      if (!Array.isArray(res.ids) || !Array.isArray(res.route) ||
        !res.route.length || res.route.length > 20 ||
        new Set(res.route).size !== res.route.length ||
        res.route.some((id: unknown) => typeof id !== 'string' || !directory.get(id)?.point) ||
        !res.route.some((id: string) => res.ids.includes(id))) throw Error('Invalid itinerary');
      next = res.route;
    } catch (error) {
      if (!controller.signal.aborted) {
        const noRoute = error instanceof Error && 'code' in error && error.code === 'noFeasibleRoute';
        setSource(
          noRoute ? t('Chưa tìm được hành trình phù hợp. Hãy tăng thời lượng hoặc thay đổi phương tiện.', 'No feasible itinerary. Allow more time or change transport.', '没有可行行程，请增加时间或更换交通方式。') : t(
            'AI chưa phản hồi. Hãy thử lại hoặc tự chọn địa điểm trên bản đồ.',
            'AI is unavailable. Try again or choose places on the map.',
            'AI 暂不可用，请重试或在地图上自行选择地点。',
          ),
        );
        if (noRoute) { setControls(true); setEdit(true); }
      }
      return;
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        wait(false);
      }
    }
    if (controller.signal.aborted) return;
    if (change(next, { slots: {}, mapView: 'suggested', routeSource: 'ai' })) {
      setSource(t('Hành trình do AI gợi ý', 'AI-suggested itinerary', 'AI 推荐行程'));
      setEdit(false);
      setChat(false);
    }
    setPane('map');
    setTarget(undefined);
    setSurvey(null);
    window.scrollTo(0, 0);
  }
  const theme = themes.find((x) => x.id === r.theme);
  const banner = themeBanner(r.theme, r.hours, t, r.startMinute);
  if (!r.theme) {
    banner.topicBadge = t('TỰ CHỌN', 'CUSTOM TRIP', '自定义行程');
    banner.title = rows.length
      ? t('Hành trình của tôi', 'My itinerary', '我的行程')
      : t('Bản đồ Sài Gòn', 'Map of Saigon', '西贡地图');
    banner.subtitle = rows.length
      ? t(
          'Chạm vào một điểm dừng để xem trên bản đồ.',
          'Select a stop to see it on the map.',
          '点击站点以查看地图。',
        )
      : t(
          'Tìm địa điểm để thêm vào lịch hoặc chọn một chủ đề.',
          'Search for a stop or pick a theme to begin.',
          '搜索地点或选择主题开始行程。',
        );
    banner.pageNum = 'SGN';
  }
  const title = theme ? text(theme.id, 'name', say(theme.name, r.lang)) : banner.title;
  const topicWords = labels(t);
  const transportName = modes(t)[r.transport];
  const totalKm = schedule.reduce((sum, item, idx) => {
    if (idx === 0) return sum;
    const legKm = !carPreview && road.legs[idx] ? road.legs[idx].km : (item.km ?? 0);
    return sum + legKm;
  }, 0);
  const hasRealLegs = rows.length > 1 && !carPreview && !road.partial;
  const budgetVnd = estimateBudgetVnd(r, rows);
  const adviceQuote = mascotSummary(r, rows, t, schedule[0]?.begin);
  const highlights = spotlightLegs(rows, schedule, r, carPreview ? {} : road.legs, t);
  const tips = buildGoodToKnow(rows, schedule, r, t);
  const stories = buildStorySteps(rows, schedule, t);
  const searchOpen = !!(query.trim() || replace || browseAdd || topicFilter !== 'all');
  if (survey && (!r.route.length || survey === 'edit'))
    return <Discovery done={openTheme} cancel={() => setSurvey(null)} />;
  function hours(value: string) {
    if (!value) return;
    const duration = ((value === '00:00' ? 1440 : fromClock(value)) - r.startMinute) / 60;
    if (duration >= 1 && duration <= 16 && Number.isInteger(duration * 4))
      update({ hours: duration });
    else
      notice(
        t(
          'Chọn khoảng 1–16 giờ, theo bước 15 phút.',
          'Choose 1–16 hours in 15-minute steps.',
          '请选择1至16小时，以15分钟为单位。',
        ),
      );
  }
  const renderStopCard = (idx: number) => {
    const item = schedule[idx];
    if (!item) return null;
    const { p, begin, finish, conflict, delayed } = item;
    const rule = hoursById[p.id];
    const visited = r.done.includes(p.id);
    return (
      <article
        className="editorial-stop-card"
        data-highlight={target?.id === p.id}
        data-visited={visited ? 'true' : undefined}
        key={p.id}
      >
        <div className="editorial-stop-photo">
          <button
            type="button"
            className="editorial-stop-thumb"
            onClick={() => show(p.id)}
            aria-label={p.name}
          >
            <PlaceImage place={p} />
          </button>
          <div className="editorial-stop-order" aria-label={t('Thứ tự', 'Order', '顺序')}>
            <button
              type="button"
              disabled={!idx || !changes}
              aria-label={t('Lên', 'Up', '上移')}
              onClick={() => arrange(idx, idx - 1)}
            >
              <ChevronUp size={13} />
            </button>
            <button
              type="button"
              disabled={idx === rows.length - 1 || !changes}
              aria-label={t('Xuống', 'Down', '下移')}
              onClick={() => arrange(idx, idx + 1)}
            >
              <ChevronDown size={13} />
            </button>
            <button
              type="button"
              disabled={!changes}
              aria-label={t('Bỏ điểm', 'Remove', '移除')}
              onClick={() => change(route.filter((id) => id !== p.id))}
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
        <div className="editorial-stop-body">
          <div className="editorial-stop-info">
            <div className="editorial-stop-head">
              <button
                type="button"
                className="stop-num-badge"
                aria-label={t('Trên bản đồ', 'On map', '在地图上') + ' · ' + p.name}
                onClick={() => focusPoint({ id: p.id })}
              >
                {idx + 1}
              </button>
              <button type="button" className="editorial-stop-name" onClick={() => show(p.id)}>
                {p.name}
              </button>
            </div>
            <small className="editorial-stop-meta">
              {topicWords[p.topic]} · {p.area || t('TP.HCM', 'HCMC', '胡志明市')}
            </small>
            <p className="editorial-stop-addr" title={p.address}>
              <MapPin size={12} />
              <span>{p.address}</span>
            </p>
            <small className="editorial-stop-hours">
              <Clock size={12} />
              {rule
                ? rule.windows.map(([a, b]) => clock(a) + '–' + clock(b)).join(' · ')
                : `${clock(begin)}–${clock(finish)}`}
            </small>
            {(conflict || delayed) && (
              <small className="time-warning editorial-stop-warn">
                {conflict
                  ? t('Ngoài giờ tham quan', 'Outside open hours', '非开放时段')
                  : `${t('Giờ khả thi', 'Feasible', '可行')} ${clock(begin)}–${clock(finish)}`}
              </small>
            )}
          </div>
          <div className="editorial-stop-btns">
            <a
              className="stop-pill-btn"
              target="_blank"
              rel="noreferrer"
              href={
                'https://www.google.com/maps/dir/?api=1&destination=' +
                encodeURIComponent(destination(p))
              }
            >
              <Navigation size={12} />
              {t('Chỉ đường', 'Navigate', '导航')}
            </a>
            <button
              type="button"
              className="stop-pill-btn"
              aria-pressed={visited}
              onClick={() => toggleDone(p.id, 'journey')}
            >
              <Check size={12} />
              {visited ? t('Đã ghé', 'Visited', '已到访') : t('Ghi dấu', 'Check in', '打卡')}
            </button>
            <button
              type="button"
              className="stop-pill-btn"
              onClick={() => focusPoint({ id: p.id, ride: true })}
            >
              <CarFront size={12} />
              {t('Đặt xe', 'Book ride', '打车')}
            </button>
            <button
              type="button"
              className="stop-pill-btn solid"
              disabled={!changes}
              onClick={() => swapStop(p.id)}
            >
              <ArrowLeftRight size={12} />
              {t('Đổi điểm', 'Swap', '替换')}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section className="planner journey-sheet" data-pane={pane} data-empty={!rows.length}>
      <header className="journey-hero">
        <div className="journey-hero-copy">
          <div className="journey-kicker-row">
            <em className="journey-script">
              {t('Hành trình của bạn', 'Your journey', '你的行程')}
            </em>
            <span className="journey-tag-pill">{banner.topicBadge}</span>
            <span className="journey-tag-pill">{banner.dayBadge}</span>
          </div>
          <h1>{title}</h1>
          <p className="journey-subtitle">{banner.subtitle}</p>
        </div>

        <div
          className="journey-stats-strip"
          aria-label={t('Thống kê hành trình', 'Trip summary', '行程概览')}
        >
          <div className="journey-stat-box">
            <strong>{rows.length}</strong>
            <small>{t('ĐIỂM DỪNG', 'STOPS', '站')}</small>
          </div>
          <div className="journey-stat-box">
            <strong>
              {clock(r.startMinute)}–{clock(last?.finish ?? end)}
            </strong>
            <small>{banner.dayBadge}</small>
          </div>
          <div className="journey-stat-box">
            <strong>
              {rows.length < 2 || schedule.slice(1).some((s) => s.km === null)
                ? '—'
                : totalKm.toFixed(1) + ' KM'}
            </strong>
            <small>
              {hasRealLegs
                ? t('TRÊN ĐƯỜNG PHỐ', 'ON REAL STREETS', '实际路网')
                : t('QUÃNG ĐƯỜNG', 'ESTIMATED', '预计里程')}
            </small>
          </div>
          <div className="journey-stat-box">
            <strong>{rows.length ? '~' + budgetVnd + 'K' : '—'}</strong>
            <small>{t('ĂN + VÉ · VND', 'MEALS + FEES · VND', '餐饮与门票 · VND')}</small>
          </div>
        </div>

        <div className="journey-hero-mascot">
          <div className="journey-quote-bubble">
            <p>{adviceQuote}</p>
            <span>{r.name}</span>
          </div>
          <Companion
            home
            profile={r}
            pose={
              busy
                ? 'think'
                : chat
                  ? 'happy'
                  : r.theme === 'taste'
                    ? 'pho'
                    : r.theme === 'architecture'
                      ? 'camera'
                      : r.theme === 'soul'
                        ? 'wave'
                        : r.theme === 'thousand'
                          ? 'lantern'
                          : 'map'
            }
          />
        </div>
      </header>

      <div className="journey-switch">
        <button aria-pressed={pane === 'map'} onClick={() => setPane('map')}>
          <MapIcon size={16} />
          {t('Bản đồ', 'Map', '地图')}
        </button>
        <button aria-pressed={pane === 'schedule'} onClick={() => setPane('schedule')}>
          <Clock size={16} />
          {t('Lịch trình', 'Schedule', '时间表')}
        </button>
        <button aria-pressed={pane === 'tips'} onClick={() => setPane('tips')}>
          {t('Ghi chú', 'Tips', '提示')}
        </button>
        <button
          aria-label={t('Chỉnh hành trình', 'Edit trip', '编辑行程')}
          aria-expanded={controls}
          onClick={() => {
            setControls(!controls);
            if (controls) {
              setEdit(false);
              setChat(false);
            }
          }}
        >
          <SlidersHorizontal size={18} />
        </button>
      </div>
      <div className="trip-controls" data-open={controls}>
        <label>
          {t('Bắt đầu', 'Start', '开始')}
          <input
            type="time"
            step="900"
            max="23:00"
            value={clock(r.startMinute)}
            onChange={(e) => {
              const n = fromClock(e.target.value);
              if (n <= 1380 && n % 15 === 0)
                update({
                  startMinute: n,
                  hours: Math.min(r.hours, (1440 - n) / 60),
                });
            }}
          />
        </label>
        <label>
          {t('Kết thúc', 'End', '结束')}
          <input
            type="time"
            step="900"
            value={clock(end)}
            onChange={(e) => hours(e.target.value)}
          />
        </label>
        <button
          className="plain"
          onClick={() => {
            cancelPlanning();
            setSurvey('edit');
          }}
        >
          <CalendarClock size={16} />
          {t('Chủ đề', 'Themes', '主题')}
        </button>
        <button className="plain" onClick={() => go('group')}>
          <Users size={16} />
          {t('Nhóm', 'Group', '小组')}
        </button>
        <button className="plain" aria-expanded={edit} onClick={() => setEdit(!edit)}>
          <SlidersHorizontal size={16} />
          {t('Sở thích', 'Preferences', '偏好')}
        </button>
        <button className="plain" disabled={!rows.length || busy} aria-expanded={chat} onClick={() => setChat(!chat)}>
          <MessageCircle size={16} />
          {chat ? t('Đóng chat', 'Close chat', '关闭聊天') : t('Hỏi ', 'Ask ', '问') + r.name}
        </button>
      </div>
      <div className="journey-map-actions">
        <button
          className="secondary"
          aria-pressed={!suggestedView}
          onClick={() => {
            cancelPlanning();
            setSource('');
            closeSearch();
            setTarget(undefined);
            update({ mapView: 'all', routeSource });
            setMapReset((n) => n + 1);
            setPane('map');
          }}
        >
          <MapIcon size={16} />
          {t('Tất cả địa điểm', 'All places', '全部地点')} · {catalog.length}
        </button>
        {rows.length > 0 && (
          <button className="secondary" aria-pressed={suggestedView} onClick={() => {
            setTarget(undefined);
            update({ mapView: 'suggested', routeSource });
            setMapReset((n) => n + 1);
            setPane('map');
          }}>
            <Navigation size={16} />
            {t('Xem tuyến đường', 'Fit itinerary', '查看路线')}
          </button>
        )}
        <button
          className="primary"
          disabled={busy}
          title={
            !account
              ? t('Đăng nhập để dùng Gợi ý AI', 'Sign in for AI picks', '登录后使用 AI 推荐')
              : undefined
          }
          onClick={() => void build()}
        >
          <Sparkles size={17} />
          {busy ? t('Đang gợi ý…', 'Planning…', '规划中…') : t('Gợi ý AI', 'AI picks', 'AI 推荐')}
          {!account && <Lock size={15} aria-hidden="true" />}
        </button>
        {busy && (
          <button className="plain" onClick={cancelPlanning}>
            {t('Hủy', 'Cancel', '取消')}
          </button>
        )}
      </div>

      {edit && (
        <div className="panel card journey-drawer-panel">
          <Preferences
            user={r}
            update={(patch) =>
              update({
                ...patch,
                ...(patch.hours
                  ? {
                      hours: Math.min(patch.hours, (1440 - r.startMinute) / 60),
                    }
                  : {}),
              })
            }
          />
        </div>
      )}

      {chat && rows.length > 0 && (
        <div className="card panel journey-drawer-panel">
          <RouteChat rows={rows} apply={change} />
        </div>
      )}

      {avoidMeals(r) && (
        <p className="time-warning">
          {t(
            'Chưa xác minh thành phần món ăn. Lịch tự động đã bỏ qua quán ăn và cà phê.',
            'Ingredients are unverified. Auto-planning omits restaurants and cafés.',
            '食材未核实，自动行程已跳过餐饮。',
          )}
        </p>
      )}
      {(source || (rows.length > 0 && routeSource !== 'manual')) && (
        <p role="status" className="route-note">
          {source || (routeSource === 'edited'
            ? t('Hành trình AI đã chỉnh sửa', 'Edited AI itinerary', '已修改的 AI 行程')
            : t('Hành trình do AI gợi ý', 'AI-suggested itinerary', 'AI 推荐行程'))}
        </p>
      )}
      {account && (sync === 'partial' || sync === 'failed') && (
        <p className="time-warning" role="status">
          {sync === 'partial'
            ? t('Hồ sơ đã lưu nhưng dữ liệu đồng bộ chưa hoàn tất.', 'Profile saved but database sync is incomplete.', '档案已保存，但数据库同步未完成。')
            : t('Chưa lưu được hành trình lên máy chủ.', 'Could not save the trip to the server.', '未能将行程保存到服务器。')}
          {' '}
          <button className="plain" onClick={() => update({ route: [...r.route] })}>
            {t('Thử lại', 'Retry', '重试')}
          </button>
        </p>
      )}
      {!!rows.length && !changes && (
        <div className="journey-limit-banner">
          <button className="secondary" onClick={() => go('passes')}>
            {t('Hết lượt sửa · Xem gói mở rộng', 'Edit limit reached · View passes', '查看套餐')}
          </button>
        </div>
      )}
      {last && last.finish > end && (
        <p role="alert" className="time-warning">
          {t('Vượt giờ kết thúc', 'Over time', '超时')} · {last.finish - end}{' '}
          {t('phút', 'min', '分钟')}
        </p>
      )}

      <div className="journey-editorial-grid">
        <div className="atlas-showcase">
          <div className="atlas-showcase-bar">
            <div className="trip-search">
              <label className="field">
                <Search size={18} />
                <input
                  aria-label={
                    replace
                      ? t('Tìm điểm thay thế', 'Find a replacement', '搜索替代地点')
                      : t('Tìm địa điểm', 'Find places', '搜索地点')
                  }
                  ref={field}
                  type="search"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') closeSearch();
                  }}
                  placeholder={
                    replace
                      ? t('Tìm điểm thay thế…', 'Find a replacement…', '搜索替代地点…')
                      : t(
                          'Tìm địa điểm, quán ăn, đường phố…',
                          'Search places, food spots, streets…',
                          '搜索添加地点、美食…',
                        )
                  }
                />
              </label>
              <div className="atlas-filter-row">
                <div
                  className="atlas-topic-chips"
                  role="group"
                  aria-label={t('Chủ đề', 'Topics', '主题')}
                >
                  <button
                    type="button"
                    aria-pressed={topicFilter === 'all'}
                    onClick={() => setTopicFilter('all')}
                  >
                    {t('Tất cả', 'All', '全部')}
                  </button>
                  {topics.map((k) => (
                    <button
                      type="button"
                      key={k}
                      aria-pressed={topicFilter === k}
                      onClick={() => {
                        setTopicFilter(topicFilter === k ? 'all' : k);
                        setBrowseAdd(true);
                      }}
                    >
                      {k === 'culture' ? t('Văn hóa', 'Culture', '文化') : topicWords[k]}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="primary atlas-add-btn"
                  onClick={() => {
                    setBrowseAdd((v) => !v);
                    swap('');
                    field.current?.focus();
                  }}
                >
                  <Plus size={14} />
                  {t('Thêm điểm', 'Add stop', '添加地点')}
                </button>
              </div>
              {searchOpen && (
                <div className="search-results">
                  <div className="row">
                    <b>
                      {replace
                        ? t('Đổi ', 'Replace ', '替换') + rows[replaceIndex]?.name
                        : t('Thêm địa điểm vào hành trình', 'Add a stop to your route', '添加地点')}
                    </b>
                    <button aria-label={t('Đóng', 'Close', '关闭')} onClick={closeSearch}>
                      <X size={18} />
                    </button>
                  </div>
                  {results.map(({ p }) => (
                    <button className="result" key={p.id} onClick={() => choosePlace(p.id)}>
                      <span>
                        {p.name}
                        <small>
                          {topicWords[p.topic]} · {p.address}
                          {!p.point && ' · ' + t('Chưa có tọa độ', 'No coordinates', '无坐标')}
                        </small>
                      </span>
                      {replace ? <ArrowLeftRight size={17} /> : <Plus size={17} />}
                    </button>
                  ))}
                  {!results.length && (
                    <p>{t('Không tìm thấy điểm mới.', 'No new matches.', '无新结果。')}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div
            className="atlas-showcase-body"
            data-has-stops={rows.length > 0 ? 'true' : undefined}
          >
            <div className="atlas-map-stage">
              <PlacesMap
                planner
                allowNoImage
                rows={catalog}
                route={suggestedView}
                allPlaces
                resetToken={mapReset}
                scheduledIds={route}
                target={target}
                append={choosePlace}
                paths={road.paths}
                replace={rows.length ? swapStop : undefined}
              />
              <div className="atlas-legend">
                <small role="status">
                  {mappedCount}/{catalog.length}{' '}
                  {t('địa điểm có tọa độ', 'places mapped', '地点有坐标')}
                  {mappedCount < catalog.length && ` · ${catalog.length - mappedCount} ${t('chưa có tọa độ (xem trong danh sách)', 'in directory only (no coordinates)', '仅目录显示（暂无坐标）')}`}
                </small>
                {!!rows.length && <small className="atlas-map-key">
                  <span className="atlas-key-stop">1</span>{t('Điểm hành trình', 'Trip stops', '行程站点')}
                  <span className="atlas-key-nearby"><MapPin size={11} /></span>{t('Điểm xung quanh', 'Nearby places', '周边地点')}
                </small>}
                <div className="origin">
                  <button className="plain" onClick={locate}>
                    <Navigation size={14} />
                    {origin === spot
                      ? t('Vị trí của tôi', 'My location', '我的位置')
                      : t('Mốc Bến Thành · Định vị', 'Bến Thành · Locate me', '滨城市场 · 定位')}
                  </button>
                  {rows.length > 1 && (
                    <small className="road-summary" role="status">
                      {road.loading ? (
                        t('Đang tìm đường…', 'Finding route…', '正在规划路线…')
                      ) : road.failed || road.partial ? (
                        <>
                          {t('Tuyến đường chưa đầy đủ', 'Incomplete route', '路线不完整')}
                          {road.failed && <button className="plain" onClick={road.retry}>
                            {t('Thử lại', 'Retry', '重试')}
                          </button>}
                          {directions && (
                            <a href={directions} target="_blank" rel="noreferrer">
                              Google Maps ↗
                            </a>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="legend-dot" />
                          {t('Điểm dừng', 'Your stops', '行程站点')} ·{' '}
                          <span className="legend-line" />
                          {carPreview
                            ? t('Ô tô / Công cộng', 'Ride preview', '乘车路线')
                            : r.transport === 0
                              ? t('Đi bộ', 'Walk', '步行')
                              : t('Đường thực tế', 'Real streets', '实际路网')}
                        </>
                      )}
                    </small>
                  )}
                </div>
                {directions && (
                  <a
                    className="plain atlas-gmaps-link"
                    href={directions}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Google Maps ↗
                  </a>
                )}
              </div>
              {spot && origin !== spot && (
                <small className="atlas-outside-note">
                  {t(
                    'Bạn ở ngoài vùng dữ liệu. Lịch ở TP.HCM tính từ Bến Thành.',
                    'Outside the city centre. Starting at Bến Thành.',
                    '距离较远，从滨城市场出发。',
                  )}
                </small>
              )}
            </div>

            {rows.length > 0 && (
              <div className="atlas-stops-col" key={route.join(',')}>
                {schedule.map((_, idx) => renderStopCard(idx))}
              </div>
            )}
          </div>
        </div>

        <aside className="journey-step-rail">
          <div className="rail-head">
            <em className="journey-script">{t('Từng chặng', 'Step by step', '逐站时间表')}</em>
            <span>
              {clock(r.startMinute)}–{clock(last?.finish ?? end)} · {changes}{' '}
              {t('lượt sửa', 'edits', '次修改')}
            </span>
          </div>
          {!rows.length ? (
            <p className="rail-empty">
              {t(
                'Chọn một địa điểm trên bản đồ hoặc nhấn Gợi ý AI để tạo hành trình.',
                'Pick places on the map or tap AI picks to create an itinerary.',
                '在地图选择地点或点击 AI 推荐以生成行程。',
              )}
            </p>
          ) : (
            <div className="step-timeline">
              {schedule.map(
                ({ p, begin, finish, minutes, km, delayed, wait: gap, conflict }, i) => {
                  const rule = hoursById[p.id];
                  const slot = r.slots[p.id];
                  const legKm = !carPreview && road.legs[i] ? road.legs[i].km : km;
                  const legMin = !carPreview && road.legs[i] ? road.legs[i].minutes : minutes;
                  return (
                    <div className="step-timeline-group" key={p.id}>
                      {i > 0 && (
                        <div className="step-connector">
                          <span
                            className="step-mode-badge"
                            data-mode={r.transport === 0 ? 'walk' : 'ride'}
                          >
                            {transportName}
                          </span>
                          <small>
                            {legMin} {t('phút', 'min', '分钟')}
                            {legKm !== null &&
                              ` · ${legKm < 1 ? Math.round(legKm * 1000) + ' m' : legKm.toFixed(1) + ' km'}`}
                            {gap > 0 && ` · ${t('Chờ', 'Wait', '等')} ${gap}′`}
                          </small>
                        </div>
                      )}
                      <div className="step-row" data-highlight={target?.id === p.id}>
                        <div className="step-time-col">
                          <Timing
                            key={slot?.join('-') || 'auto'}
                            p={p}
                            begin={slot?.[0] ?? begin}
                            finish={slot?.[1] ?? finish}
                            locked={!!slot}
                            save={(s) => update({ slots: { ...r.slots, [p.id]: s } })}
                            reset={() => {
                              const slots = { ...r.slots };
                              delete slots[p.id];
                              update({ slots });
                            }}
                          />
                        </div>
                        <button
                          className="step-num-dot"
                          type="button"
                          onClick={() => show(p.id)}
                          aria-label={p.name}
                        >
                          {i + 1}
                        </button>
                        <div className="step-info-col">
                          <small className="step-kind">{topicWords[p.topic]}</small>
                          <button
                            type="button"
                            className="step-place-title"
                            onClick={() => focusPoint({ id: p.id })}
                          >
                            {p.name}
                          </button>
                          <p className="step-address">{p.address}</p>
                          <small className="step-hours">
                            {rule
                              ? rule.windows.map(([a, b]) => clock(a) + '–' + clock(b)).join(' / ')
                              : t('Chưa rõ giờ mở cửa', 'Hours unconfirmed', '开放时间未确认')}
                          </small>
                          {conflict && (
                            <small className="time-warning">
                              {t('Ngoài giờ tham quan.', 'Outside open hours.', '非开放时段。')}
                            </small>
                          )}
                          {delayed && (
                            <small className="time-warning">
                              {t('Giờ khả thi', 'Feasible', '可行')} {clock(begin)}–{clock(finish)}
                            </small>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          )}
        </aside>

        <aside className="journey-side-rail">
          {highlights.map((leg) => (
            <div className="spotlight-card" key={`${leg.from.id}-${leg.to.id}`}>
              <div className="spotlight-head">
                <span className="step-mode-badge" data-mode={r.transport === 0 ? 'walk' : 'ride'}>
                  {transportName}
                </span>
                <b>
                  {!road.legs[leg.fromIndex] || carPreview ? '≈ ' : ''}
                  {t('CHẶNG', 'STOP', '第')} {leg.fromIndex} → {leg.toIndex} · {leg.minutes}{' '}
                  {t('PHÚT', 'MIN', '分')} · {leg.km.toFixed(1)} KM
                </b>
              </div>
              <LegMap
                leg={leg}
                path={carPreview ? undefined : road.segments[leg.fromIndex]}
                focus={() => focusPoint({ id: leg.to.id })}
              />
              <p>{leg.hint}</p>
              <button
                type="button"
                className="plain spotlight-btn"
                onClick={() => focusPoint({ id: leg.to.id, ride: r.transport !== 0 })}
              >
                <MapIcon size={14} />
                {t('Xem chặng trên bản đồ', 'View leg on map', '在地图查看')}
              </button>
            </div>
          ))}

          <div className="good-to-know-card">
            <h3>{t('CẦN BIẾT', 'GOOD TO KNOW', '实用贴士')}</h3>
            <ul>
              {tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {stories.length > 0 && (
        <section className="journey-story-band">
          <div className="story-band-lead">
            <Companion profile={r} pose="guitar" />
            <div>
              <em className="journey-script">
                {t('Câu chuyện hành trình', 'The story of your day', '今日路线故事')}
              </em>
              <h3>{title}</h3>
            </div>
          </div>
          <div className="story-band-steps">
            {stories.map((st) => (
              <div className="story-step-item" key={`${st.from}-${st.to}`}>
                <span className="story-step-badge">
                  {st.from} → {st.to}
                </span>
                <p>{st.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="journey-postcard-foot">
        <Brand lang={r.lang} />
        <small>
          {t(
            'Thời gian, quãng đường và chi phí là ước tính. Kiểm tra giờ mở cửa trước khi đi.',
            'Times, distances and costs are estimates. Check opening hours before you go.',
            '时间、距离和费用仅供参考。请在出发前确认开放时间。',
          )}
        </small>
        <strong>{banner.pageNum}</strong>
      </footer>
    </section>
  );
}
