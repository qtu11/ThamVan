'use client';
import { useMemo, useState } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import {
  Bookmark,
  Plus,
  Route,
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
  Bike,
  Navigation,
} from 'lucide-react';
import { distance, labels, matches, topics, type Topic, type Place } from '@/lib/journey';
import { matchesTngoStation, tngoAsPlace, tngoCityCounts, tngoStations } from '@/lib/tngo';
import { useTrip } from './session';
import { TopicIcon } from './Welcome';
import Companion from './Companion';
const PlacesMap = dynamic(() => import('./PlacesMap'), { ssr: false });
export function PlaceCard({ p }: { p: Place }) {
  const { user, t, spot, show, save, add } = useTrip();
  const index = user.route.indexOf(p.id);
  const [broken, setBroken] = useState('');
  const marked = user.saved.includes(p.id);
  return (
    <article className="place card">
      <button className="place-btn" onClick={() => show(p.id)}>
        <div className="photo">
          {p.image && broken !== p.image ? (
            <Image
              fill
              sizes="(max-width: 580px) 92vw, (max-width: 1024px) 46vw, 36vw"
              src={p.image}
              onError={() => setBroken(p.image!)}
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
      <button
        className="place-route"
        type="button"
        data-added={index >= 0}
        aria-label={
          (index >= 0
            ? t('Xem hành trình', 'View journey', '查看行程')
            : t('Thêm vào hành trình', 'Add to journey', '添加到行程')) +
          ' · ' +
          p.name
        }
        title={
          index >= 0
            ? t('Xem hành trình', 'View journey', '查看行程')
            : t('Thêm vào hành trình', 'Add to journey', '添加到行程')
        }
        onClick={() => add(p.id)}
      >
        {index >= 0 ? (
          <>
            <Route size={15} />
            {index + 1}
          </>
        ) : (
          <Plus size={19} />
        )}
      </button>
    </article>
  );
}
export default function Explore() {
  const { user: r, catalog, t, spot, locate, go, show, titles, askGuide } = useTrip();
  const [query, setQuery] = useState(''),
    [filter, select] = useState<Topic | 'all' | 'tngo'>('all'),
    [map, setMap] = useState(false),
    [limit, setLimit] = useState(28),
    [picture, setPicture] = useState(false),
    [extra, setExtra] = useState(false),
    [area, setArea] = useState(''),
    [tngoCity, setTngoCity] = useState('');
  const isTngo = filter === 'tngo';
  const areas = useMemo(
    () =>
      [...new Set(catalog.map((p) => p.area))].sort((a, b) =>
        a.localeCompare(b, 'vi', { numeric: true }),
      ),
    [catalog],
  );
  const filteredStations = useMemo(() => {
    if (!isTngo) return [];
    return tngoStations
      .filter((s) => (!tngoCity || s.city === tngoCity) && (!query || matchesTngoStation(s, query)))
      .sort((a, b) =>
        spot
          ? distance(spot, { lat: a.lat, lng: a.lng }) - distance(spot, { lat: b.lat, lng: b.lng })
          : 0,
      );
  }, [isTngo, tngoCity, query, spot]);
  const tngoMapRows = useMemo(
    () => (isTngo ? filteredStations.map(tngoAsPlace) : []),
    [isTngo, filteredStations],
  );
  const filtered = useMemo(() => {
    if (isTngo) return [];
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
  }, [isTngo, r.topics, query, filter, picture, catalog, spot, area]);
  const curated = !query && !area && filter === 'all' && !spot && !picture && !!filtered[0]?.image;
  return (
    <>
      <header className="directory-head">
        <div>
          <h1>
            {titles.explore + (r.lang === 'zh' ? '' : ' ')}
            <em>{titles.city}</em>
          </h1>
          <button className="plain" onClick={() => go('journey')}>
            {r.route.length
              ? t('Xem hành trình', 'View journey', '查看行程')
              : t('Lên lịch đi chơi', 'Plan a journey', '规划行程')}
            <ArrowRight size={18} />
          </button>
        </div>
        <div className="directory-guide">
          <button className="plain" onClick={askGuide}>
            {t('Hỏi ', 'Ask ', '问问') + r.name}
          </button>
          <Companion
            profile={r}
            home
            pose={r.prop ? 'stand' : 'map'}
            title={t('Hỏi ', 'Ask ', '问问') + r.name}
            onTap={askGuide}
          />
        </div>
      </header>
      <div className="search-bar">
        <label className="field">
          <Search size={21} />
          <input
            type="search"
            aria-label={t('Tìm địa điểm', 'Find places', '搜索地点')}
            placeholder={t('Tìm kiếm…', 'Search…', '搜索…')}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(e.target.value.trim() ? 24 : 28);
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
      {extra && !isTngo && (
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
        <button
          aria-pressed={filter === 'all'}
          onClick={() => {
            select('all');
            setLimit(28);
          }}
        >
          {t('Tất cả', 'All', '全部')}
        </button>
        <button
          aria-pressed={isTngo}
          onClick={() => {
            select('tngo');
            setLimit(30);
          }}
        >
          <Bike size={16} />
          {t('Trạm TNGo', 'TNGo Bikes', 'TNGo 单车')} ({tngoStations.length})
        </button>
        {topics.map((k) => (
          <button
            aria-pressed={filter === k}
            key={k}
            onClick={() => {
              select(k);
              setLimit(24);
            }}
          >
            <TopicIcon name={k} />
            {labels(t)[k]}
          </button>
        ))}
      </div>
      {isTngo && (
        <div className="chips options">
          <button
            aria-pressed={tngoCity === ''}
            onClick={() => {
              setTngoCity('');
              setLimit(24);
            }}
          >
            {t('Tất cả tỉnh/TP', 'All cities', '全部城市')} ({tngoStations.length})
          </button>
          {tngoCityCounts.map(({ city, count }) => (
            <button
              key={city}
              aria-pressed={tngoCity === city}
              onClick={() => {
                setTngoCity(city);
                setLimit(24);
              }}
            >
              {city} ({count})
            </button>
          ))}
          <button onClick={locate}>
            <Navigation2 size={16} />
            {t('Gần tôi', 'Near me', '附近')}
          </button>
        </div>
      )}
      <div className="section-title">
        <h2>
          {isTngo
            ? t('Danh sách trạm xe đạp TNGo', 'TNGo bike-share stations', 'TNGo 公共单车站点')
            : query || area || filter !== 'all'
              ? t('Kết quả tìm kiếm', 'Search results', '搜索结果')
              : spot
                ? t('Gần bạn', 'Nearby', '附近')
                : t('Điểm dừng gợi ý', 'Picked for you', '为你推荐')}
        </h2>
        <small>
          {isTngo
            ? `${filteredStations.length} ${t('trạm xe', 'stations', '个站点')}`
            : `${map ? filtered.filter((p) => p.point && p.image).length : filtered.length} ${
                map ? t('ghim', 'pins', '标记') : t('địa điểm', 'places', '个地点')
              }`}
        </small>
      </div>
      {map ? (
        <PlacesMap rows={isTngo ? tngoMapRows : filtered} allowNoImage={isTngo} />
      ) : isTngo ? (
        <div className="tngo-grid">
          {filteredStations.slice(0, limit).map((st) => {
            const km = spot ? distance(spot, { lat: st.lat, lng: st.lng }) : null;
            return (
              <article key={st.id} className="card tngo-card">
                <button type="button" className="tngo-card-main" onClick={() => show(st.id)}>
                  <span className="tngo-code">{st.code || 'TNGo'}</span>
                  <div className="tngo-card-copy">
                    <small>
                      <MapPin size={13} /> {st.city}
                      {km !== null ? ` · ${km.toFixed(1)} km` : ''}
                    </small>
                    <h3>{st.name}</h3>
                    <p>{st.address}</p>
                  </div>
                </button>
                <a
                  className="circle tngo-card-dir"
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t('Chỉ đường tới ', 'Directions to ', '前往 ') + st.name}
                  href={`https://www.google.com/maps/dir/?api=1&destination=${st.lat},${st.lng}`}
                >
                  <Navigation size={16} />
                </a>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid directory" data-curated={curated}>
          {filtered.slice(0, limit).map((p) => (
            <PlaceCard key={p.id} p={p} />
          ))}
        </div>
      )}
      {((!isTngo && !filtered.length) || (isTngo && !filteredStations.length)) && (
        <div className="no-results" role="status">
          <h3>
            {isTngo
              ? t('Không tìm thấy trạm xe phù hợp.', 'No matching stations.', '没有匹配的站点。')
              : t('Chưa tìm thấy địa điểm phù hợp.', 'No matching places.', '没有匹配的地点。')}
          </h3>
          <button
            className="plain"
            onClick={() => {
              setQuery('');
              setTngoCity('');
              if (!isTngo) select('all');
              setArea('');
              setPicture(false);
              setLimit(isTngo ? 30 : 28);
            }}
          >
            <X size={16} />
            {t('Xóa bộ lọc', 'Clear filters', '清除筛选')}
          </button>
        </div>
      )}
      {!map && (isTngo ? filteredStations.length : filtered.length) > limit && (
        <button className="secondary more" onClick={() => setLimit(limit + (isTngo ? 30 : 24))}>
          {t('Xem thêm', 'Load more', '加载更多')}
        </button>
      )}
    </>
  );
}
