'use client';
import { useState, useEffect, useRef } from 'react';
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
  Lock,
  Map as MapIcon,
} from 'lucide-react';
import {
  plan,
  avoidMeals,
  centre,
  matches,
  timetable,
  distance,
  labels,
  type Place,
  type Profile,
} from '@/lib/journey';
import { clock, fromClock, hoursById } from '@/lib/hours';
import { useStreetRoute } from './useStreetRoute';
import { Preferences } from './Welcome';
import { post, useTrip } from './session';
import Companion from './Companion';
import Discovery from './Discovery';
import RouteChat from './RouteChat';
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
        <Clock size={15} /> {clock(begin)} – {clock(finish)}
        {finish >= 1440 ? ' +1' : ''}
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
    [busy, wait] = useState(false),
    [source, setSource] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  const rows = r.route.map((id) => catalog.find((p) => p.id === id)).filter((p): p is Place => !!p);
  const [target, focusPoint] = useState<{ id: string }>();
  const origin =
    spot && catalog.some((p) => p.point && distance(p.point, spot) < 20) ? spot : centre;
  function swapStop(id: string) {
    swap(id);
    search('');
    field.current?.scrollIntoView({ block: 'center' });
    field.current?.focus({ preventScroll: true });
  }
  const route = rows.map((p) => p.id);
  const road = useStreetRoute(rows, r.transport);
  const carPreview = r.transport === 1 || r.transport === 3;
  const schedule = timetable(rows, r, origin, carPreview ? undefined : road.legs),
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
    query.trim() || replace
      ? catalog
          .filter((p) => !route.includes(p.id) && (query.trim() ? matches(p, query) : true))
          .map((p) => ({
            p,
            score:
              (p.point ? distance(near, p.point) : 8) +
              (replace && p.topic !== rows[replaceIndex]?.topic ? 5 : 0) -
              (p.verified ? 1 : 0) -
              (matches({ ...p, area: '', address: '' }, query) ? 3 : 0),
          }))
          .sort((a, b) => a.score - b.score)
          .slice(0, 8)
      : [];
  function closeSearch() {
    search('');
    swap('');
  }
  function change(ids: string[], patch: Partial<Profile> = {}, append = false) {
    if (
      ids.length > 14 ||
      new Set(ids).size !== ids.length ||
      ids.some((id) => !catalog.some((p) => p.id === id))
    ) {
      notice(
        t(
          'Kiểm tra địa điểm trùng hoặc giới hạn 14 điểm.',
          'Check duplicates or the 14-stop limit.',
          '请检查重复或超出14个地点。',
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
    update({
      route: ids,
      slots,
      done: r.done.filter((id) => ids.includes(id)),
      changes: changed && r.route.length ? r.changes + 1 : r.changes,
      ...patch,
    });
    closeSearch();
    setSource('');
    return true;
  }
  function appendStop(id: string) {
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
  async function build(patch: Partial<Profile> = {}, ai = false) {
    if (busy) return;
    if (r.route.length && !changes) {
      go('passes');
      return;
    }
    if (ai && !account) {
      login();
      return;
    }
    const who = { ...r, ...patch, slots: {} };
    const hint = ai
      ? t('AI đề xuất', 'AI picks', 'AI 推荐')
      : t('Theo sở thích', 'Local picks', '本地推荐');
    let priority: string[] = [],
      status = hint;
    if (ai) {
      const controller = new AbortController();
      pending.current = controller;
      wait(true);
      try {
        const res = await post('companion', { profile: who }, controller.signal);
        if (!res.ids?.length) throw Error();
        priority = res.ids;
      } catch {
        status = t(
          'AI chưa phản hồi, đã xếp theo sở thích.',
          'AI unavailable. Used your preferences.',
          'AI 不可用，已按偏好规划。',
        );
      }
      if (controller.signal.aborted) return;
      wait(false);
      pending.current = null;
    }
    const next = plan(catalog, who, origin, priority);
    if (!next.length) {
      notice(
        t(
          'Chưa đủ thời gian. Hãy tăng thời lượng hoặc thay đổi phương tiện.',
          'Allow more time or change transport.',
          '请增加时间或更换交通方式。',
        ),
      );
      if (!r.route.length) update(patch);
      setEdit(true);
    } else if (change(next, { ...patch, slots: {} })) {
      setSource(status);
      setEdit(false);
      setChat(false);
    }
    setSurvey(null);
    window.scrollTo(0, 0);
  }
  const theme = themes.find((x) => x.id === r.theme);
  const title = theme
    ? text(theme.id, 'name', say(theme.name, r.lang))
    : r.theme === 'night'
      ? t('Sài Gòn về đêm', 'Saigon at night', '西贡之夜')
      : r.theme === 'history'
        ? t('Hành trình lịch sử', 'History journey', '历史之旅')
        : t('Hành trình của tôi', 'My journey', '我的行程');
  if (survey && (!r.route.length || survey === 'edit'))
    return (
      <>
        <Discovery done={(patch) => build(patch, !!account)} cancel={() => setSurvey(null)} />
        {busy && (
          <div className="planning" role="status">
            {r.name} · {t('Đang xếp lịch với AI…', 'Planning with AI…', 'AI 正在规划…')}{' '}
            <button
              onClick={() => {
                pending.current?.abort();
                wait(false);
              }}
            >
              {t('Hủy', 'Cancel', '取消')}
            </button>
          </div>
        )}
      </>
    );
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
  return (
    <section className="planner">
      <div className="trip-title">
        <div>
          <small>
            {t('TP. Hồ Chí Minh', 'Ho Chi Minh City', '胡志明市')} ·{' '}
            {t('Giờ địa phương', 'Local time', '当地时间')}
          </small>
          <h1>{title}</h1>
        </div>
        <div className="actions">
          <button className="secondary" onClick={() => setSurvey('edit')}>
            <CalendarClock size={17} />
            {t('Chủ đề', 'Themes', '主题')}
          </button>
          <button className="secondary" onClick={() => go('group')}>
            <Users size={17} />
            {t('Nhóm', 'Group', '小组')}
          </button>
        </div>
      </div>
      <div className="trip-controls">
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
                update({ startMinute: n, hours: Math.min(r.hours, (1440 - n) / 60) });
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
        <button className="plain" aria-expanded={edit} onClick={() => setEdit(!edit)}>
          <SlidersHorizontal size={17} />
          {t('Sở thích', 'Preferences', '偏好')}
        </button>
        <button
          className="secondary"
          disabled={busy || (!!account && !r.topics.length)}
          title={!account ? t('Đăng nhập để xếp lịch', 'Sign in to plan', '登录后规划') : undefined}
          onClick={() => (!account ? login() : build())}
        >
          {t('Xếp lịch', 'Plan', '规划')}
          {!account && <Lock size={15} aria-hidden="true" />}
        </button>
        <button
          className="primary"
          disabled={busy}
          title={
            !account
              ? t('Đăng nhập để dùng Gợi ý AI', 'Sign in for AI picks', '登录后使用 AI 推荐')
              : undefined
          }
          onClick={() => (!account ? login() : build({}, true))}
        >
          <Sparkles size={17} />
          {busy ? '…' : t('Gợi ý AI', 'AI picks', 'AI 推荐')}
          {!account && <Lock size={15} aria-hidden="true" />}
        </button>
      </div>
      {edit && (
        <div className="panel card">
          <Preferences
            user={r}
            update={(patch) =>
              update({
                ...patch,
                ...(patch.hours
                  ? { hours: Math.min(patch.hours, (1440 - r.startMinute) / 60) }
                  : {}),
              })
            }
          />
        </div>
      )}
      <div className="workbench">
        <div className="atlas">
          <div className="trip-search">
            <label className="field">
              <Search size={20} />
              <input
                ref={field}
                type="search"
                value={query}
                onChange={(e) => search(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') closeSearch();
                }}
                placeholder={
                  replace
                    ? t('Tìm điểm thay thế', 'Find a replacement', '搜索替代地点')
                    : t(
                        'Tìm địa điểm, quán ăn, đường phố…',
                        'Search for a stop to add',
                        '搜索添加地点',
                      )
                }
              />
            </label>
            {(query.trim() || replace) && (
              <div className="search-results">
                <div className="row">
                  <b>
                    {replace
                      ? t('Đổi ', 'Replace ', '替换') + rows[replaceIndex]?.name
                      : t('Thêm địa điểm', 'Add a stop', '添加地点')}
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
                        {p.address}
                        {!p.point && ' · ' + t('Chưa có tọa độ', 'No coordinates', '无坐标')}
                      </small>
                    </span>
                    {replace ? <ArrowLeftRight size={18} /> : <Plus size={18} />}
                  </button>
                ))}
                {!results.length && (
                  <p>{t('Không tìm thấy điểm mới.', 'No new matches.', '无新结果。')}</p>
                )}
              </div>
            )}
          </div>
          <PlacesMap
            rows={
              rows.length
                ? rows
                : catalog
                    .filter((p) => !!p.point)
                    .sort(
                      (a, b) =>
                        distance(a.point!, origin) +
                        (a.image ? 0 : 0.65) -
                        (distance(b.point!, origin) + (b.image ? 0 : 0.65)),
                    )
            }
            route={!!rows.length}
            target={target}
            append={appendStop}
            paths={road.paths}
            replace={rows.length ? swapStop : undefined}
          />
          <div className="origin">
            <button className="plain" onClick={locate}>
              <Navigation size={15} />
              {origin === spot
                ? t('Vị trí của tôi', 'My location', '我的位置')
                : t('Mốc Bến Thành · Định vị', 'Bến Thành · Locate me', '滨城市场 · 定位')}
            </button>
            {rows.length > 1 && (
              <small className="road-summary" role="status">
                {road.loading ? (
                  t('Đang tìm đường…', 'Finding route…', '正在规划路线…')
                ) : road.failed ? (
                  <>
                    {' '}
                    <button className="plain" onClick={road.retry}>
                      {t('Thử lại', 'Retry route', '重新加载路线')}
                    </button>
                    {directions && (
                      <a href={directions} target="_blank" rel="noreferrer">
                        Google Maps ↗
                      </a>
                    )}
                  </>
                ) : road.partial ? (
                  t('Thiếu tọa độ ở một số chặng', 'Missing stop coordinates', '部分地点缺少坐标')
                ) : (
                  <>
                    <strong>
                      {Object.values(road.legs)
                        .reduce((sum, l) => sum + l.km, 0)
                        .toFixed(1)}{' '}
                      km
                    </strong>{' '}
                    ·{' '}
                    {carPreview
                      ? t('Tham khảo đường ô tô', 'Car route preview', '驾车路线参考')
                      : r.transport === 0
                        ? t('Đi bộ giữa các điểm', 'Walk between stops', '站间步行')
                        : t('Ô tô giữa các điểm', 'Drive between stops', '站间驾车')}
                  </>
                )}
              </small>
            )}
          </div>
          {spot && origin !== spot && (
            <small>
              {t(
                'Bạn ở ngoài vùng dữ liệu. Lịch ở TP.HCM tính từ Bến Thành.',
                'Outside the city centre. Starting at Bến Thành.',
                '距离较远，从滨城市场出发。',
              )}
            </small>
          )}
        </div>
        <div className="itinerary">
          <div className="route-friend">
            <Companion home profile={r} pose={busy ? 'think' : chat ? 'happy' : 'walk'} />
            <div>
              <h2>
                {rows.length
                  ? rows.length + t(' điểm dừng', ' stops', ' 站')
                  : t('Đi đâu trước?', 'Where to first?', '先去哪？')}
              </h2>
              <small>
                {last
                  ? clock(r.startMinute) +
                    ' – ' +
                    clock(last.finish) +
                    ' · ' +
                    changes +
                    t(' lượt sửa', ' edits left', ' 次修改')
                  : t(
                      'Tìm một điểm hoặc nhờ mình xếp lịch.',
                      'Search or ask me to plan.',
                      '搜索或让我规划。',
                    )}
              </small>
              <button className="plain" onClick={() => setChat(!chat)}>
                <MessageCircle size={16} />
                {chat
                  ? t('Đóng chat', 'Close chat', '关闭聊天')
                  : t('Trò chuyện với ', 'Chat with ', '联系') + r.name}
              </button>
            </div>
          </div>
          {chat && (
            <div className="card panel">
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
          {source && (
            <p role="status" className="route-note">
              {source}
            </p>
          )}
          {!!rows.length && !changes && (
            <button className="secondary" onClick={() => go('passes')}>
              {t('Hết lượt sửa · Xem gói', 'Edit limit · Passes', '查看套餐')}
            </button>
          )}
          {last && last.finish > end && (
            <p role="alert" className="time-warning">
              {t('Vượt giờ kết thúc', 'Over time', '超时')} · {last.finish - end}{' '}
              {t('phút', 'min', '分钟')}
            </p>
          )}
          {schedule.map(({ p, begin, finish, minutes, km, delayed, wait: gap, conflict }, i) => {
            const rule = hoursById[p.id],
              slot = r.slots[p.id];
            return (
              <div className="stop" key={p.id}>
                <small>
                  <MapPin size={13} />{' '}
                  {km !== null
                    ? (carPreview || !road.legs[i] ? '≈ ' : '') + km.toFixed(1) + ' km'
                    : t('Chưa có tọa độ', 'Unknown coordinates', '无坐标')}{' '}
                  · {minutes} {t('phút', 'min', '分钟')}
                  {gap > 0 && ' · ' + t('Chờ ', 'Wait ', '等待') + gap + '′'}
                </small>
                <article className="card">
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
                  <button className="stop-main" onClick={() => show(p.id)}>
                    {p.image ? <img src={p.image} alt="" /> : <MapIcon />}
                    <span>
                      <small>
                        {i + 1} · {labels(t)[p.topic]}
                      </small>
                      <h3>{p.name}</h3>
                      <p>{p.address}</p>
                    </span>
                  </button>
                  <div className="venue-hours">
                    {rule ? (
                      <a href={rule.url} rel="noreferrer" target="_blank">
                        {t('Giờ tham khảo', 'Typical hours', '参考时间')}{' '}
                        {rule.windows.map(([a, b]) => clock(a) + '–' + clock(b)).join(' / ')}
                        {rule.lastEntry
                          ? ' · ' +
                            t('Đón khách đến ', 'Last entry ', '最晚入场') +
                            clock(rule.lastEntry)
                          : ''}{' '}
                        ↗
                      </a>
                    ) : (
                      t('Chưa xác minh giờ đóng cửa', 'Closing time unverified', '关门时间未核实')
                    )}
                  </div>
                  {conflict && (
                    <small className="time-warning">
                      {t(
                        'Ngoài giờ tham quan. Hãy đổi điểm hoặc sửa giờ.',
                        'Outside visiting hours. Replace or reschedule.',
                        '非开放时段，请调整。',
                      )}
                    </small>
                  )}
                  {delayed && (
                    <small className="time-warning">
                      {t('Giờ khả thi', 'Feasible visit', '可行时间')} {clock(begin)}–
                      {clock(finish)}
                    </small>
                  )}
                  {p.point && (
                    <button className="plain see-on-map" onClick={() => focusPoint({ id: p.id })}>
                      <MapIcon size={15} />
                      {t('Xem trên bản đồ', 'Show on map', '在地图上查看')}
                    </button>
                  )}
                  <div className="stop-actions">
                    <button
                      className="plain replace-stop"
                      disabled={!changes}
                      onClick={() => swapStop(p.id)}
                    >
                      <ArrowLeftRight size={15} />
                      {t('Đổi điểm', 'Replace', '替换')}
                    </button>
                    <button
                      className="plain"
                      aria-pressed={r.done.includes(p.id)}
                      onClick={() => toggleDone(p.id, 'journey')}
                    >
                      <Check size={15} />
                      {r.done.includes(p.id)
                        ? t('Đã ghé', 'Visited', '已到访')
                        : t('Đánh dấu', 'Check in', '打卡')}
                    </button>
                    <button
                      disabled={!i || !changes}
                      aria-label={t('Lên', 'Up', '上移')}
                      onClick={() => arrange(i, i - 1)}
                    >
                      <ChevronUp size={18} />
                    </button>
                    <button
                      disabled={i === rows.length - 1 || !changes}
                      aria-label={t('Xuống', 'Down', '下移')}
                      onClick={() => arrange(i, i + 1)}
                    >
                      <ChevronDown size={18} />
                    </button>
                    <button
                      disabled={!changes}
                      aria-label={t('Bỏ điểm', 'Remove', '移除')}
                      onClick={() => change(route.filter((id) => id !== p.id))}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
