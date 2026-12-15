'use client';
import { useMemo, useState } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import {
  Bookmark,
  ArrowRight,
  Search,
  Map,
  MapPin,
  Navigation2,
  X,
  LayoutGrid,
  SlidersHorizontal,
  Images,
  Compass,
} from 'lucide-react';
import { distance, labels, matches, topics, type Topic, type Place } from '@/lib/journey';
import { useTrip } from './session';
import { TopicIcon } from './Welcome';
import Companion from './Companion';
const PlacesMap = dynamic(() => import('./PlacesMap'), { ssr: false });
export function PlaceCard({ p }: { p: Place }) {
  const { user, t, spot, show, save } = useTrip();
  const marked = user.saved.includes(p.id);
  return (
    <article className="place card">
      <button className="place-btn" onClick={() => show(p.id)}>
        <div className="photo">
          {p.image ? (
            <Image
              fill
              sizes="(max-width: 650px) 90vw, (max-width: 1024px) 45vw, 28vw"
              src={p.image}
              alt={p.name}
            />
          ) : (
            <Compass size={40} />
          )}
          <span>
            <TopicIcon name={p.topic} />
            {labels(t)[p.topic]}
          </span>
        </div>
        <div className="caption">
          <small>
            <MapPin size={14} /> {p.area}{' '}
            {spot && p.point ? ' · ' + distance(spot, p.point).toFixed(1) + ' km' : ''}
          </small>
          <h3>{p.name}</h3>
          <p>{p.address}</p>
        </div>
      </button>
      <button
        className="circle save"
        aria-label={t('Lưu địa điểm', 'Save place', '收藏地点')}
        aria-pressed={marked}
        onClick={() => save(p.id)}
      >
        <Bookmark size={18} fill={marked ? 'currentColor' : 'none'} />
      </button>
    </article>
  );
}
export default function Explore() {
  const { user: r, catalog, t, spot, locate, go, askGuide } = useTrip();
  const [query, setQuery] = useState(''),
    [filter, select] = useState<Topic | 'all'>('all'),
    [map, setMap] = useState(false),
    [limit, setLimit] = useState(12),
    [picture, setPicture] = useState(false),
    [extra, setExtra] = useState(false),
    [area, setArea] = useState('');
  const areas = useMemo(
    () =>
      [...new Set(catalog.map((p) => p.area))].sort((a, b) =>
        a.localeCompare(b, 'vi', { numeric: true }),
      ),
    [catalog],
  );
  const filtered = useMemo(() => {
    const featured = [
      'HCM-0051',
      'HCM-NEW-0172',
      'HCM-0028',
      'HCM-0049',
      'HCM-0025',
      'HCM-0048',
      'HCM-0041',
      'HCM-0057',
      'HCM-0066',
    ];
    const score = (p: Place) =>
      (p.image ? 30 : 0) +
      (r.topics.includes(p.topic) ? 4 : 0) +
      (featured.includes(p.id) ? 18 - featured.indexOf(p.id) : 0) +
      (p.verified ? 1 : 0);
    return catalog
      .filter(
        (p) =>
          (filter === 'all' || p.topic === filter) &&
          (!query || matches(p, query)) &&
          (!area || p.area === area) &&
          (!picture || !!p.image),
      )
      .sort((a, b) =>
        spot
          ? (a.point ? distance(spot, a.point) : Infinity) -
            (b.point ? distance(spot, b.point) : Infinity)
          : score(b) - score(a),
      );
  }, [r.topics, query, filter, picture, catalog, spot, area]);
  return (
    <>
      <section className="hero">
        <div>
          <span className="kicker">
            <MapPin size={15} />
            {t('Thành phố Hồ Chí Minh', 'Ho Chi Minh City', '胡志明市')}
          </span>
          <h1>{t('Hôm nay mình đi đâu?', 'Where shall we go?', '今天去哪里？')}</h1>
          <p>
            {t(
              'Để ' +
                r.name +
                ' lên lịch ' +
                r.hours +
                ' giờ khám phá Sài Gòn theo sở thích của ' +
                r.address +
                '.',
              'Let ' + r.name + ' plan ' + r.hours + ' hours in Saigon around your interests.',
              '让' + r.name + '为你安排' + r.hours + '小时的西贡之旅。',
            )}
          </p>
          <button className="primary" onClick={() => go('journey')}>
            {r.route.length
              ? t('Xem hành trình', 'View journey', '查看行程')
              : t('Lên hành trình', 'Plan a journey', '规划行程')}
            <ArrowRight size={19} />
          </button>
        </div>
        <button className="ask-guide" onClick={askGuide}>
          {t('Hỏi ', 'Ask ', '问问') + r.name}
        </button>
        <Companion
          profile={r}
          home
          pose={r.prop ? 'stand' : 'map'}
          title={t('Hỏi ', 'Ask ', '问问') + r.name}
          onTap={askGuide}
        />
      </section>
      <div className="search-bar">
        <label className="field">
          <Search size={21} />
          <input
            type="search"
            placeholder={t('Tìm địa điểm…', 'Find places…', '搜索地点、美食、街道…')}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(12);
            }}
          />
        </label>
        <button
          className="secondary"
          aria-pressed={extra}
          aria-label={t('Bộ lọc', 'Filters', '筛选')}
          onClick={() => setExtra(!extra)}
        >
          <SlidersHorizontal size={19} />
        </button>
        <button
          className="secondary"
          data-map-toggle=""
          aria-pressed={map}
          onClick={() => {
            setMap(!map);
            if (!map)
              requestAnimationFrame(() =>
                document.querySelector('.search-bar')?.scrollIntoView({ block: 'start' }),
              );
          }}
        >
          {map ? <LayoutGrid size={18} /> : <Map size={19} />}
          {map ? t('Danh sách', 'List', '列表') : t('Bản đồ', 'Map', '地图')}
        </button>
      </div>
      {extra && (
        <div className="chips options">
          <select
            aria-label={t('Khu vực', 'District', '区域')}
            value={area}
            onChange={(e) => setArea(e.target.value)}
          >
            <option value="">{t('Tất cả khu vực', 'All districts', '所有区域')}</option>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
          <button aria-pressed={picture} onClick={() => setPicture(!picture)}>
            <Images size={18} />
            {t('Có ảnh', 'With photos', '有图片')}
          </button>
          <button onClick={locate}>
            <Navigation2 size={16} />
            {t('Gần tôi', 'Near me', '附近')}
          </button>
        </div>
      )}
      <div className="chips scroller">
        <button aria-pressed={filter === 'all'} onClick={() => select('all')}>
          {t('Tất cả', 'All', '全部')}
        </button>
        {topics.map((k) => (
          <button
            aria-pressed={filter === k}
            key={k}
            onClick={() => {
              select(k);
              setLimit(12);
            }}
          >
            <TopicIcon name={k} />
            {labels(t)[k]}
          </button>
        ))}
      </div>
      <div className="section-title">
        <h2>
          {query || area || filter !== 'all'
            ? t('Kết quả tìm kiếm', 'Search results', '搜索结果')
            : spot
              ? t('Gần bạn', 'Nearby', '附近')
              : t('Gợi ý cho bạn', 'Picked for you', '为你推荐')}
        </h2>
        <small>
          {map ? filtered.filter((p) => p.point).length : filtered.length}{' '}
          {map ? t('ghim', 'pins', '标记') : t('địa điểm', 'places', '个地点')}
        </small>
      </div>
      {map ? (
        <PlacesMap rows={filtered} />
      ) : (
        <div className="grid">
          {filtered.slice(0, limit).map((p) => (
            <PlaceCard key={p.id} p={p} />
          ))}
        </div>
      )}
      {!filtered.length && (
        <button
          className="plain"
          onClick={() => {
            setQuery('');
            select('all');
            setArea('');
            setPicture(false);
          }}
        >
          <X size={16} />
          {t('Xóa bộ lọc', 'Clear filters', '清除筛选')}
        </button>
      )}
      {!map && filtered.length > limit && (
        <button className="secondary more" onClick={() => setLimit(limit + 12)}>
          {t('Xem thêm', 'Load more', '加载更多')}
        </button>
      )}
    </>
  );
}
