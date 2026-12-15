'use client';
import { useEffect, useRef, useState } from 'react';
import { X, MapPin, Bookmark, ExternalLink, Navigation, Plus } from 'lucide-react';
import { type Detail as Info, distance, labels, travel } from '@/lib/journey';
import { useTrip } from './session';
export default function Detail({ id }: { id: string }) {
  const { user: r, show, t, spot, locate, add, save } = useTrip(),
    [d, set] = useState<Info>(),
    [error, failed] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dial = ref.current!;
    dial.showModal();
    const controller = new AbortController();
    fetch('/api/places?lang=' + r.lang + '&id=' + encodeURIComponent(id), {
      signal: controller.signal,
    })
      .then((resp) => resp.json())
      .then(set)
      .catch(() => {
        if (!controller.signal.aborted) failed(true);
      });
    return () => {
      controller.abort();
      dial.close();
    };
  }, [id, r.lang]);
  const km = d?.point && spot ? distance(spot, d.point) : null;
  const url = d
    ? encodeURIComponent(d.point ? [d.point.lat, d.point.lng].join(',') : d.name + ' ' + d.address)
    : '';
  return (
    <dialog
      className="details"
      ref={ref}
      onCancel={() => show('')}
      onClick={(e) => {
        if (e.target === ref.current) show('');
      }}
    >
      <article>
        <button
          className="circle close"
          aria-label={t('Đóng', 'Close', '关闭')}
          onClick={() => show('')}
        >
          <X size={20} />
        </button>
        {d ? (
          <>
            {d.image && <img className="cover" src={d.image} alt={d.name} />}
            <div className="info">
              <span className="kicker">
                {labels(t)[d.topic]} · {d.area}
              </span>
              <h2>{d.name}</h2>
              <p>
                <MapPin size={16} /> {d.address}
              </p>
              <div className="row">
                <button className="primary" onClick={() => add(d.id)}>
                  <Plus size={18} />
                  {r.route.includes(d.id)
                    ? t('Xem hành trình', 'View journey', '查看行程')
                    : t('Thêm vào hành trình', 'Add to journey', '添加到行程')}
                </button>
                <button
                  className="circle"
                  aria-label={t('Lưu', 'Save', '收藏')}
                  aria-pressed={r.saved.includes(d.id)}
                  onClick={() => save(d.id)}
                >
                  <Bookmark size={19} />
                </button>
              </div>
              <p>{d.summary}</p>
              {d.story && d.story !== d.summary && <p>{d.story}</p>}
              <p className="insight">{d.prompt}</p>
              <h3>{t('Đường đi', 'Getting there', '交通路线')}</h3>
              {km !== null ? (
                <p>
                  ≈ {km.toFixed(1)} km · {travel(km, r.transport)}{' '}
                  {t('phút dự kiến', 'min estimate', '分钟（预计）')}
                </p>
              ) : d.point ? (
                <button onClick={locate} className="plain">
                  <Navigation size={16} />
                  {t('Tính từ vị trí của tôi', 'Estimate from my location', '从我的位置估算')}
                </button>
              ) : (
                <p>
                  {t(
                    'Chưa xác minh tọa độ. Hãy kiểm tra địa chỉ trước khi đi.',
                    'Coordinates unconfirmed. Check the address before leaving.',
                    '坐标未经确认，出发前请核对地址。',
                  )}
                </p>
              )}
              <div className="links">
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={'https://www.google.com/maps/dir/?api=1&destination=' + url}
                >
                  {t('Chỉ đường', 'Directions', '导航')} ↗
                </a>
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={
                    'https://www.google.com/maps/search/?api=1&query=' +
                    encodeURIComponent('TNGo ' + d.address)
                  }
                >
                  TNGo ↗
                </a>
                <a target="_blank" rel="noreferrer" href="https://www.xanhsm.com/">
                  Xanh SM ↗
                </a>
              </div>
              <small>
                {d.verified
                  ? t(
                      'Đã đối chiếu tên và địa chỉ trên mạng.',
                      'Name and location cross-checked online.',
                      '名称及地址已在线核对。',
                    )
                  : t('Thông tin tham khảo.', 'For reference.', '仅供参考。')}{' '}
                {t(
                  'Kiểm tra giờ mở cửa trước khi đến.',
                  'Check opening times before you visit.',
                  '请提前核对营业时间。',
                )}
              </small>
              <div className="links">
                {d.source?.startsWith('https://') && (
                  <a href={d.source} target="_blank" rel="noreferrer">
                    {t('Nguồn', 'Source', '来源')} <ExternalLink size={14} />
                  </a>
                )}
                {d.photoSource?.startsWith('https://') && (
                  <a href={d.photoSource} target="_blank" rel="noreferrer">
                    {t('Ảnh', 'Photo', '图片')} · {d.author || d.name}
                  </a>
                )}
              </div>
              <small>{d.license}</small>
            </div>
          </>
        ) : (
          <p className="info">
            {error
              ? t('Không tìm thấy địa điểm', 'Place not found', '没有找到地点')
              : t('Đang tải…', 'Loading…', '加载中…')}
          </p>
        )}
      </article>
    </dialog>
  );
}
