'use client';
import { useEffect, useRef, useState } from 'react';
import {
  X,
  MapPin,
  Bookmark,
  ExternalLink,
  Navigation,
  Plus,
  Copy,
  Check,
  Share2,
  ShieldCheck,
  Bike,
  Smartphone,
  Columns2,
  LoaderCircle,
} from 'lucide-react';
import { type Detail as Info, distance, labels, travel } from '@/lib/journey';
import { clock, isOpenNow } from '@/lib/hours';
import { useTrip } from './session';

type TabKey = 'story' | 'highlights' | 'tips';

function extractHeritageYear(d: Info): string | null {
  const text = `${d.story || ''} ${d.history || ''}`;
  const range = text.match(/\b(1[789]\d{2}|20[0-2]\d)\s*[–-]\s*(1[789]\d{2}|20[0-2]\d)\b/);
  if (range) return `${range[1]}–${range[2]}`;
  const decade = text.match(/\b(?:thập niên|年代|s)\s*(1[789]\d0)\b/i);
  if (decade) return `${decade[1]}s`;
  const single = text.match(/\b(1[789]\d{2}|20[0-2]\d)\b/);
  if (single) return single[1];
  return null;
}

export default function Detail({ id }: { id: string }) {
  const { user: r, show, t, spot, tracking, locate, add, save, toggleDone, notice } = useTrip(),
    [d, set] = useState<Info>(),
    [brokenImage, hideImage] = useState<string>(),
    [error, failed] = useState(false),
    [copied, setCopied] = useState<'addr' | 'link' | 'gps' | null>(null),
    [tab, setTab] = useState<TabKey>('story'),
    [compact, setCompact] = useState(false);

  const ref = useRef<HTMLDialogElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    const dial = ref.current!;
    if (!dial.open) dial.showModal();
    dial.scrollTo({ top: 0 });
    paneRef.current?.scrollTo({ top: 0 });
    set(undefined);
    failed(false);
    setCopied(null);
    setTab('story');
    const controller = new AbortController();
    fetch('/api/places?lang=' + r.lang + '&id=' + encodeURIComponent(id), {
      signal: controller.signal,
    })
      .then((resp) => {
        if (!resp.ok) throw new Error(String(resp.status));
        return resp.json();
      })
      .then((data) => {
        failed(false);
        set(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) failed(true);
      });
    return () => {
      controller.abort();
      if (dial.open) dial.close();
    };
  }, [id, r.lang]);

  useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  function copyText(kind: 'addr' | 'link' | 'gps', text: string) {
    if (!navigator.clipboard) return;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(kind);
        if (copyTimer.current) window.clearTimeout(copyTimer.current);
        copyTimer.current = window.setTimeout(() => setCopied(null), 1800);
      })
      .catch(() => {
        notice(t('Không thể sao chép.', 'Could not copy.', '无法复制。'));
      });
  }

  const km = d?.point && spot ? distance(spot, d.point) : null;
  const destination = d
    ? encodeURIComponent(d.point ? [d.point.lat, d.point.lng].join(',') : d.name + ' ' + d.address)
    : '';
  const openState = d?.hours && d.hours.windows.length > 0 ? isOpenNow(d.hours) : null;
  const openBadge =
    openState === 'open'
      ? t('Đang mở cửa', 'Open now', '营业中')
      : openState === 'closingSoon'
        ? t('Sắp đóng cửa', 'Closing soon', '即将关闭')
        : openState === 'closed'
          ? t('Ngoài giờ mở cửa', 'Closed now', '当前休息')
          : null;
  const hoursWindowText = d?.hours?.windows.length
    ? d.hours.windows.map(([a, b]) => `${clock(a)}–${clock(b)}`).join(' · ')
    : null;

  const topicLabels = labels(t);
  const isTngo = d ? d.id.startsWith('TNGO-') : false;
  const inJourney = d ? r.route.includes(d.id) : false;
  const isSaved = d ? r.saved.includes(d.id) : false;
  const isVisited = d ? r.done.includes(d.id) : false;
  const builtYear = d ? extractHeritageYear(d) : null;
  const heroCaption = d
    ? builtYear
      ? `${builtYear} · ${d.area}`
      : `${topicLabels[d.topic]} · ${d.area}`
    : '';

  return (
    <dialog
      className="details detail-modal"
      data-compact={compact ? 'true' : 'false'}
      ref={ref}
      onCancel={() => show('')}
      onClick={(e) => {
        if (e.target === ref.current) show('');
      }}
    >
      <article className="detail-article">
        <div className="detail-top-controls">
          <button
            type="button"
            className="detail-preview-toggle"
            aria-pressed={compact}
            aria-label={
              compact
                ? t('Chuyển bố cục 2 cột', 'Switch to split view', '切换双栏视图')
                : t('Xem thử bản gọn / Mobile', 'Preview mobile / compact', '预览紧凑视图')
            }
            onClick={() => setCompact((v) => !v)}
          >
            {compact ? <Columns2 size={14} /> : <Smartphone size={14} />}
            <span>{compact ? t('Split', 'Split', '双栏') : t('Mobile', 'Compact', '紧凑')}</span>
          </button>
          <button
            className="circle close detail-close"
            aria-label={t('Đóng', 'Close', '关闭')}
            onClick={() => show('')}
          >
            <X size={19} />
          </button>
        </div>

        {d ? (
          <div className="detail-split">
            <aside
              className={
                d.image && brokenImage !== d.image
                  ? 'detail-visual has-cover'
                  : 'detail-visual no-cover'
              }
            >
              {d.image && brokenImage !== d.image ? (
                <img
                  className="detail-visual-img"
                  onError={() => hideImage(d.image ?? undefined)}
                  src={d.image}
                  alt={d.name}
                />
              ) : (
                <div className="detail-visual-placeholder" aria-hidden="true">
                  <span>{topicLabels[d.topic]}</span>
                  <strong>{d.area}</strong>
                </div>
              )}

              {openBadge && <span className={'detail-status-glass ' + openState}>{openBadge}</span>}

              <figcaption className="detail-era-caption">
                <span>{heroCaption}</span>
                {d.verified && (
                  <small>
                    <ShieldCheck size={12} />
                    {t('Đã đối chiếu', 'Verified', '已核对')}
                  </small>
                )}
              </figcaption>
            </aside>

            <div className="detail-pane" ref={paneRef}>
              <header className="detail-head">
                <span className="kicker">
                  {r.lang === 'vi' ? d.categoryGroup || topicLabels[d.topic] : topicLabels[d.topic]}
                  {r.lang === 'vi' && d.category ? ` · ${d.category}` : ''}
                </span>
                <h2>{d.name}</h2>
                {!!d.aliases?.length && (
                  <p className="detail-aliases">
                    {t('Tên khác: ', 'Also known as: ', '别名：')}
                    {d.aliases.join(' · ')}
                  </p>
                )}

                <div className="detail-address-line">
                  <span className="detail-address">
                    <MapPin size={14} />
                    <span>{d.address}</span>
                  </span>
                  <span className="detail-inline-tools">
                    <button
                      type="button"
                      className="detail-inline-btn"
                      onClick={() => copyText('addr', d.address)}
                    >
                      {copied === 'addr' ? <Check size={12} /> : <Copy size={12} />}
                      {copied === 'addr'
                        ? t('Đã chép', 'Copied', '已复制')
                        : t('Chép', 'Copy', '复制')}
                    </button>
                    {d.point && (
                      <button
                        type="button"
                        className="detail-inline-btn mono"
                        onClick={() =>
                          copyText('gps', `${d.point!.lat.toFixed(6)}, ${d.point!.lng.toFixed(6)}`)
                        }
                      >
                        {copied === 'gps' ? <Check size={12} /> : null}
                        {d.point.lat.toFixed(4)}, {d.point.lng.toFixed(4)}
                      </button>
                    )}
                    <button
                      type="button"
                      className="detail-inline-btn"
                      aria-label={t('Chia sẻ liên kết', 'Share link', '分享链接')}
                      onClick={() =>
                        copyText('link', `${location.origin}/${r.lang}/places/${d.id}`)
                      }
                    >
                      {copied === 'link' ? <Check size={12} /> : <Share2 size={12} />}
                    </button>
                  </span>
                </div>

                <div className="detail-cta-row">
                  {!isTngo ? (
                    <>
                      <button className="primary" onClick={() => add(d.id)}>
                        <Plus size={17} />
                        {inJourney
                          ? t('Xem hành trình', 'View journey', '查看行程')
                          : t('Thêm vào hành trình', 'Add to journey', '添加到行程')}
                      </button>
                      <a
                        className="secondary detail-dir-btn"
                        target="_blank"
                        rel="noreferrer"
                        href={'https://www.google.com/maps/dir/?api=1&destination=' + destination}
                      >
                        <Navigation size={15} />
                        {t('Chỉ đường', 'Directions', '导航')}
                      </a>
                      <button
                        className="circle detail-save-btn"
                        aria-label={t('Lưu', 'Save', '收藏')}
                        aria-pressed={isSaved}
                        onClick={() => save(d.id)}
                      >
                        <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        className="circle detail-save-btn"
                        aria-label={
                          isVisited
                            ? t('Đã ghé', 'Visited', '已到访')
                            : t('Đánh dấu đã ghé', 'Mark visited', '标记已到访')
                        }
                        aria-pressed={isVisited}
                        onClick={() => toggleDone(d.id, 'detail')}
                      >
                        <Check size={18} />
                      </button>
                    </>
                  ) : (
                    <>
                      <a
                        className="primary detail-dir-btn"
                        target="_blank"
                        rel="noreferrer"
                        href={'https://www.google.com/maps/dir/?api=1&destination=' + destination}
                      >
                        <Navigation size={15} />
                        {t('Chỉ đường tới trạm', 'Directions to station', '前往站点')}
                      </a>
                      <a
                        className="secondary detail-dir-btn"
                        target="_blank"
                        rel="noreferrer"
                        href="https://tngo.vn/station"
                      >
                        <Bike size={15} />
                        TNGo ↗
                      </a>
                    </>
                  )}
                </div>
              </header>

              <dl
                className="detail-ledger"
                aria-label={t('Bảng thông tin nhanh', 'Quick facts ledger', '实用信息')}
              >
                <div className="ledger-row">
                  <dt>{t('Giờ mở cửa', 'Hours', '开放时间')}</dt>
                  <dd>
                    <strong>
                      {hoursWindowText ||
                        t('Theo giờ thực tế', 'Check local hours', '请核对当日时间')}
                    </strong>
                    {d.hours?.note && <span className="ledger-sub">{d.hours.note}</span>}
                  </dd>
                </div>

                <div className="ledger-row">
                  <dt>{t('Thời lượng', 'Visit pace', '游览建议')}</dt>
                  <dd>
                    <strong>
                      ~{d.visitMinutes ?? 35} {t('phút', 'min', '分钟')}
                    </strong>
                    {d.bestTime && <span className="ledger-sub">{d.bestTime}</span>}
                  </dd>
                </div>

                <div className="ledger-row">
                  <dt>
                    {d.ticketInfo
                      ? t('Vé & Vào cửa', 'Admission', '门票')
                      : t('Khu vực', 'Area', '区域')}
                  </dt>
                  <dd>
                    <span>{d.ticketInfo || `${d.area} · ${d.id}`}</span>
                  </dd>
                </div>

                <div className="ledger-row">
                  <dt>{t('Di chuyển', 'Travel', '交通距离')}</dt>
                  <dd>
                    {km !== null ? (
                      <span>
                        <strong>≈ {km.toFixed(1)} km</strong>
                        <span className="ledger-sub">
                          {t('Đi bộ', 'Walk', '步行')} {travel(km, 0)}p ·{' '}
                          {t('Xe máy', 'Bike', '摩托')} {travel(km, 1)}p · Taxi {travel(km, 2)}p
                        </span>
                      </span>
                    ) : d.point ? (
                      <button
                        type="button"
                        onClick={locate}
                        className="plain ledger-locate-btn"
                        disabled={tracking}
                      >
                        {tracking ? (
                          <LoaderCircle size={14} className="spin" />
                        ) : (
                          <Navigation size={14} />
                        )}
                        {tracking
                          ? t('Đang xác định vị trí…', 'Locating…', '定位中…')
                          : t(
                              'Tính từ vị trí của tôi',
                              'Estimate from my location',
                              '从我的位置估算',
                            )}
                      </button>
                    ) : (
                      <span className="ledger-sub">
                        {t('Chưa xác minh tọa độ GPS', 'GPS unconfirmed', '暂无确认坐标')}
                      </span>
                    )}
                  </dd>
                </div>
              </dl>

              <div
                className="detail-tabs"
                role="tablist"
                aria-label={t('Chi tiết địa điểm', 'Place sections', '地点详情')}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'story'}
                  onClick={() => setTab('story')}
                >
                  {t('Câu chuyện', 'Story', '故事')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'highlights'}
                  onClick={() => setTab('highlights')}
                >
                  {t('Điểm nên xem', 'Highlights', '看点与周边')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'tips'}
                  onClick={() => setTab('tips')}
                >
                  {t('Mẹo tham quan', 'Visitor tips', '游览贴士')}
                </button>
              </div>

              <div className="detail-tab-panel" role="tabpanel">
                {tab === 'story' && (
                  <div className="detail-panel-stack">
                    <p className="detail-summary">{d.summary}</p>
                    {d.story && d.story !== d.summary && <p>{d.story}</p>}
                    {d.history && <p className="detail-history">{d.history}</p>}
                    {d.reflection && <p className="detail-reflection">{d.reflection}</p>}
                  </div>
                )}

                {tab === 'highlights' && (
                  <div className="detail-panel-stack">
                    {d.highlights?.length ? (
                      <ul className="detail-list">
                        {d.highlights.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="detail-summary">{d.summary}</p>
                    )}

                    {!!d.tngoStations?.length && (
                      <div className="detail-subsection">
                        <h4>
                          <Bike size={14} />
                          {isTngo
                            ? t('Trạm TNGo lân cận', 'Nearby TNGo stations', '附近 TNGo 单车站')
                            : t(
                                'Trạm xe đạp TNGo gần nhất',
                                'Nearest TNGo stations',
                                '最近 TNGo 单车站',
                              )}
                        </h4>
                        <div className="detail-tngo-list">
                          {d.tngoStations.map((st) => (
                            <div key={st.id} className="detail-tngo-card">
                              <button
                                type="button"
                                className="detail-tngo-main"
                                onClick={() => show(st.id)}
                              >
                                <span className="tngo-code">{st.code || 'TNGo'}</span>
                                <span className="detail-tngo-info">
                                  <strong>{st.name}</strong>
                                  <small>{st.address}</small>
                                  <small className="detail-tngo-dist">
                                    {st.km < 0.1 ? '< 0.1' : st.km.toFixed(1)} km ·{' '}
                                    {travel(st.km, 0)}p {t('đi bộ', 'walk', '步行')}
                                  </small>
                                </span>
                              </button>
                              <a
                                className="detail-tngo-dir"
                                target="_blank"
                                rel="noreferrer"
                                aria-label={
                                  t('Chỉ đường tới trạm ', 'Directions to ', '前往站点 ') + st.name
                                }
                                href={`https://www.google.com/maps/dir/?api=1&destination=${st.lat},${st.lng}`}
                              >
                                <Navigation size={14} />
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {!!d.nearby?.length && (
                      <div className="detail-subsection">
                        <h4>
                          {t(
                            'Điểm lân cận (trong 2,5 km)',
                            'Nearby stops (within 2.5 km)',
                            '附近景点（2.5公里内）',
                          )}
                        </h4>
                        <div className="detail-nearby">
                          {d.nearby.map((n) => (
                            <button
                              type="button"
                              key={n.id}
                              className="detail-nearby-card"
                              onClick={() => show(n.id)}
                            >
                              {n.image ? (
                                <img src={n.image} alt="" loading="lazy" />
                              ) : (
                                <span className="detail-nearby-thumb" aria-hidden="true">
                                  <MapPin size={15} />
                                </span>
                              )}
                              <span className="detail-nearby-meta">
                                <strong>{n.name}</strong>
                                <small>
                                  {topicLabels[n.topic]} · {n.km < 0.1 ? '< 0.1' : n.km.toFixed(1)}{' '}
                                  km
                                </small>
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {tab === 'tips' && (
                  <div className="detail-panel-stack">
                    <p className="insight">{d.prompt}</p>
                    {!!d.tips?.length && (
                      <ul className="detail-tips">
                        {d.tips.map((tip) => (
                          <li key={tip}>{tip}</li>
                        ))}
                      </ul>
                    )}

                    <div className="detail-subsection">
                      <h4>{t('Bản đồ & Kết nối', 'Maps & Transit', '地图与出行')}</h4>
                      <div className="links detail-links">
                        <a
                          target="_blank"
                          rel="noreferrer"
                          href={'https://www.google.com/maps/dir/?api=1&destination=' + destination}
                        >
                          Google Maps ↗
                        </a>
                        {d.point && (
                          <a
                            target="_blank"
                            rel="noreferrer"
                            href={`https://www.openstreetmap.org/?mlat=${d.point.lat}&mlon=${d.point.lng}#map=17/${d.point.lat}/${d.point.lng}`}
                          >
                            OpenStreetMap ↗
                          </a>
                        )}
                        <a target="_blank" rel="noreferrer" href="https://tngo.vn/station">
                          TNGo ↗
                        </a>
                        <a target="_blank" rel="noreferrer" href="https://www.xanhsm.com/">
                          Xanh SM ↗
                        </a>
                      </div>
                    </div>

                    <footer className="detail-meta-footer">
                      {d.verificationNote && <small>{d.verificationNote}</small>}
                      {d.checkedAt && (
                        <small>
                          {t('Đối chiếu: ', 'Checked: ', '核对日期：')}
                          {d.checkedAt}
                        </small>
                      )}
                      <div className="links detail-sources">
                        {d.sources?.map((s) => (
                          <a key={s.url} href={s.url} target="_blank" rel="noreferrer">
                            <ExternalLink size={12} />
                            {s.publisher ? `${s.publisher} · ${s.title}` : s.title}
                          </a>
                        ))}
                        {!d.sources?.length && d.source?.startsWith('https://') && (
                          <a href={d.source} target="_blank" rel="noreferrer">
                            <ExternalLink size={12} />
                            {t('Nguồn', 'Source', '来源')}
                          </a>
                        )}
                        {d.hours?.url?.startsWith('https://') &&
                          !d.sources?.some((s) => s.url === d.hours?.url) && (
                            <a href={d.hours.url} target="_blank" rel="noreferrer">
                              <ExternalLink size={12} />
                              {t('Giờ mở cửa', 'Hours source', '开放时间来源')}
                            </a>
                          )}
                        {d.photoSource?.startsWith('https://') && (
                          <a href={d.photoSource} target="_blank" rel="noreferrer">
                            {t('Ảnh', 'Photo', '图片')} · {d.author || d.name}
                          </a>
                        )}
                      </div>
                      {d.license && <small>{d.license}</small>}
                    </footer>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="info detail-loading">
            {error ? (
              <p>{t('Không tìm thấy địa điểm', 'Place not found', '没有找到地点')}</p>
            ) : (
              <>
                <div className="detail-skeleton-hero" />
                <div className="detail-skeleton-line wide" />
                <div className="detail-skeleton-line" />
                <p>
                  {t('Đang tải thông tin địa điểm…', 'Loading place details…', '正在加载地点信息…')}
                </p>
              </>
            )}
          </div>
        )}
      </article>
    </dialog>
  );
}
