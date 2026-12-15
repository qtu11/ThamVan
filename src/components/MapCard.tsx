'use client';
import { useState } from 'react';
import Image from 'next/image';
import {
  CarFront,
  Copy,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  X,
  Navigation,
  Plus,
  ArrowLeftRight,
  Clock3,
  Route,
} from 'lucide-react';
import { type Place, labels, distance, travel } from '@/lib/journey';
import { clock, hoursById } from '@/lib/hours';
import { TopicIcon } from './Welcome';
import { useTrip } from './session';
import s from './PlacesMap.module.css';

export function PlaceImage({ place: p, compact = false }: { place: Place; compact?: boolean }) {
  const { t } = useTrip();
  const [bad, failed] = useState('');
  return p.image && bad !== p.image ? (
    <Image
      width={compact ? 42 : 104}
      height={compact ? 42 : 104}
      draggable="false"
      src={p.image}
      alt=""
      onError={() => failed(p.image!)}
    />
  ) : (
    <span className={s.noPhoto}>
      <TopicIcon name={p.topic} />
      {!compact && <small>{t('Chưa có ảnh', 'No photo', '暂无照片')}</small>}
    </span>
  );
}
export function distanceLabel(km: number) {
  return km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(km < 100 ? 1 : 0) + ' km';
}
type Props = {
  place: Place;
  index: number;
  total: number;
  step: (delta: number) => void;
  close: () => void;
  replace?: (id: string) => void;
  browse: () => void;
  append?: (id: string) => void;
  collapse: () => void;
};
export default function MapCard({
  place: p,
  index,
  total,
  step,
  close,
  replace,
  collapse,
  browse,
  append,
}: Props) {
  const { spot, t, show, user, add } = useTrip();
  const [ride, openRide] = useState('');
  const [copied, copy] = useState(false);
  const km = p.point && spot ? distance(spot, p.point) : null;
  const rule = hoursById[p.id],
    inRoute = user.route.includes(p.id);
  const dest = p.point ? [p.point.lat, p.point.lng].join(',') : p.name + ' ' + p.address;
  const detail = () => show(p.id);
  if (ride === p.id)
    return (
      <article data-ride="" className={s.ride}>
        <button
          className={s.close}
          aria-label={t('Quay lại', 'Back', '返回')}
          onClick={() => openRide('')}
        >
          <X size={17} />
        </button>
        <b>
          <CarFront size={19} />
          {t('Đặt xe đến', 'Ride to', '打车前往')} {p.name}
        </b>
        <p>{p.address}</p>
        <small>
          {t(
            'Sao chép điểm đến, dán vào Grab rồi kiểm tra giá và xác nhận chuyến.',
            'Copy the destination into Grab, check the fare and confirm your ride.',
            '复制目的地至 Grab，查看价格后确认。',
          )}
        </small>
        <div className={s.actions}>
          <button
            className={s.direction}
            onClick={async () => {
              const text = p.name + ', ' + p.address;
              try {
                await navigator.clipboard.writeText(text);
                copy(true);
              } catch {
                window.prompt(t('Sao chép địa chỉ', 'Copy address', '复制地址'), text);
              }
            }}
          >
            <Copy size={14} />
            {copied ? t('Đã chép', 'Copied', '已复制') : t('Sao chép', 'Copy', '复制')}
          </button>
          <a
            className={s.primary}
            href="https://grab.onelink.me/2695613898?af_ad=vn&af_adset=grab_website&af_channel=transport&af_dp=grab%3A%2F%2Fopen%3FscreenType%3DBOOKING&af_force_deeplink=true&af_sub1=download_app&af_web_dp=https%3A%2F%2Fwww.grab.com%2Fvn%2Fdownload%2F&c=organic_web&is_retargeting=true&pid=organic_web"
            target="_blank"
            rel="noreferrer"
          >
            {t('Mở Grab', 'Open Grab', '打开 Grab')}
            <ExternalLink size={14} />
          </a>
        </div>
      </article>
    );
  return (
    <article className={s.card} data-place-card={p.id} aria-label={p.name}>
      <div className={s.cardBody}>
        <button
          className={s.cover}
          onClick={detail}
          aria-label={t('Chi tiết ', 'About ', '查看') + p.name}
        >
          <PlaceImage place={p} />
        </button>
        <div className={s.info} aria-live="polite">
          <small>
            {labels(t)[p.topic]}
            {p.area && ' · ' + p.area}
          </small>
          <button className={s.name} onClick={detail}>
            {p.name}
            <ChevronRight size={15} />
          </button>
          <p title={p.address}>{p.address}</p>
          <div className={s.meta}>
            {!p.point && <span>{t('Chưa có tọa độ', 'No coordinates', '暂无坐标')}</span>}
            {km !== null && (
              <span title={t('Khoảng cách đường thẳng', 'Straight-line distance', '直线距离')}>
                <Navigation size={13} />≈ {distanceLabel(km)}
                {km < 35 && ' · ' + travel(km, user.transport) + t(' phút', ' min', ' 分钟')}
              </span>
            )}
            {rule && (
              <span title={t('Giờ tham khảo', 'Typical hours', '参考时间')}>
                <Clock3 size={13} />
                {rule.windows.map(([a, b]) => clock(a) + '–' + clock(b)).join(' / ')}
              </span>
            )}
          </div>
        </div>
      </div>
      <button
        className={s.close}
        aria-label={t('Đóng thẻ', 'Close preview', '关闭卡片')}
        onClick={close}
      >
        <X size={16} />
      </button>
      <div className={s.actions}>
        {total > 1 && (
          <div className={s.pager}>
            <button
              onClick={() => step(-1)}
              aria-label={t('Điểm trước', 'Previous place', '上一站')}
            >
              <ChevronLeft size={18} />
            </button>
            <small>
              {index + 1}/{total}
            </small>
            <button onClick={() => step(1)} aria-label={t('Điểm sau', 'Next place', '下一站')}>
              <ChevronRight size={18} />
            </button>
          </div>
        )}
        <a
          className={s.direction}
          href={'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(dest)}
          target="_blank"
          rel="noreferrer"
        >
          <Navigation size={14} />
          {t('Chỉ đường', 'Directions', '导航')}
        </a>
        <button
          className={s.taxi}
          onClick={() => {
            copy(false);
            openRide(p.id);
          }}
        >
          <CarFront size={16} />
          {t('Đặt xe', 'Ride', '打车')}
        </button>
        {replace && user.changes >= 3 ? (
          <button className={s.primary} onClick={browse}>
            <Plus size={16} />
            {t('Thêm điểm', 'Add stop', '添加地点')}
          </button>
        ) : replace ? (
          <button
            className={s.primary}
            onClick={() => {
              collapse();
              replace(p.id);
            }}
          >
            <ArrowLeftRight size={15} />
            {t('Đổi điểm', 'Replace', '替换')}
          </button>
        ) : (
          <button
            className={s.primary}
            onClick={() => {
              collapse();
              if (append) append(p.id);
              else add(p.id);
            }}
          >
            {inRoute ? <Route size={16} /> : <Plus size={17} />}
            {append
              ? t('Thêm vào lịch', 'Add to trip', '添加行程')
              : inRoute
                ? t('Xem lịch', 'Trip', '查看行程')
                : t('Thêm', 'Add', '添加')}
          </button>
        )}
      </div>
    </article>
  );
}
