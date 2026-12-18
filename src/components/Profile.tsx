'use client';
import { useState } from 'react';
import {
  LogOut,
  Plus,
  RotateCcw,
  Users,
  Ticket,
  Settings,
  Shirt,
  ArrowRight,
  Bookmark,
  Check,
  UserRound,
} from 'lucide-react';
import { post, useTrip } from './session';
import { PlaceCard } from './Explore';
import { PlaceImage } from './MapCard';
import { commonGround, matches } from '@/lib/journey';
import { useRoom } from './Room';
import { brand } from '@/lib/locale-copy';
import { authDestination } from '@/lib/auth-return';
import Postmark from './Postmark';
import { passItems } from '@/lib/offers';
import Companion from './Companion';
function SignIn() {
  const { t, go, back, titles, page, account, user } = useTrip();
  const reg = page === 'auth/register';
  const [pending, setPending] = useState<'email' | 'google' | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState(() => new URLSearchParams(location.search).get('error') ?? '');
  const next = authDestination(
    user.lang,
    new URLSearchParams(location.search).get('next') || '/' + user.lang + '/dashboard',
  );
  function showError(e: unknown, fallback: string) {
    if (e instanceof Error && e.message === '429') setError('rateLimit');
    else if (e instanceof Error && e.message === '503') {
      setError('code' in e && e.code === 'googleDisabled' ? 'googleDisabled' : 'config');
    } else setError(fallback);
  }
  async function signInWithGoogle() {
    setPending('google');
    setError('');
    setStatus('');
    try {
      const out = await post('account', { action: 'google', lang: user.lang, next });
      location.assign(out.url);
    } catch (e) {
      showError(e, 'googleStart');
      setPending(null);
    }
  }
  async function send(form: FormData) {
    setPending('email');
    setError('');
    setStatus('');
    try {
      const out = await post('account', {
        email: form.get('email'),
        password: form.get('password'),
        action: reg ? 'register' : 'login',
        lang: user.lang,
        next,
      });
      if (out.confirm) {
        setStatus('confirm');
        return;
      }
      // A full navigation reloads the HTTP-only session after sign-in.
      location.assign(
        out.admin && next === '/' + user.lang + '/dashboard' ? '/' + user.lang + '/admin' : next,
      );
    } catch (e) {
      showError(e, 'email');
    } finally {
      setPending(null);
    }
  }
  const messages: Record<string, string> = {
    cancelled: t(
      'Đã hủy đăng nhập Google. Bạn có thể thử lại.',
      'Google sign-in was cancelled. You can try again.',
      '已取消 Google 登录，请重试。',
    ),
    callback: t(
      'Không thể xác nhận đăng nhập. Hãy mở lại bằng cùng trình duyệt hoặc thử lại.',
      'Could not complete sign-in. Use the same browser or try again.',
      '无法完成登录。请使用同一浏览器或重试。',
    ),
    googleDisabled: t(
      'Đăng nhập Google hiện chưa khả dụng. Bạn có thể dùng email.',
      'Google sign-in is currently unavailable. You can use email.',
      '暂时无法使用 Google 登录，请使用电子邮件。',
    ),
    googleStart: t(
      'Không thể kết nối đăng nhập Google. Hãy thử lại.',
      'Could not start Google sign-in. Please try again.',
      '无法启动 Google 登录，请重试。',
    ),
    config: t('Dịch vụ đăng nhập chưa sẵn sàng.', 'Sign-in is unavailable.', '登录服务暂不可用。'),
    rateLimit: t(
      'Bạn đã thử quá nhiều lần. Hãy thử lại sau.',
      'Too many attempts. Please try again later.',
      '尝试次数过多，请稍后重试。',
    ),
    email: t(
      'Không thể tiếp tục. Hãy kiểm tra email, mật khẩu và trạng thái xác nhận email.',
      'Could not continue. Check your email, password and email confirmation.',
      '无法继续，请检查邮箱、密码以及邮箱验证状态。',
    ),
  };
  if (account)
    return (
      <button className="primary" onClick={() => go('profile')}>
        {account.email}
      </button>
    );
  return (
    <div className="auth-layout">
      <div className="auth-print" aria-hidden="true">
        <Postmark />
      </div>
      <section className="auth card panel">
        <Companion profile={user} pose="wave" />
        <h1>{reg ? titles.register : titles.login}</h1>
        <p>
          {t(
            'Lưu hành trình và diện mạo của ' + user.name + ' để tiếp tục trên thiết bị khác.',
            'Keep your companion and journey across devices.',
            '跨设备同步伙伴及行程。',
          )}
        </p>
        <button
          type="button"
          className="secondary auth-google"
          disabled={pending !== null}
          onClick={signInWithGoogle}
        >
          {pending === 'google'
            ? t('Đang mở Google…', 'Opening Google…', '正在打开 Google…')
            : t('Tiếp tục với Google', 'Continue with Google', '使用 Google 继续')}
        </button>
        <p className="auth-divider">{t('hoặc dùng email', 'or use email', '或使用电子邮件')}</p>
        {Object.hasOwn(messages, error) && <p role="alert">{messages[error]}</p>}
        {status === 'confirm' && (
          <p role="status">
            {t(
              'Hãy mở email xác nhận bằng cùng trình duyệt này.',
              'Open the confirmation email in this browser.',
              '请在此浏览器中打开验证邮件。',
            )}
          </p>
        )}
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            send(new FormData(e.currentTarget));
          }}
        >
          <label>
            Email
            <input type="email" name="email" required autoComplete="email" className="field" />
          </label>
          <label>
            {t('Mật khẩu', 'Password', '密码')}
            <input
              type="password"
              minLength={6}
              maxLength={128}
              name="password"
              required
              autoComplete={reg ? 'new-password' : 'current-password'}
              className="field"
            />
          </label>
          <button className="primary" disabled={pending !== null}>
            {pending === 'email'
              ? '…'
              : reg
                ? t('Đăng ký', 'Sign up', '注册')
                : t('Đăng nhập', 'Sign in', '登录')}{' '}
            <ArrowRight size={17} />
          </button>
        </form>
        <div className="row">
          <button className="plain" onClick={back}>
            {t('Quay lại', 'Back', '返回')}
          </button>
          <button
            className="plain"
            onClick={() =>
              go(reg ? 'auth/login' : 'auth/register', '?' + new URLSearchParams({ next }))
            }
          >
            {reg
              ? t('Đăng nhập', 'Sign in', '登录')
              : t('Tạo tài khoản', 'Create account', '创建账号')}
          </button>
        </div>
      </section>
    </div>
  );
}
function Passes() {
  const { t, go, user, titles, text: field, notice, account, login, recordOrder } = useTrip();
  const [busyPass, setBusyPass] = useState<'wanderer' | 'crew' | null>(null);
  const orders = account?.orders ?? [];
  async function orderPass(code: 'wanderer' | 'crew', name: string, cost: string, period: string) {
    if (!account) {
      login();
      return;
    }
    setBusyPass(code);
    try {
      const res = (await post('activity', { action: 'order_pass', pass_code: code })) as {
        order?: import('./session').PassOrderSummary;
      };
      if (res.order) recordOrder(res.order);
      notice(
        t(
          `Đã tạo đăng ký gói ${name} ($${cost}${period}) trên hệ thống.`,
          `Recorded ${name} pass request ($${cost}${period}).`,
          `已记录 ${name}（$${cost}${period}）套餐订单。`,
        ),
      );
    } catch {
      notice(
        t(
          'Chưa lưu được đơn gói. Vui lòng thử lại.',
          'Could not save pass request. Please retry.',
          '未能保存套餐订单，请重试。',
        ),
      );
    } finally {
      setBusyPass(null);
    }
  }
  return (
    <div className="stack">
      <header className="edition-head">
        <em>Thám Văn · SaiGonPass</em>
        <h1>{titles.passes}</h1>
      </header>
      <p>
        {t(
          'Đăng ký gói được lưu trực tiếp vào hồ sơ tài khoản của bạn.',
          'Pass requests are recorded directly in your account profile.',
          '套餐预订会直接保存到您的账户记录中。',
        )}
      </p>
      <div className="tickets">
        {passItems(t).map(([title, price, text], i) => {
          const name = field('passes', i + '.title', title);
          const cost = field('passes', i + '.price', price);
          const copy = field('passes', i + '.description', text);
          const bullets = copy
            .split('·')
            .map((part) => part.trim())
            .filter(Boolean);
          const period = i > 0 ? t('/tháng', '/mo', '/月') : '';
          const passCode = i === 1 ? 'wanderer' : i === 2 ? 'crew' : null;
          const existing = passCode
            ? orders.find((o) => o.pass_code === passCode && o.status !== 'cancelled')
            : undefined;
          return (
            <div
              className="card panel pass"
              data-featured={i === 1 ? 'true' : undefined}
              key={title}
            >
              <div className="ticket-stub">
                <div className="ticket-number" aria-hidden="true">
                  SGN / 0{i + 1}
                </div>
                <Companion
                  profile={user}
                  home={i === 0}
                  pose={i === 0 ? 'walk' : i === 1 ? 'fly' : 'flag'}
                />
              </div>
              <div className="ticket-copy">
                <h2>{name}</h2>
                {bullets.length > 1 ? (
                  <ul className="ticket-features">
                    {bullets.map((item) => (
                      <li key={item}>
                        <Check size={15} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>{copy}</p>
                )}
              </div>
              <div className="ticket-fare">
                <b>
                  ${cost}
                  {period}
                </b>
                {i === 0 ? (
                  <button type="button" className="secondary" onClick={() => go('journey')}>
                    {t('Gói hiện tại', 'Current pass', '当前套餐')}
                  </button>
                ) : passCode && existing ? (
                  <button type="button" className="secondary" disabled>
                    {existing.status === 'active'
                      ? t('Đang kích hoạt', 'Active pass', '已激活')
                      : t('Đã đăng ký · Chờ duyệt', 'Requested · Pending', '已预订 · 待处理')}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="primary"
                    disabled={busyPass === passCode}
                    onClick={() => passCode && void orderPass(passCode, name, cost, period)}
                  >
                    {busyPass === passCode
                      ? t('Đang lưu…', 'Saving…', '保存中…')
                      : t('Mua ngay', 'Buy now', '立即购买')}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
function Group() {
  const { t, user: r, catalog, titles, update, go } = useTrip(),
    [manual, set] = useState<string[][]>([r.saved, []]),
    [index, choose] = useState(0),
    [query, search] = useState('');
  const { room, controls, vote: voteOnline } = useRoom();
  const ballots = room ? room.votes.map((b) => b.ids) : manual;
  const who = room ? room.votes.findIndex((b) => b.self) : index;
  const ranked = commonGround(ballots, catalog);
  const places = catalog
    .filter((p) => (query ? matches(p, query) : ballots[who].includes(p.id) || p.image))
    .sort((a, b) => Number(ballots[who].includes(b.id)) - Number(ballots[who].includes(a.id)))
    .slice(0, Math.max(ballots[who].length + 4, 10));
  function vote(id: string) {
    if (room) {
      voteOnline(id);
      return;
    }
    set(
      ballots.map((row, i) =>
        i !== who ? row : row.includes(id) ? row.filter((x) => x !== id) : [...row, id],
      ),
    );
  }
  const shared = ranked
    .slice(0, Math.max(ballots.length, 7))
    .map((id) => catalog.find((p) => p.id === id)!)
    .filter(Boolean);
  return (
    <div className="stack">
      <div className="row group-title">
        <header className="edition-head">
          <em>{t('Hẹn nhau ở Sài Gòn', 'Meet in Saigon', '相约西贡')}</em>
          <h1>{titles.group}</h1>
        </header>
        <Companion profile={r} home pose="map" />
      </div>
      {controls}
      {!room && (
        <p>
          {t(
            'Bản dùng thử trên cùng thiết bị. Chuyền máy cho từng người chọn điểm yêu thích. Phiếu bầu chỉ giữ khi mở trang này.',
            'Shared-device preview. Pass the screen around to vote. Ballots last until you leave this page.',
            '同一设备体验。请轮流选择地点，离开页面后票数将清空。',
          )}
        </p>
      )}
      <div className="two-col">
        <div className="panel card">
          <div className="chips">
            {ballots.map((_, i) => (
              <button
                key={i}
                disabled={!!room && i !== who}
                aria-pressed={i === who}
                onClick={() => choose(i)}
              >
                <UserRound size={14} />
                {i + 1}
              </button>
            ))}
            {!room && ballots.length < 5 && (
              <button
                onClick={() => {
                  choose(ballots.length);
                  set([...ballots, []]);
                }}
              >
                +
              </button>
            )}
          </div>
          <input
            className="field"
            placeholder={t('Tìm điểm để bình chọn', 'Search to vote', '搜索并投票')}
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {places.map((p) => (
            <button
              className="row pick"
              key={p.id}
              aria-pressed={ballots[who].includes(p.id)}
              onClick={() => vote(p.id)}
            >
              {p.image && <img src={p.image} alt="" loading="lazy" />}
              <span>
                {p.name}
                <small>{p.area}</small>
              </span>
              {ballots[who].includes(p.id) ? <Check size={18} /> : <Plus size={18} />}
            </button>
          ))}
        </div>
        <div className="panel card">
          <h2>{t('Lựa chọn chung', 'Crew picks', '共同选择')}</h2>
          {shared.length ? (
            shared.map((p) => (
              <button key={p.id} className="row pick" onClick={() => vote(p.id)}>
                {p.name}
                <b>
                  {ballots.filter((v) => v.includes(p.id)).length}/{ballots.length}
                </b>
              </button>
            ))
          ) : (
            <p>{t('Chưa có phiếu bầu.', 'No votes yet.', '暂无投票。')}</p>
          )}
          <button
            className="primary"
            disabled={!shared.length || r.changes >= 3}
            onClick={() => {
              update({
                route: shared.map((p) => p.id),
                slots: {},
                theme: null,
                done: [],
                changes: r.route.length ? r.changes + 1 : 0,
              });
              go('journey');
            }}
          >
            {t('Dùng làm hành trình', 'Use as journey', '应用为行程')}
          </button>
        </div>
      </div>
    </div>
  );
}
export default function Profile() {
  const {
    account,
    page,
    t,
    user: r,
    catalog,
    go,
    login,
    logout,
    titles,
    start,
    replay,
    sync,
    dress,
  } = useTrip();
  if (page.startsWith('auth/')) return <SignIn />;
  if (page === 'passes') return <Passes />;
  if (page === 'group') return <Group />;
  const stops = r.route.flatMap((id) => catalog.find((p) => p.id === id) ?? []);
  const checked = stops.filter((p) => r.done.includes(p.id)).length;
  return (
    <div className="stack">
      {account && (
        <div className="row">
          <button className="plain" onClick={() => go('dashboard')}>
            {t('Tổng quan của tôi', 'My dashboard', '我的概览')} <ArrowRight size={17} />
          </button>
          {account.admin && (
            <button className="plain" onClick={() => go('admin')}>
              Quản trị <ArrowRight size={17} />
            </button>
          )}
        </div>
      )}
      <header className="edition-head">
        <em>{t('Sổ tay của bạn', 'Your travel diary', '你的旅行日志')}</em>
        <h1>{titles.passport}</h1>
      </header>
      <div className="two-col">
        <div className="card panel passport">
          <Postmark />
          <div className="passport-code">
            {r.country} <ArrowRight size={18} /> SGN
          </div>
          <Companion profile={r} home />
          <h2>{r.name === brand(r.lang) ? r.name : r.name + ' · ' + brand(r.lang)}</h2>
          <p>
            {new Intl.DisplayNames([r.lang], { type: 'region' }).of(r.country)} ·{' '}
            {account?.email || t('Khách', 'Guest', '访客')}
          </p>
          <small>
            {account
              ? sync === 'failed'
                ? t('Không thể đồng bộ', 'Sync failed', '同步失败')
                : sync === 'partial'
                  ? t('Đã lưu hồ sơ, đồng bộ chưa hoàn tất', 'Profile saved, sync incomplete', '已保存档案，同步未完成')
                : sync === 'saving'
                  ? t('Đang lưu…', 'Saving…', '保存中…')
                  : t('Hồ sơ trực tuyến', 'Online profile', '在线档案')
              : t('Hồ sơ trên thiết bị này', 'Device profile', '本地档案')}
          </small>
          <button className="primary" onClick={() => (account ? logout() : login())}>
            {account ? (
              <>
                <LogOut size={16} />
                {t('Đăng xuất', 'Sign out', '退出')}
              </>
            ) : (
              t('Đăng nhập', 'Sign in', '登录')
            )}
          </button>
        </div>
        <div className="stack">
          <div className="stats card">
            <div>
              <b>{r.route.length ? 0 : 1}</b>
              <small>{t('Lượt Dẫn Lối', 'Journey Credits', '行程次数')}</small>
            </div>
            <div>
              <b>{r.quiz.length * 15}</b>
              <small>{t('Dấu Ấn thử nghiệm', 'Pilot Marks', '体验印记')}</small>
            </div>
            <div>
              <b>{r.saved.length}</b>
              <small>{t('Đã lưu', 'Saved', '收藏')}</small>
            </div>
          </div>
          <section className="card panel">
            {(
              [
                [Shirt, t('Tủ đồ và chuyển động', 'Looks and motion', '衣橱与动作'), dress],
                [Settings, t('Chỉnh hồ sơ', 'Edit profile', '编辑档案'), () => start(0)],
                [Users, t('Điểm Giao Thoa', 'Common Ground', '共同兴趣'), () => go('group')],
                [Ticket, t('Gói khám phá', 'Passes', '探索卡'), () => go('passes')],
                [RotateCcw, t('Xem lại đoạn mở đầu', 'Replay opening film', '重播开场'), replay],
              ] as const
            ).map(([Icon, label, action]) => (
              <button key={label} className="row pick" onClick={action}>
                <Icon size={19} />
                {label}
                <ArrowRight size={17} />
              </button>
            ))}
          </section>
        </div>
      </div>
      {stops.length > 0 && (
        <section className="stamp-book">
          <header>
            <h2>
              {t('Dấu chân trên hành trình', 'Journey stamps', '旅途印章')}{' '}
              <span>
                {checked}/{stops.length}
              </span>
            </h2>
            <button className="plain" onClick={() => go('journey')}>
              {t('Xem hành trình', 'View journey', '查看行程')} <ArrowRight size={17} />
            </button>
          </header>
          <ol>
            {stops.map((p, i) => (
              <li key={p.id} data-visited={r.done.includes(p.id)}>
                <PlaceImage place={p} />
                <span>
                  {r.done.includes(p.id) ? (
                    <>
                      <Check size={14} />
                      {t('Đã ghé', 'Visited', '已到访')}
                    </>
                  ) : (
                    String(i + 1).padStart(2, '0')
                  )}
                </span>
                <strong>{p.name}</strong>
              </li>
            ))}
          </ol>
        </section>
      )}
      <h2>
        <Bookmark /> {t('Địa điểm đã lưu', 'Saved places', '收藏地点')}
      </h2>
      {account && r.saved.length ? (
        <div className="grid">
          {catalog
            .filter((p) => r.saved.includes(p.id))
            .map((p) => (
              <PlaceCard key={p.id} p={p} />
            ))}
        </div>
      ) : (
        <button className="secondary" onClick={() => (account ? go('explore') : login())}>
          {account
            ? t('Khám phá địa điểm', 'Find places', '探索地点')
            : t('Đăng nhập để lưu địa điểm', 'Sign in to save places', '登录以收藏地点')}
        </button>
      )}
    </div>
  );
}
