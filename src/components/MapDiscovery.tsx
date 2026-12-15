'use client';
import { useRef } from 'react';
import { Info, ChevronRight, Plus, Compass, X, MapPin } from 'lucide-react';
import { type Topic, type Place, labels, distance, type Point } from '@/lib/journey';
import { useTrip } from './session';
import { TopicIcon } from './Welcome';
import { PlaceImage, distanceLabel } from './MapCard';
import s from './PlacesMap.module.css';

export type Filter = Topic | 'all';
const categories: Filter[] = [
  'all',
  'food',
  'cafe',
  'culture',
  'nature',
  'architecture',
  'faith',
  'local',
];
export function MapFilters({
  active,
  choose,
  show,
}: {
  active: Filter;
  choose: (value: Filter) => void;
  show: () => void;
}) {
  const { t } = useTrip();
  const list = useRef<HTMLDivElement>(null);
  const names = {
    ...labels(t),
    food: t('Ăn uống', 'Food', '美食'),
    culture: t('Văn hóa', 'Culture', '文化'),
    all: t('Tất cả', 'All', '全部'),
  };
  return (
    <div className={s.filters} data-map-tools="">
      <div className={s.rail}>
        <div ref={list} className={s.chips}>
          {categories.map((k) => (
            <button
              key={k}
              aria-pressed={k === active}
              data-category={k}
              onClick={(e) => {
                e.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest' });
                choose(k);
              }}
            >
              {k === 'all' ? <Compass size={16} /> : <TopicIcon name={k} />}
              {names[k]}
            </button>
          ))}
        </div>
        <button
          className={s.forward}
          aria-label={t('Xem chủ đề khác', 'More categories', '更多类别')}
          onClick={() => {
            const el = list.current!;
            el.scrollTo({
              left:
                el.scrollLeft + el.clientWidth >= el.scrollWidth - 5
                  ? 0
                  : el.scrollLeft + el.clientWidth * 0.72,
              behavior: 'smooth',
            });
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <button
        aria-label={t('Thêm điểm', 'Add stop', '添加地点')}
        onClick={show}
        className={s.insert}
      >
        <Plus size={17} />
        {t('Thêm', 'Add', '添加')}
        <span>{t('điểm', 'stop', '地点')}</span>
      </button>
    </div>
  );
}
export function Suggestions({
  places,
  anchor,
  select,
  append,
  close,
  count,
  more,
}: {
  places: Place[];
  anchor: Point;
  select: (p: Place) => void;
  append: (id: string) => void;
  close: () => void;
  count: number;
  more: () => void;
}) {
  const { t } = useTrip();
  return (
    <div data-suggestions="" className={s.drawer} data-map-tools="">
      <header>
        <b>
          {t('Điểm gợi ý', 'Suggested stops', '推荐地点')} · {places.length}
        </b>
        <button onClick={close} aria-label={t('Đóng gợi ý', 'Close suggestions', '关闭推荐')}>
          <X size={18} />
        </button>
      </header>
      <div>
        {!places.length && (
          <p>
            {t(
              'Chưa có gợi ý cho chủ đề này.',
              'No suggestions for this category.',
              '暂无推荐地点。',
            )}
          </p>
        )}
        {places.slice(0, count).map((p) => (
          <div className={s.suggestion} key={p.id}>
            <button onClick={() => select(p)}>
              <span className={s.thumb}>
                <PlaceImage place={p} compact />
              </span>
              <span>
                {p.name}
                <small>
                  <MapPin size={11} />
                  {p.area} {p.point && ' · ' + distanceLabel(distance(p.point, anchor))}
                </small>
              </span>
            </button>
            <button
              data-add-stop={p.id}
              aria-label={t('Thêm vào lịch', 'Add to trip', '添加到行程') + ' · ' + p.name}
              onClick={() => append(p.id)}
            >
              <Plus size={18} />
            </button>
          </div>
        ))}
        {count < places.length && <button onClick={more}>{t('Xem thêm', 'More', '更多')}</button>}
      </div>
    </div>
  );
}

export function SourceInfo() {
  const { t } = useTrip();
  return (
    <details data-sources="" className={s.source} data-map-tools="">
      <summary aria-label={t('Nguồn bản đồ', 'Map information', '地图来源')}>
        <Info size={17} />
      </summary>
      <div>
        <b>{t('Dữ liệu bản đồ', 'Map data', '地图数据')}</b>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          © OpenStreetMap contributors
        </a>
        <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">
          OpenFreeMap
        </a>
        <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">
          OpenMapTiles
        </a>
        <a href="https://routing.openstreetmap.de/about.html" target="_blank" rel="noreferrer">
          OSRM · FOSSGIS
        </a>
        <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer">
          {t('Báo lỗi bản đồ', 'Fix the map', '报告错误')}
        </a>
      </div>
    </details>
  );
}
