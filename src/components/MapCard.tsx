'use client';
import { useState } from 'react';
import Image from 'next/image';
import {
  Bike,
  Bookmark,
  Bus,
  CarFront,
  Check,
  Copy,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  X,
  Navigation,
  Plus,
  ArrowLeftRight,
  Clock3,
  Footprints,
  Route,
} from 'lucide-react';
import { type Place, centre, labels, distance, travel } from '@/lib/journey';
import { clock, hoursById } from '@/lib/hours';
import { nearestTngoStations } from '@/lib/tngo';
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
  initialRide?: boolean;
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
  initialRide = false,
}: Props) {
  const { spot, t, show, user, add, save, toggleDone } = useTrip();
  const [ride, openRide] = useState(initialRide ? p.id : '');
  const [rideMode, setRideMode] = useState<'grab' | 'transit'>('grab');
  const [traffic, setTraffic] = useState<'smooth' | 'busy'>('smooth');
  const [openedAt, setOpenedAt] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });
  const [copied, copy] = useState(false);
  const km = p.point && spot ? distance(spot, p.point) : null;
  const originPoint = spot ?? centre;
  const routeKm = p.point ? distance(originPoint, p.point) : null;
  const rule = hoursById[p.id],
    inRoute = user.route.includes(p.id),
    savedPlace = user.saved.includes(p.id),
    visited = user.done.includes(p.id);
  const dest = p.point ? [p.point.lat, p.point.lng].join(',') : p.name + ' ' + p.address;
  const detail = () => show(p.id);
  if (ride === p.id) {
    const startSt = nearestTngoStations(originPoint, 1, 5)[0];
    const endSt = p.point ? nearestTngoStations(p.point, 1, 5, startSt?.id)[0] : undefined;
    const hasTngoPair = !!(startSt && endSt);
    const grabWalkMin = 2;
    const grabBaseMin = routeKm !== null ? travel(routeKm, 2) : 15;
    const grabRideMin = traffic === 'busy' ? Math.ceil(grabBaseMin * 1.35) : grabBaseMin;
    const tngoWalkStartMin = startSt ? Math.max(1, Math.round((startSt.km * 1000) / 70)) : 5;
    const tngoWalkEndMin = endSt ? Math.max(1, Math.round((endSt.km * 1000) / 70)) : 4;
    const tngoRideKm =
      startSt && endSt
        ? distance({ lat: startSt.lat, lng: startSt.lng }, { lat: endSt.lat, lng: endSt.lng })
        : (routeKm ?? 3);
    const tngoRideMin = Math.max(4, Math.ceil((tngoRideKm * 1.25 * 60) / 13));
    const busRideMin =
      routeKm !== null
        ? Math.max(8, travel(routeKm, 3) + (traffic === 'busy' ? 10 : 0))
        : 25;
    const firstWalkMin =
      rideMode === 'grab' ? grabWalkMin : hasTngoPair ? tngoWalkStartMin : 5;
    const firstWalkMeters =
      rideMode === 'grab'
        ? 120
        : hasTngoPair && startSt
          ? Math.max(50, Math.round(startSt.km * 1000))
          : 380;
    const mainMin =
      rideMode === 'grab' ? grabRideMin : hasTngoPair ? tngoRideMin : busRideMin;
    const lastWalkMin = rideMode === 'transit' && hasTngoPair ? tngoWalkEndMin : 0;
    const totalMin = firstWalkMin + mainMin + lastWalkMin;
    const startClockMin = openedAt % 1440;
    const boardClockMin = (startClockMin + firstWalkMin) % 1440;
    const arriveClockMin = (startClockMin + totalMin) % 1440;
    const transitUrl =
      'https://www.google.com/maps/dir/?' +
      new URLSearchParams({
        api: '1',
        origin: [originPoint.lat, originPoint.lng].join(','),
        destination: dest,
        travelmode: 'transit',
      });
    const grabUrl =
      'https://grab.onelink.me/2695613898?af_ad=vn&af_adset=grab_website&af_channel=transport&af_dp=grab%3A%2F%2Fopen%3FscreenType%3DBOOKING&af_force_deeplink=true&af_sub1=download_app&af_web_dp=https%3A%2F%2Fwww.grab.com%2Fvn%2Fdownload%2F&c=organic_web&is_retargeting=true&pid=organic_web';

    return (
      <article data-ride="" className={s.ride}>
        <div className={s.rideTop}>
          <div className={s.rideSummary}>
            <span className={s.rideChip}>
              <Footprints size={14} />
              <small>{firstWalkMin}</small>
            </span>
            <ChevronRight size={14} className={s.rideArrow} />
            <span className={s.rideChip}>
              {rideMode === 'grab' ? (
                <CarFront size={15} />
              ) : hasTngoPair ? (
                <Bike size={15} />
              ) : (
                <Bus size={15} />
              )}
              <span className={s.rideBadge} data-mode={rideMode}>
                {rideMode === 'grab'
                  ? 'Grab'
                  : hasTngoPair && startSt
                    ? `TNGo ${startSt.code}`
                    : t('Công cộng', 'Transit', '公交')}
              </span>
            </span>
          </div>
          <button
            className={s.close}
            aria-label={t('Quay lại', 'Back', '返回')}
            onClick={() => openRide('')}
          >
            <X size={17} />
          </button>
        </div>

        <div className={s.rideTabs} role="tablist" aria-label={t('Phương tiện', 'Mode', '方式')}>
          <button
            type="button"
            role="tab"
            aria-selected={rideMode === 'grab'}
            onClick={() => setRideMode('grab')}
          >
            <CarFront size={14} />
            {t('Đặt xe Grab', 'Grab ride', 'Grab 打车')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rideMode === 'transit'}
            onClick={() => setRideMode('transit')}
          >
            {hasTngoPair ? <Bike size={14} /> : <Bus size={14} />}
            {hasTngoPair
              ? t('TNGo & Buýt', 'TNGo & Transit', 'TNGo 与公交')
              : t('Buýt / Công cộng', 'Public transit', '公共交通')}
          </button>
        </div>

        <div className={s.rideTimeline}>
          <div className={s.rideRow}>
            <span className={s.rideDotStart} aria-hidden="true" />
            <div className={s.rideRowMain}>
              <div className={s.rideRowHead}>
                <strong>
                  {spot
                    ? t('Vị trí của tôi', 'My location', '我的位置')
                    : t('Khu vực Bến Thành', 'Bến Thành centre', '滨城市场中心')}
                </strong>
                <time>{clock(startClockMin)}</time>
              </div>
              <small className={s.rideSub}>
                {originPoint.lat.toFixed(4)}, {originPoint.lng.toFixed(4)}
              </small>
            </div>
          </div>

          <div className={s.rideWalkRow}>
            <span className={s.rideLineDotted} aria-hidden="true" />
            <div className={s.rideWalkBox}>
              <Footprints size={14} />
              <span>
                {t('Đi bộ', 'Walk', '步行')} {firstWalkMin} {t('phút', 'min', '分钟')} (
                {firstWalkMeters} m)
              </span>
            </div>
          </div>

          <div className={s.rideLegRow}>
            <span className={s.rideLineSolid} data-mode={rideMode} aria-hidden="true" />
            <div className={s.rideLegMain}>
              <div className={s.rideRowHead}>
                <div>
                  <strong>
                    {rideMode === 'grab'
                      ? t('Điểm đón xe gần bạn', 'Nearby pickup point', '附近上车点')
                      : hasTngoPair && startSt
                        ? `TNGo ${startSt.title}`
                        : t('Trạm công cộng gần nhất', 'Nearest transit stop', '最近公交站')}
                  </strong>
                  <div className={s.rideLegLine}>
                    <span className={s.rideBadge} data-mode={rideMode}>
                      {rideMode === 'grab'
                        ? 'GrabCar / Bike'
                        : hasTngoPair && startSt
                          ? startSt.code
                          : t('Tuyến công cộng', 'City transit', '城市公交')}
                    </span>
                    <small>
                      {routeKm !== null ? `${routeKm.toFixed(1)} km · ` : ''}
                      {rideMode === 'grab'
                        ? t('Theo lộ trình đường bộ', 'Estimated road trip', '预计车程')
                        : hasTngoPair
                          ? t('Đạp xe qua trạm kết nối', 'Connected bike stations', '单车接驳')
                          : t('Xem giờ chạy thực tế trên Maps', 'Check live hours on Maps', '在地图查看班次')}
                    </small>
                  </div>
                </div>
                <strong className={s.rideBoardTime}>{clock(boardClockMin)}</strong>
              </div>

              <div className={s.rideTraffic}>
                <span>{t('Tình hình đường sá thế nào?', 'How is traffic along the way?', '路况如何？')}</span>
                <div className={s.ridePills}>
                  <button
                    type="button"
                    aria-pressed={traffic === 'smooth'}
                    onClick={() => setTraffic('smooth')}
                  >
                    {t('Thông thoáng', 'Not crowded', '通畅')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={traffic === 'busy'}
                    onClick={() => setTraffic('busy')}
                  >
                    {t('Giờ cao điểm', 'Busy traffic', '高峰拥堵')}
                  </button>
                </div>
              </div>

              <details className={s.rideDetails}>
                <summary>
                  {t('Chi tiết chặng di chuyển', 'Trip segment details', '行程分段详情')} ({mainMin}{' '}
                  {t('phút', 'min', '分钟')})
                </summary>
                <div className={s.rideDetailBody}>
                  {rideMode === 'grab' ? (
                    <p>
                      {t(
                        'Sao chép điểm đến rồi mở Grab để kiểm tra giá cước chính xác và đặt xe ngay.',
                        'Copy the destination and open Grab to verify the exact fare and confirm your pickup.',
                        '复制目的地并打开 Grab 查看实时价格与叫车。',
                      )}
                    </p>
                  ) : hasTngoPair && startSt && endSt ? (
                    <ul>
                      <li>
                        {t('Nhận xe', 'Pick up', '取车')}: <b>{startSt.code}</b> · {startSt.address}
                      </li>
                      <li>
                        {t('Trả xe', 'Drop off', '还车')}: <b>{endSt.code}</b> · {endSt.address} (
                        {t('đi bộ tiếp', 'walk', '步行')} {tngoWalkEndMin}{' '}
                        {t('phút', 'min', '分钟')})
                      </li>
                    </ul>
                  ) : (
                    <p>
                      {t(
                        'Mở Google Maps bên dưới để xem số tuyến xe buýt và giờ khởi hành thực tế.',
                        'Open Google Maps below for live bus numbers and departure times.',
                        '打开下方 Google 地图查看实时公交线路与发车时间。',
                      )}
                    </p>
                  )}
                </div>
              </details>
            </div>
          </div>

          <div className={s.rideRow}>
            <span className={s.rideDotEnd} data-mode={rideMode} aria-hidden="true" />
            <div className={s.rideRowMain}>
              <div className={s.rideRowHead}>
                <strong>{p.name}</strong>
                <time>{clock(arriveClockMin)}</time>
              </div>
              <small className={s.rideSub}>{p.address}</small>
            </div>
          </div>
        </div>

        <div className={s.rideFooter}>
          <button
            type="button"
            className={s.rideSaveBtn}
            aria-pressed={savedPlace}
            onClick={() => save(p.id)}
          >
            <Bookmark size={14} fill={savedPlace ? 'currentColor' : 'none'} />
            {savedPlace ? t('Đã lưu', 'Saved', '已收藏') : t('Lưu', 'Save', '收藏')}
          </button>
          <button
            type="button"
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
          <div className={s.rideEta}>
            <strong>
              {totalMin} {t('phút', 'min', '分钟')}
            </strong>
            <small>{clock(arriveClockMin)}</small>
          </div>
          <a
            className={s.primary}
            href={rideMode === 'grab' ? grabUrl : transitUrl}
            target="_blank"
            rel="noreferrer"
          >
            {rideMode === 'grab'
              ? t('Mở Grab', 'Open Grab', '打开 Grab')
              : t('Mở Maps', 'Open Maps', '打开地图')}
            <ExternalLink size={14} />
          </a>
        </div>
      </article>
    );
  }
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
          className={s.visitedBtn}
          aria-pressed={visited}
          onClick={() => toggleDone(p.id, 'map')}
        >
          <Check size={15} />
          {visited ? t('Đã ghé', 'Visited', '已到访') : t('Đánh dấu', 'Visited?', '打卡')}
        </button>
        <button
          className={s.taxi}
          onClick={() => {
            const now = new Date();
            setOpenedAt(now.getHours() * 60 + now.getMinutes());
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
