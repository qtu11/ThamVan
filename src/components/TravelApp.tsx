'use client';
import { useDeviceLocation } from './useDeviceLocation';
import CityPaper from './CityPaper';
import SiteFooter from './SiteFooter';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Locale } from '@/lib/types';
import { brand, translator } from '@/lib/locale-copy';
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
import { Compass, Route, ScanLine, Trophy, UserRound, Globe2, LoaderCircle } from 'lucide-react';
import { Context, post, type Account } from './session';
import Film from './Film';
import Brand from './Brand';
import Welcome from './Welcome';
import Flight from './Flight';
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
  'auth/login',
  'auth/register',
  'passes',
  'group',
];
const key = 'tv:guest:2';
const read = () => {
  try {
    return profileSchema.safeParse(JSON.parse(localStorage.getItem(key) || 'null')).data;
  } catch {
    return undefined;
  }
};
export default function TravelApp({ initial }: { initial: { lang: Locale; path: string } }) {
  const [user, setUser] = useState(() => defaults(initial.lang)),
    [page, setPage] = useState(initial.path || 'boot'),
    [catalog, setCatalog] = useState<Place[]>([]),
    [account, setAccount] = useState<Account | null>(null),
    [ready, setReady] = useState(false),
    [error, setError] = useState(false),
    [step, setStep] = useState(0),
    [message, notice] = useState(''),
    [sync, setSync] = useState(''),
    [detail, show] = useState(''),
    [overlay, setOverlay] = useState<'guide' | 'wardrobe' | null>(null);
  const saves = useRef(Promise.resolve());
  const previous = useRef('journey'),
    beforeFilm = useRef('welcome'),
    t = translator(user.lang);
  const update = (change: Partial<Profile>) => setUser((u) => ({ ...u, ...change }));
  const onboarding = page === 'welcome' || page === 'film';
  const authPage = page === 'auth/login' || page === 'auth/register';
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
    const path = detail ? 'places/' + detail : page;
    const next = authDestination(user.lang, '/' + user.lang + '/' + path);
    go('auth/login', '?' + new URLSearchParams({ next }));
  }
  useEffect(() => {
    let live = true;
    const guest = read();
    const path = initial.path,
      fromLink = location.pathname.length > 1;
    const local = guest
      ? { ...guest, lang: fromLink ? initial.lang : guest.lang }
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
    fetch('/api/account', { signal: AbortSignal.timeout(4500) })
      .then((r) => r.json())
      .then((a) => {
        if (!live) return;
        const r =
          a.email && a.profile
            ? { ...a.profile, lang: fromLink ? initial.lang : a.profile.lang }
            : local;
        if (a.email) {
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
  }, [initial]);
  useEffect(() => {
    if (!active || catalog.length || error) return;
    const ac = new AbortController();
    fetch('/api/places', { signal: ac.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(setCatalog)
      .catch(() => {
        if (!ac.signal.aborted) setError(true);
      });
    return () => ac.abort();
  }, [active, catalog.length, error]);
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
    if (JSON.stringify(user) === JSON.stringify(account.profile) && !sync) return;
    let current = true;
    const timer = setTimeout(() => {
      setSync('saving');
      saves.current = saves.current.then(async () => {
        if (!current) return;
        try {
          await post('account', { action: 'save', profile: user });
          if (current) setSync('ok');
        } catch {
          if (current) setSync('failed');
        }
      });
    }, 350);
    return () => {
      current = false;
      clearTimeout(timer);
    };
    // Only schedule writes for actual changes, never a sync status update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, account, ready, onboarding]);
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
    if (user.route.includes(id)) {
      show('');
      go('journey');
      return;
    }
    if (user.route.length >= 14) {
      notice(t('Tối đa 14 điểm mỗi hành trình.', 'Up to 14 stops per trip.', '最多14个地点。'));
      return;
    }
    update({
      route: [...user.route, id],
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
    update({ saved: toggle(user.saved, id) });
  }
  async function logout() {
    try {
      await post('account', { action: 'logout' });
      gps.clearLocation();
      setAccount(null);
      setUser(read() || defaults(user.lang));
      setSync('');
      go('explore');
    } catch {
      notice(t('Chưa thể đăng xuất', 'Could not sign out', '暂时无法退出'));
    }
  }
  const nav = [
    ['journey', t('Hành trình', 'Journey', '行程'), Route],
    ['explore', t('Khám phá', 'Explore', '探索'), Compass],
    ['lens', 'Lens', ScanLine],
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
          user={user}
          update={update}
          start={step}
          onFinish={() => {
            update({ complete: true });
            go('journey');
          }}
        />
        <SiteFooter lang={user.lang} />
      </>
    );
  return (
    <Context.Provider
      value={{
        user,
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
        add,
        back: () => go(previous.current.startsWith('auth') ? 'explore' : previous.current),
        logout,
        sync,
      }}
    >
      <div className="travel">
        <CityPaper />
        <header className="top">
          <div className="nav-wrap">
            <button onClick={() => go('journey')}>
              <Brand lang={user.lang} />
            </button>
            <nav>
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
              <label className="language-switch">
                <Globe2 size={18} />
                {user.lang.toUpperCase()}
                <select
                  aria-label={t('Ngôn ngữ', 'Language', '语言')}
                  value={user.lang}
                  onChange={(e) => {
                    const lang = e.target.value as Locale;
                    update({
                      lang,
                      address: user.address === greet(user.lang) ? greet(lang) : user.address,
                    });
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
              <button className="pill" onClick={() => (account ? go('profile') : login())}>
                {account ? <UserRound size={17} /> : t('Đăng nhập', 'Sign in', '登录')}
              </button>
            </div>
          </div>
        </header>
        <main className="wrap">
          {authPage ? (
            <ProfileView key={page} />
          ) : error ? (
            <button className="secondary" onClick={() => setError(false)}>
              {t('Tải lại danh bạ', 'Reload directory', '重新加载')}
            </button>
          ) : !catalog.length ? (
            <div className="loading">
              <LoaderCircle className="spin" />
            </div>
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
        <SiteFooter lang={user.lang} />
        {active && user.motion !== 'hidden' && catalog.length > 0 && (
          <Flight
            user={user}
            page={page}
            tools={{ update, ask: () => setOverlay('guide'), dress: () => setOverlay('wardrobe') }}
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
