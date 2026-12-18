'use client';
import { useDeviceLocation } from './useDeviceLocation';
import CityPaper from './CityPaper';
import SiteFooter from './SiteFooter';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Locale } from '@/lib/types';
import { brand, companionName, translator } from '@/lib/locale-copy';
import { authDestination } from '@/lib/auth-return';
import {
  defaults,
  greet,
  languages,
  profileSchema,
  toggle,
  type Place,
  type Profile,
} from '@/lib/journey';
import {
  Compass,
  Route,
  ScanLine,
  Trophy,
  UserRound,
  Globe2,
  Shirt,
  LoaderCircle,
} from 'lucide-react';
import { Context, post, type Account, type PassOrderSummary } from './session';
import { pageText } from '@/lib/site-copy';
import Film from './Film';
import Brand from './Brand';
import Welcome from './Welcome';
import Flight from './Flight';
const Dashboard = dynamic(() => import('./Dashboard'));
const Admin = dynamic(() => import('./Admin'));
const Guide = dynamic(() => import('./Guide'));
const DressingRoom = dynamic(() => import('./Wardrobe').then((m) => m.DressingRoom));
const Explore = dynamic(() => import('./Explore'));
const Journey = dynamic(() => import('./Journey'));
const Lens = dynamic(() => import('./Lens'));
const Quest = dynamic(() => import('./Quest'));
const ProfileView = dynamic(() => import('./Profile'));
const Detail = dynamic(() => import('./Detail'));
const valid = [
  'explore',
  'journey',
  'lens',
  'quest',
  'profile',
  'dashboard',
  'admin',
  'auth/login',
  'auth/register',
  'passes',
  'group',
];
const key = 'tv:guest:2';
function localizedProfile(profile: Profile, lang: Locale): Profile {
  return {
    ...profile,
    lang,
    name: companionName(profile.name, profile.lang, lang),
    address: profile.address === greet(profile.lang) ? greet(lang) : profile.address,
  };
}
const read = () => {
  try {
    return profileSchema.safeParse(JSON.parse(localStorage.getItem(key) || 'null')).data;
  } catch {
    return undefined;
  }
};
export default function TravelApp({
  initial,
  initialAccount,
}: {
  initial: { lang: Locale; path: string };
  initialAccount?: Account;
}) {
  const [user, setUser] = useState(() => defaults(initial.lang)),
    [page, setPage] = useState(initial.path || 'boot'),
    [catalog, setCatalog] = useState<Place[]>([]),
    [account, setAccount] = useState<Account | null>(null),
    [copy, setCopy] = useState<import('@/lib/editorial').CopyEdits>({}),
    [ready, setReady] = useState(false),
    [error, setError] = useState(false),
    [step, setStep] = useState(0),
    [message, notice] = useState(''),
    [sync, setSync] = useState(''),
    [detail, show] = useState(''),
    [overlay, setOverlay] = useState<'guide' | 'wardrobe' | null>(null);
  const saves = useRef(Promise.resolve());
  const flushSave = useRef<(() => void) | null>(null);
  const [loaded, setLoaded] = useState(false);
  const savedProfile = useRef<string | undefined>(undefined);
  const previous = useRef('journey'),
    beforeFilm = useRef('welcome'),
    t = translator(user.lang);
  const update = (change: Partial<Profile>) => setUser((u) => ({ ...u, ...change }));
  const onboarding = page === 'welcome' || page === 'film';
  const latestState = useRef({ user, account, ready, onboarding });
  const authPage = page === 'auth/login' || page === 'auth/register';
  const protectedPage = page === 'dashboard' || page === 'admin';
  const adminPage = page === 'admin';
  const active = ready && !onboarding && !authPage && page !== 'boot';
  const gps = useDeviceLocation(
    active && (!!detail || ['explore', 'journey', 'lens'].includes(page)),
    t,
    notice,
  );
  function go(dest: string, search = '') {
    setOverlay(null);
    if (dest !== page) previous.current = page;
    show('');
    setPage(dest);
    window.history.pushState({ page: dest }, '', '/' + user.lang + '/' + dest + search);
    window.scrollTo(0, 0);
  }
  function start(n: number) {
    setStep(n);
    go('welcome');
  }
  function replay() {
    beforeFilm.current = page === 'film' ? 'welcome' : page;
    setPage('film');
    window.scrollTo(0, 0);
  }
  function login() {
    if (authPage) return;
    const path = detail ? 'places/' + detail : page === 'profile' ? 'dashboard' : page;
    const next = authDestination(user.lang, '/' + user.lang + '/' + path);
    go('auth/login', '?' + new URLSearchParams({ next }));
  }
  useEffect(() => {
    let live = true;
    const guest = read();
    const path = initial.path,
      fromLink = location.pathname.length > 1;
    const local = guest
      ? localizedProfile(guest, fromLink ? initial.lang : guest.lang)
      : defaults(initial.lang);
    setUser(local);
    const begin = (r: Profile) => {
      if (!live) return;
      const dest =
        valid.includes(path) || path === 'welcome'
          ? path
          : path.startsWith('places/')
            ? 'explore'
            : r.complete
              ? 'journey'
              : 'welcome';
      let intro = !path;
      if (intro) {
        try {
          const key = 'tv:intro:scroll-v1';
          intro = sessionStorage.getItem(key) !== 'seen';
          if (intro) sessionStorage.setItem(key, 'seen');
        } catch {
          /* Browsing with storage disabled still allows the intro. */
        }
      }
      beforeFilm.current = dest;
      if (path.startsWith('places/')) show(path.split('/')[1]);
      window.history.replaceState({ page: dest }, '', location.href);
      setPage(intro ? 'film' : dest);
      setReady(true);
    };
    const accountRequest = initialAccount
      ? Promise.resolve(initialAccount)
      : fetch('/api/account', { signal: AbortSignal.timeout(6500) }).then((r) => r.json());
    accountRequest
      .then((a) => {
        if (!live) return;
        const r =
          a.email && a.profile
            ? localizedProfile(a.profile, fromLink ? initial.lang : a.profile.lang)
            : local;
        if (a.email) {
          savedProfile.current = JSON.stringify(a.profile);
          setAccount(a);
          setUser(r);
        }
        begin(r);
      })
      .catch(() => begin(local));
    function pop() {
      setOverlay(null);
      show('');
      setPage(window.history.state?.page || 'journey');
    }
    window.addEventListener('popstate', pop);
    return () => {
      live = false;
      window.removeEventListener('popstate', pop);
    };
  }, [initial, initialAccount]);
  const needIntro = ready && !loaded && (onboarding || authPage);
  useEffect(() => {
    if (!needIntro) return;
    // Keep the initial render independent of editorial storage and the full directory.
    const controller = new AbortController();
    fetch('/api/places?intro=1', { signal: controller.signal, priority: 'low' })
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        if (!controller.signal.aborted && !Array.isArray(data)) setCopy(data);
      })
      .catch(() => {
        /* local strings stay available offline */
      });
    return () => controller.abort();
  }, [needIntro]);
  useEffect(() => {
    if (!active || adminPage || loaded || error) return;
    const ac = new AbortController();
    fetch('/api/places?edition=1', { signal: ac.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => {
        if (ac.signal.aborted) return;
        setLoaded(true);
        if (Array.isArray(data)) setCatalog(data);
        else {
          setCatalog(data.places);
          setCopy(data.copy);
        }
      })
      .catch(() => {
        if (!ac.signal.aborted) setError(true);
      });
    return () => ac.abort();
  }, [active, adminPage, loaded, error]);
  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = user.lang;
    document.title = brand(user.lang);
    document.cookie = 'tv-locale=' + user.lang + '; SameSite=Lax; Path=/; Max-Age=31536000';
    if (!user.name.trim() || !user.address.trim()) return;
    if (!account) {
      try {
        localStorage.setItem(key, JSON.stringify(user));
      } catch {
        setSync('device');
      }
      return;
    }
    if (onboarding) return;
    const snapshot = JSON.stringify(user);
    let current = true;
    // Compare after any earlier write finishes. Reverting a change during a slow
    // save must persist the reverted profile too.
    const enqueue = () => {
      clearTimeout(timer);
      flushSave.current = null;
      saves.current = saves.current.then(async () => {
        if (!current) return;
        if (savedProfile.current === snapshot) {
          setSync('ok');
          return;
        }
        setSync('saving');
        try {
          const result = await post('account', { action: 'save', profile: user });
          savedProfile.current = result?.stored === false ? undefined : snapshot;
          if (current) {
            setSync(result?.stored === false ? 'partial' : 'ok');
            if (typeof result?.stored === 'boolean')
              setAccount((a) => (a && a.stored !== result.stored ? { ...a, stored: result.stored } : a));
          }
        } catch {
          if (current) setSync('failed');
        }
      });
    };
    const timer = setTimeout(enqueue, 300);
    flushSave.current = enqueue;
    return () => {
      current = false;
      flushSave.current = null;
      clearTimeout(timer);
    };
  }, [user, account, ready, onboarding]);
  useEffect(() => {
    latestState.current = { user, account, ready, onboarding };
  }, [user, account, ready, onboarding]);
  useEffect(() => {
    const flushOnLeave = () => {
      const {
        user: currentUser,
        account: currentAccount,
        ready: isReady,
        onboarding: inIntro,
      } = latestState.current;
      if (!isReady || !currentAccount || inIntro) return;
      if (!currentUser.name.trim() || !currentUser.address.trim()) return;
      const snapshot = JSON.stringify(currentUser);
      if (savedProfile.current === snapshot) return;
      savedProfile.current = snapshot;
      void fetch('/api/account', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save', profile: currentUser }),
      }).catch(() => {
        /* best effort flush when leaving */
      });
    };
    const onVis = () => {
      if (document.visibilityState === 'hidden') flushOnLeave();
    };
    window.addEventListener('pagehide', flushOnLeave);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('pagehide', flushOnLeave);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => notice(''), 3400);
    return () => clearTimeout(id);
  }, [message]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') show('');
    };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  function add(id: string) {
    if (!catalog.some((p) => p.id === id)) {
      notice(t('Địa điểm không còn trong danh bạ.', 'This place is no longer in the directory.', '此地点已不在目录中。'));
      return;
    }
    if (user.route.includes(id)) {
      show('');
      go('journey');
      return;
    }
    if (user.route.length >= 20) {
      notice(t('Tối đa 20 điểm mỗi hành trình.', 'Up to 20 stops per trip.', '最多20个地点。'));
      return;
    }
    update({
      route: [...user.route, id],
      routeSource: user.routeSource === 'ai' || user.routeSource === 'edited' ||
        (!user.routeSource && user.mapView === 'suggested') ? 'edited' : 'manual',
    });
    show('');
    if (page !== 'journey') go('journey');
  }
  function save(id: string) {
    if (!account) {
      login();
      return;
    }
    if (user.saved.length >= 160 && !user.saved.includes(id))
      return notice(t('Danh sách đã đầy', 'List is full', '清单已满'));
    const nextSaved = toggle(user.saved, id);
    const saved = nextSaved.includes(id);
    update({ saved: nextSaved });
    // Activity mutations modify server metadata too. Serialize them with
    // full-profile saves; an older activity request must not overwrite a new route.
    saves.current = saves.current.then(async () => {
      try {
        await post('activity', { action: 'save_place', place_id: id, saved });
      } catch {
        // The queued full profile save still persists the latest desired state.
      } finally {
        savedProfile.current = undefined;
      }
    });
  }
  function toggleDone(id: string, source: 'map' | 'journey' | 'detail' | 'quest' = 'map') {
    const wasVisited = user.done.includes(id);
    if (!wasVisited && user.done.length >= 160) {
      notice(t('Danh sách đã đầy', 'List is full', '清单已满'));
      return;
    }
    const nextVisited = !wasVisited;
    const nextDone = nextVisited
      ? [...user.done, id].slice(0, 160)
      : user.done.filter((x) => x !== id);
    const nextUser = { ...user, done: nextDone };
    update({ done: nextDone });
    if (!account) {
      try {
        localStorage.setItem(key, JSON.stringify(nextUser));
      } catch {
        setSync('device');
      }
      notice(
        nextVisited
          ? t(
              'Đã lưu dấu đã ghé trên thiết bị.',
              'Saved check-in on this device.',
              '已保存打卡记录。',
            )
          : t('Đã bỏ đánh dấu đã ghé.', 'Removed check-in.', '已取消打卡。'),
      );
      return;
    }
    setSync('saving');
    saves.current = saves.current.then(async () => {
      try {
        await post('activity', { action: 'checkin', place_id: id, visited: nextVisited, source });
        notice(
          nextVisited
            ? t('Đã lưu đánh dấu đã ghé.', 'Check-in saved.', '打卡已保存。')
            : t('Đã bỏ đánh dấu đã ghé.', 'Removed check-in.', '已取消打卡。'),
        );
      } catch {
        // Keep the requested check-in; the full profile save below is authoritative
        // and can restore it if the individual activity request failed.
        notice(
          t(
            'Đang thử đồng bộ đánh dấu qua hồ sơ.',
            'Retrying check-in through your profile.',
            '正在通过个人档案重试同步打卡。',
          ),
        );
      } finally {
        // The activity response only confirms that mutation, never the whole route snapshot.
        savedProfile.current = undefined;
      }
    });
  }
  function recordOrder(order: PassOrderSummary) {
    setAccount((a) =>
      a ? { ...a, orders: [order, ...(a.orders ?? []).filter((o) => o.id !== order.id)] } : a,
    );
  }
  async function logout() {
    try {
      flushSave.current?.();
      await saves.current;
      await post('account', { action: 'logout' });
      savedProfile.current = undefined;
      gps.clearLocation();
      setAccount(null);
      setUser(localizedProfile(read() || defaults(user.lang), user.lang));
      setSync('');
      go('explore');
    } catch {
      notice(t('Chưa thể đăng xuất', 'Could not sign out', '暂时无法退出'));
    }
  }
  const titles = { ...pageText(t), ...copy[user.lang + '.pages'] };
  const nav = [
    ['journey', t('Hành trình', 'Journey', '行程'), Route],
    ['explore', t('Khám phá', 'Explore', '探索'), Compass],
    ['lens', titles.lens, ScanLine],
    ['quest', t('Thử thách', 'Quests', '挑战'), Trophy],
    ['profile', t('Cá nhân', 'Profile', '我的'), UserRound],
  ] as const;
  if (!ready)
    return (
      <div className="loading">
        <Brand lang={user.lang} />
      </div>
    );
  if (page === 'film')
    return (
      <Film
        titles={titles}
        lang={user.lang}
        end={() => {
          window.scrollTo({ top: 0, behavior: 'instant' });
          setPage(beforeFilm.current);
          window.history.replaceState({ page: beforeFilm.current }, '', location.href);
        }}
      />
    );
  if (page === 'welcome')
    return (
      <>
        <Welcome
          edits={copy[user.lang + '.welcome']}
          user={user}
          update={update}
          start={step}
          onFinish={() => {
            update({ complete: true });
            go('journey');
          }}
        />
        <SiteFooter lang={user.lang} tagline={titles.footer} />
      </>
    );
  return (
    <Context.Provider
      value={{
        user,
        titles,
        text: (section, key, fallback) => copy[user.lang + '.' + section]?.[key] ?? fallback,
        refreshContent: () => {
          setError(false);
          setLoaded(false);
          setCatalog([]);
        },
        update,
        catalog,
        account,
        t,
        go,
        page,
        ...gps,
        show,
        notice,
        login,
        replay,
        start,
        dress: () => setOverlay('wardrobe'),
        askGuide: () => setOverlay('guide'),
        save,
        toggleDone,
        recordOrder,
        add,
        back: () => go(previous.current.startsWith('auth') ? 'explore' : previous.current),
        logout,
        sync,
      }}
    >
      <div className="travel" data-page={page}>
        <CityPaper />
        <header className="top">
          <div className="nav-wrap">
            <button onClick={() => go('journey')}>
              <Brand lang={user.lang} />
            </button>
            <nav aria-label={t('Điều hướng chính', 'Main navigation', '主导航')}>
              {nav.map(([path, label, Icon]) => (
                <button
                  key={path}
                  className={'to-' + path}
                  aria-current={page === path ? 'page' : undefined}
                  onClick={() => go(path)}
                >
                  <Icon size={20} />
                  {label}
                </button>
              ))}
            </nav>
            <div className="tools">
              {!protectedPage && !authPage && (
                <button
                  type="button"
                  className="closet-shortcut"
                  onClick={() => setOverlay('wardrobe')}
                  title={t('Tủ đồ của ', 'Dress up ', '衣橱 · ') + user.name}
                  aria-label={t('Tủ đồ của ', 'Dress up ', '衣橱 · ') + user.name}
                >
                  <Shirt size={19} />
                  <span>{t('Tủ đồ', 'Wardrobe', '衣橱')}</span>
                </button>
              )}
              <label className="language-switch">
                <Globe2 size={18} />
                {user.lang.toUpperCase()}
                <select
                  aria-label={t('Ngôn ngữ', 'Language', '语言')}
                  value={user.lang}
                  onChange={(e) => {
                    const lang = e.target.value as Locale;
                    update(localizedProfile(user, lang));
                    history.replaceState(
                      { page },
                      '',
                      '/' + lang + '/' + page + (authPage ? location.search : ''),
                    );
                  }}
                >
                  {languages.map(([l, n]) => (
                    <option key={l} value={l}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="pill"
                aria-label={account ? t('Tổng quan', 'Dashboard', '概览') : undefined}
                onClick={() => go(account ? (account.admin ? 'admin' : 'dashboard') : 'auth/login')}
              >
                {account ? <UserRound size={17} /> : t('Đăng nhập', 'Sign in', '登录')}
              </button>
            </div>
          </div>
        </header>
        <main className="wrap" key={page}>
          {protectedPage && (!account || (page === 'admin' && !account.admin)) ? (
            <div className="stack">
              <h1>
                {account
                  ? t('Bạn không có quyền quản trị', 'Admin access required', '需要管理员权限')
                  : t('Vui lòng đăng nhập', 'Sign in to continue', '请登录')}
              </h1>
              <button className="primary" onClick={() => (account ? go('dashboard') : login())}>
                {account ? t('Tổng quan', 'Dashboard', '概览') : t('Đăng nhập', 'Sign in', '登录')}
              </button>
            </div>
          ) : page === 'admin' ? (
            <Admin />
          ) : authPage ? (
            <ProfileView key={page} />
          ) : error ? (
            <button className="secondary" onClick={() => setError(false)}>
              {t('Tải lại danh bạ', 'Reload directory', '重新加载')}
            </button>
          ) : !loaded ? (
            <div className="loading">
              <LoaderCircle className="spin" />
            </div>
          ) : page === 'dashboard' ? (
            <Dashboard />
          ) : page === 'explore' ? (
            <Explore />
          ) : page === 'journey' ? (
            <Journey />
          ) : page === 'lens' ? (
            <Lens />
          ) : page === 'quest' ? (
            <Quest />
          ) : (
            <ProfileView key={page} />
          )}
        </main>
        <SiteFooter lang={user.lang} tagline={titles.footer} />
        {active &&
          !protectedPage &&
          page !== 'lens' &&
          user.motion !== 'hidden' &&
          catalog.length > 0 && (
            <Flight
              user={user}
              page={page}
              tools={{
                update,
                ask: () => setOverlay('guide'),
                dress: () => setOverlay('wardrobe'),
              }}
            />
          )}
        {overlay === 'guide' && <Guide close={() => setOverlay(null)} />}
        {overlay === 'wardrobe' && (
          <DressingRoom user={user} update={update} close={() => setOverlay(null)} />
        )}
        {detail && catalog.length > 0 && <Detail key={detail + user.lang} id={detail} />}
        {message && (
          <div role="status" className="toast">
            {message}
          </div>
        )}
      </div>
    </Context.Provider>
  );
}
