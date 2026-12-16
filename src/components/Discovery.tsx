'use client';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Map,
  SkipForward,
  Check,
  Upload,
  X,
} from 'lucide-react';
import { derive, fill, say, themes, type Theme } from '@/data/discovery';
import { themeTopics, type Profile, type ItineraryTheme } from '@/lib/journey';
import { brand } from '@/lib/locale-copy';
import { imageData } from '@/lib/photo';
import { useTrip } from './session';
import Brand from './Brand';
import Postmark from './Postmark';
import Companion from './Companion';
import MascotArt from './MascotArt';

const covers = ['HCM-0041', 'HCM-NEW-0172', 'HCM-0051', 'HCM-0002', 'HCM-0057'];
const watercolorArtwork = [
  '/images/themes/01-footprints.jpg',
  '/images/themes/02-taste.jpg',
  '/images/themes/03-architecture.jpg',
  '/images/themes/04-soul.jpg',
  '/images/themes/05-thousand.jpg',
];

function loadBitmap(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image'));
    img.src = src;
  });
}

async function svgNodeToImage(svg: SVGSVGElement, width: number, height: number, color?: string) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  if (color) clone.style.color = color;
  const serialized = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    return await loadBitmap(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}
export default function Discovery({
  done,
  cancel,
}: {
  done: (patch: Partial<Profile>) => void;
  cancel: () => void;
}) {
  const {
    user: r,
    catalog,
    t,
    dress,
    account,
    titles,
    text: field,
    notice,
    setMascotQuestion,
  } = useTrip();
  const [slide, setSlide] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);
  const [savingCard, setSavingCard] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mascotArtRef = useRef<HTMLDivElement>(null);
  const dragOrigin = useRef<{ x: number; moved: boolean } | null>(null);
  const wheelLock = useRef(0);
  const [theme, choose] = useState<Theme | null>(null),
    [index, move] = useState(0);
  const [answers, setAnswers] = useState<Profile['answers']>({});
  const [picked, pick] = useState<string[]>([]),
    [text, write] = useState('');
  const photoIndex = theme ? themes.indexOf(theme) : slide;
  const cover = catalog.find(
    (p) => p.id === (photoIndex == null ? 'HCM-0049' : covers[photoIndex]),
  );
  const q = theme?.questions[index];
  const sayTo = (line: readonly [string, string, string], key?: string) =>
    fill(key && theme ? field(theme.id, key, say(line, r.lang)) : say(line, r.lang), r);
  const subtitles = [
    t('Lịch sử và di sản', 'History and heritage', '历史遗产'),
    t('Ẩm thực và cà phê', 'Food and coffee', '美食与咖啡'),
    t('Kiến trúc và nhiếp ảnh', 'Architecture and photos', '建筑摄影'),
    t('Văn hóa và đời sống', 'Culture and local life', '本地文化'),
    t('Kết hợp nhiều sở thích', 'A mix of interests', '多样体验'),
  ];
  const count = themes.length;
  const stepSlide = (delta: number) => setSlide((prev) => (prev + delta + count) % count);
  const askText = theme && q ? sayTo(q.ask, q.id + '.ask') : null;
  useEffect(() => {
    if (!askText || !q) {
      setMascotQuestion(null);
      return;
    }
    setMascotQuestion({ text: askText, progress: `${index + 1} / 10` });
    return () => setMascotQuestion(null);
  }, [askText, index, q, setMascotQuestion]);
  const stagePhoto = customPhoto || cover?.image || '/images/themes/01-footprints.jpg';
  const promptPoses = ['think', 'point', 'book', 'camera', 'map', 'wave', 'coffee', 'laptop'] as const;
  const replyPoses = ['happy', 'love', 'star', 'jump', 'flag', 'lotus', 'guitar', 'kite', 'banhmi'] as const;
  const mascotPose = picked.length
    ? replyPoses[(index + picked.length) % replyPoses.length]
    : q
      ? promptPoses[index % promptPoses.length]
      : 'wave';

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const cropped = await imageData(file);
      setCustomPhoto(cropped.toDataURL('image/jpeg', 0.92));
      notice(t('Đã tải ảnh của bạn lên khung hình.', 'Uploaded your photo to the card.', '已上传你的照片。'));
    } catch {
      notice(t('Không thể đọc ảnh đã chọn.', 'Could not read the selected image.', '无法读取所选图片。'));
    }
  }

  async function savePostcard() {
    if (savingCard) return;
    setSavingCard(true);
    try {
      const W = 960;
      const H = 1280;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('canvas');

      // Base postcard paper
      ctx.fillStyle = '#f2dfad';
      ctx.fillRect(0, 0, W, H);

      // Tham Van logo & wordmark at top
      try {
        const logoImg = await loadBitmap('/images/logo.png');
        const brandName = brand(r.lang);
        ctx.font = '700 28px Lora, Georgia, serif';
        const textWidth = ctx.measureText(brandName).width;
        const iconSize = 36;
        const gap = 10;
        const startX = (W - (iconSize + gap + textWidth)) / 2;
        ctx.drawImage(logoImg, startX, 34, iconSize, iconSize);
        ctx.fillStyle = '#0d3b2e';
        ctx.textBaseline = 'middle';
        ctx.fillText(brandName, startX + iconSize + gap, 53);
      } catch {
        ctx.font = '700 28px Lora, Georgia, serif';
        ctx.fillStyle = '#0d3b2e';
        ctx.textAlign = 'center';
        ctx.fillText(brand(r.lang), W / 2, 53);
        ctx.textAlign = 'left';
      }

      // Poster heading "Sài Gòn"
      ctx.font = 'italic 600 118px Lora, Georgia, serif';
      ctx.fillStyle = '#0d3b2e';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('Sài Gòn', W / 2, 86);
      ctx.textAlign = 'left';

      // Arched photo frame (excluding question bubble and action buttons)
      const px = Math.round(W * 0.06);
      const py = Math.round(H * 0.25);
      const pw = Math.round(W * 0.88);
      const ph = Math.round(H * 0.7);
      const archH = Math.round(ph * 0.54);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px, py + ph);
      ctx.lineTo(px, py + archH);
      ctx.ellipse(px + pw / 2, py + archH, pw / 2, archH, 0, Math.PI, 0, false);
      ctx.lineTo(px + pw, py + ph);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = '#dfe7dd';
      ctx.fillRect(px, py, pw, ph);

      try {
        const bgImg = await loadBitmap(stagePhoto);
        const scale = Math.max(pw / bgImg.width, ph / bgImg.height);
        const dw = bgImg.width * scale;
        const dh = bgImg.height * scale;
        ctx.drawImage(bgImg, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
      } catch {
        // Ignore broken photo URL and keep background tint
      }
      ctx.restore();

      // Postal stamp
      const postmarkSvg = stageRef.current?.querySelector<SVGSVGElement>('svg.postmark');
      if (postmarkSvg) {
        try {
          const stampImg = await svgNodeToImage(postmarkSvg, 288, 182, '#9e3528');
          ctx.save();
          ctx.translate(W * 0.04 + 144, H * 0.23 + 91);
          ctx.rotate((-13 * Math.PI) / 180);
          ctx.drawImage(stampImg, -144, -91, 288, 182);
          ctx.restore();
        } catch {
          /* skip stamp if serialization unavailable */
        }
      }

      // Mascot character in bottom-right (no question box included)
      const mascotSvg = mascotArtRef.current?.querySelector<SVGSVGElement>('svg');
      if (mascotSvg) {
        const mw = Math.round(W * 0.39);
        const mh = Math.round((mw * 310) / 240);
        const mx = Math.round(W * 0.96 - mw);
        const my = Math.round(H * 0.96 - mh);
        const mascotImg = await svgNodeToImage(mascotSvg, 240, 310);
        ctx.drawImage(mascotImg, mx, my, mw, mh);
      }

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('export');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `tham-van-${theme?.id || 'saigon'}.png`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      notice(
        t(
          'Đã lưu ảnh Thám Văn kèm mascot về máy.',
          'Saved your Tham Van postcard with the mascot.',
          '已保存含吉祥物的探闻明信片。',
        ),
      );
    } catch {
      notice(
        t(
          'Chưa xuất được ảnh. Hãy thử upload ảnh trực tiếp từ máy.',
          'Could not export image. Try uploading a local photo.',
          '无法导出图片，请尝试上传本地照片。',
        ),
      );
    } finally {
      setSavingCard(false);
    }
  }
  const option = q?.options?.find((o) => picked.includes(o.id) && o.reply);
  const reply = option?.reply ?? q?.reply;
  function visit(n: number, data: Profile['answers']) {
    const question = theme?.questions[n],
      values = question ? (data[question.id] ?? []) : [];
    pick(values.filter((v) => question?.options?.some((o) => o.id === v)));
    write(
      question?.kind === 'text'
        ? (values.find((v) => !question.options?.some((o) => o.id === v)) ?? '')
        : '',
    );
    move(n);
    window.scrollTo(0, 0);
  }
  function complete(id: ItineraryTheme, data: Profile['answers']) {
    const d = derive(data);
    const topics = Array.from(new Set([...(d.topics ?? []), ...themeTopics[id]]));
    const patch =
      id === 'night'
        ? { startMinute: 1020, hours: 5, transport: 1 }
        : id === 'history'
          ? { startMinute: 540, hours: 5 }
          : {};
    const startMinute =
      'startMinute' in patch && patch.startMinute !== undefined
        ? patch.startMinute
        : (d.startMinute ?? r.startMinute);
    const hours = Math.min(patch.hours ?? d.hours ?? r.hours, (1440 - startMinute) / 60);
    if (r.answers.t07 && !data.t07) data = { ...data, t07: r.answers.t07 };
    done({ ...d, ...patch, hours, theme: id, topics, answers: data });
  }
  const values = [...picked, ...(text.trim() ? [text.trim()] : [])];
  function advance(skip = false) {
    if (!q || !theme) return;
    const data = { ...answers };
    if (skip || !values.length) delete data[q.id];
    else data[q.id] = values;
    if (index + 1 === theme.questions.length) complete(theme.id, data);
    else {
      setAnswers(data);
      visit(index + 1, data);
    }
  }
  function back() {
    if (index > 0 && q) {
      const keep = { ...answers, [q.id]: values };
      setAnswers(keep);
      visit(index - 1, keep);
    } else {
      choose(null);
      setAnswers({});
      pick([]);
      write('');
      move(0);
    }
  }
  if (!theme || !q) {
    const activeTheme = themes[slide];
    return (
      <section
        className="discovery discovery-carousel"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            stepSlide(-1);
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            stepSlide(1);
          }
        }}
      >
        <div className="carousel-top">
          <div className="carousel-lead">
            <Companion profile={r} home pose="wave" onTap={dress} />
            <div>
              <div className="carousel-brand-row">
                <Brand lang={r.lang} />
                <span className="carousel-kicker">0{slide + 1} / 0{count}</span>
              </div>
              <h1>
                {t('Đi đâu cùng ', 'Where to with ', '和')}
                <em>{r.name}</em>
                {t('?', '?', '去哪儿？')}
              </h1>
              <p>
                {titles.journey}
                {account ? (
                  <span className="carousel-ai-note">
                    {' '}
                    {t(
                      'AI gợi ý điểm dừng theo sở thích và thời gian bạn có.',
                      'AI uses preferences and trip duration to suggest stops.',
                      'AI 会根据偏好和游玩时间推荐地点。',
                    )}
                  </span>
                ) : null}
              </p>
            </div>
          </div>
          <div className="carousel-tools">
            <button type="button" className="plain" onClick={cancel}>
              <Map size={16} />
              {t('Mở bản đồ', 'Open map', '打开地图')}
            </button>
          </div>
        </div>

        <div
          className="carousel-stage"
          data-dragging={dragging ? 'true' : undefined}
          onWheel={(e) => {
            const absX = Math.abs(e.deltaX);
            const absY = Math.abs(e.deltaY);
            if (absX > 18 || (e.shiftKey && absY > 18)) {
              const now = Date.now();
              if (now - wheelLock.current < 280) return;
              wheelLock.current = now;
              const dir = (absX >= absY ? e.deltaX : e.deltaY) > 0 ? 1 : -1;
              stepSlide(dir);
            }
          }}
          onPointerDown={(e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            dragOrigin.current = { x: e.clientX, moved: false };
            setDragging(true);
            setDragX(0);
          }}
          onPointerMove={(e) => {
            if (!dragOrigin.current) return;
            const delta = e.clientX - dragOrigin.current.x;
            if (Math.abs(delta) > 6) dragOrigin.current.moved = true;
            setDragX(Math.max(-160, Math.min(160, delta)));
          }}
          onPointerUp={() => {
            if (!dragOrigin.current) return;
            if (dragX < -46) stepSlide(1);
            else if (dragX > 46) stepSlide(-1);
            setDragging(false);
            setDragX(0);
            window.setTimeout(() => {
              dragOrigin.current = null;
            }, 0);
          }}
          onPointerCancel={() => {
            dragOrigin.current = null;
            setDragging(false);
            setDragX(0);
          }}
        >
          <div className="carousel-track">
            {themes.map((th, i) => {
              const diff =
                ((i - slide + count + Math.floor(count / 2)) % count) - Math.floor(count / 2);
              const isCenter = diff === 0;
              const isSide = Math.abs(diff) === 1;
              const titleText = field(th.id, 'name', sayTo(th.name));
              const tx = diff * 92 + dragX / 4;
              const sc = isCenter ? 1 : isSide ? 0.84 : 0.72;
              return (
                <article
                  key={th.id}
                  className="theme-slide"
                  data-pos={diff}
                  data-active={isCenter ? 'true' : undefined}
                  aria-hidden={!isCenter && !isSide}
                  style={{
                    transform: `translate3d(${tx}%, 0, 0) scale(${sc})`,
                    opacity: isCenter ? 1 : isSide ? 0.78 : 0,
                    zIndex: isCenter ? 4 : isSide ? 2 : 1,
                    pointerEvents: isCenter || isSide ? 'auto' : 'none',
                  }}
                  onClick={() => {
                    if (dragOrigin.current?.moved) return;
                    if (!isCenter) {
                      setSlide(i);
                      return;
                    }
                    choose(th);
                    window.scrollTo(0, 0);
                  }}
                >
                  <img src={watercolorArtwork[i]} alt={titleText} draggable={false} />
                  {isCenter && (
                    <button
                      type="button"
                      className="theme-slide-more"
                      onClick={(e) => {
                        e.stopPropagation();
                        choose(th);
                        window.scrollTo(0, 0);
                      }}
                    >
                      {t('Tìm hiểu thêm', 'Learn more', '了解更多')}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        <div className="carousel-nav">
          <button
            type="button"
            className="circle carousel-arrow"
            aria-label={t('Chủ đề trước', 'Previous theme', '上一个主题')}
            onClick={() => stepSlide(-1)}
          >
            <ChevronLeft size={20} />
          </button>
          <div className="carousel-caption" aria-live="polite">
            <h2>{field(activeTheme.id, 'name', sayTo(activeTheme.name))}</h2>
            <p>{subtitles[slide]}</p>
            <div
              className="carousel-dots"
              role="tablist"
              aria-label={t('Chọn chủ đề', 'Themes', '主题')}
            >
              {themes.map((th, i) => (
                <button
                  key={th.id}
                  type="button"
                  role="tab"
                  aria-selected={slide === i}
                  aria-label={field(th.id, 'name', sayTo(th.name))}
                  onClick={() => setSlide(i)}
                />
              ))}
            </div>
          </div>
          <button
            type="button"
            className="circle carousel-arrow"
            aria-label={t('Chủ đề tiếp theo', 'Next theme', '下一个主题')}
            onClick={() => stepSlide(1)}
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="quick-trip carousel-actions">
          <button type="button" className="primary" onClick={() => complete('thousand', {})}>
            <ArrowRight size={16} />
            {t('Bắt đầu hành trình', 'Start journey', '开始行程')}
          </button>
          <button type="button" className="secondary" onClick={cancel}>
            {t('Bỏ qua', 'Skip', '跳过')}
          </button>
        </div>
      </section>
    );
  }
  return (
    <section className="discovery snow-survey">
      <div className="winter-stage" ref={stageRef}>
        <div className="poster-brand">
          <Brand lang={r.lang} />
        </div>
        <div className="poster-title" aria-hidden="true">
          Sài Gòn
        </div>
        <div className="poster-photo">
          {stagePhoto && <img key={stagePhoto} src={stagePhoto} alt={cover?.name || 'Sài Gòn'} />}
        </div>
        <Postmark />
        <Companion
          profile={r}
          home
          pose={mascotPose}
          onTap={dress}
        />
        <div className="winter-stage-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => void handleUpload(e)}
          />
          <button
            type="button"
            className="winter-action"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} />
            {t('Upload ảnh', 'Upload photo', '上传照片')}
          </button>
          {customPhoto && (
            <button
              type="button"
              className="winter-action winter-action-icon"
              aria-label={t('Dùng lại ảnh địa điểm', 'Reset to place photo', '恢复景点照片')}
              title={t('Dùng lại ảnh địa điểm', 'Reset to place photo', '恢复景点照片')}
              onClick={() => setCustomPhoto(null)}
            >
              <X size={14} />
            </button>
          )}
          <button
            type="button"
            className="winter-action primary"
            disabled={savingCard}
            onClick={() => void savePostcard()}
          >
            <Download size={15} />
            {savingCard ? t('Đang lưu…', 'Saving…', '保存中…') : t('Lưu', 'Save', '保存')}
          </button>
        </div>
        <div ref={mascotArtRef} className="mascot-export-source" aria-hidden="true">
          <MascotArt profile={r} pose={mascotPose} />
        </div>
      </div>
      <div className="story-panel">
        <div className="story-top">
          <button
            type="button"
            className="circle"
            onClick={back}
            aria-label={t('Quay lại', 'Back', '返回')}
          >
            <ArrowLeft size={17} />
          </button>
          <b>{sayTo(theme.name, 'name')}</b>
          <span>{index + 1} / 10</span>
        </div>
        <div key={q.id} className="dialogue">
          <progress max={10} value={index + 1} />
          {r.motion === 'hidden' && <h2>{askText}</h2>}
          {q.kind === 'many' && (
            <small>
              {t('Có thể chọn nhiều đáp án.', 'Select all that apply.', '可以多选。')}
            </small>
          )}
          <div className="answers">
            {q.options?.map((o) => (
              <button
                key={o.id}
                aria-pressed={picked.includes(o.id)}
                onClick={() =>
                  pick(
                    q.kind === 'many'
                      ? picked.includes(o.id)
                        ? picked.filter((x) => x !== o.id)
                        : [...picked, o.id]
                      : [o.id],
                  )
                }
              >
                {sayTo(o.label, o.id + '.label')}
                {picked.includes(o.id) && <Check size={17} />}
              </button>
            ))}
          </div>
          {q.kind === 'text' && (
            <textarea
              maxLength={80}
              aria-label={sayTo(q.ask)}
              value={text}
              placeholder={
                q.hint
                  ? sayTo(q.hint, q.id + '.hint')
                  : t('Nhập câu trả lời', 'Type your answer', '输入答案')
              }
              onChange={(e) => write(e.target.value)}
            />
          )}
          {values.length > 0 && reply && (
            <p className="reply" aria-live="polite">
              {sayTo(reply, (option?.reply ? option.id : q.id) + '.reply')}
            </p>
          )}
          <div className="row survey-actions">
            {!q.required ? (
              <button className="plain skip-question" onClick={() => advance(true)}>
                <SkipForward size={16} />
                {t('Bỏ qua câu này', 'Skip question', '跳过此题')}
              </button>
            ) : (
              <small>{t('Cần trả lời', 'Required', '必答')}</small>
            )}
            <button
              className="primary advance"
              disabled={!values.length}
              onClick={() => advance()}
            >
              {index === 9
                ? t('Xem hành trình', 'View trip', '查看行程')
                : t('Tiếp tục', 'Continue', '继续')}
              <ArrowRight size={16} />
            </button>
          </div>
          <button className="plain" onClick={backToThemes}>
            {t('Chọn chủ đề khác', 'Change theme', '更换主题')}
          </button>
        </div>
      </div>
    </section>
  );
  function backToThemes() {
    window.scrollTo(0, 0);
    choose(null);
    move(0);
    pick([]);
    write('');
    setAnswers({});
  }
}
