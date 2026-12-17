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
import { postcard } from '@/lib/postcards';
import { clock } from '@/lib/hours';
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
  openCard,
  cancel,
}: {
  openCard: (trip: ReturnType<typeof postcard>) => void;
  done: (patch: Partial<Profile>) => void;
  cancel: () => void;
}) {
  const {
    user: r,
    catalog,
    t,
    dress,

    text: field,
    notice,
  } = useTrip();
  const [slide, setSlide] = useState(() =>
    Math.max(
      0,
      themes.findIndex((th) => th.id === r.theme),
    ),
  );
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);
  const [savingCard, setSavingCard] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mascotArtRef = useRef<HTMLDivElement>(null);
  const dragOrigin = useRef<number | null>(null);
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
  const indexRail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const rail = indexRail.current;
    const tab = rail?.children[slide];
    if (!rail || !(tab instanceof HTMLElement) || rail.scrollWidth <= rail.clientWidth) return;
    const offset = tab.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    rail.scrollBy({
      left: offset + (tab.offsetWidth - rail.clientWidth) / 2,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }, [slide, theme]);
  const askText = theme && q ? sayTo(q.ask, q.id + '.ask') : null;
  const stagePhoto = customPhoto || cover?.image || '/images/themes/01-footprints.jpg';
  const promptPoses = [
    'think',
    'point',
    'book',
    'camera',
    'map',
    'wave',
    'coffee',
    'laptop',
  ] as const;
  const replyPoses = [
    'happy',
    'love',
    'star',
    'jump',
    'flag',
    'lotus',
    'guitar',
    'kite',
    'banhmi',
  ] as const;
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
      notice(
        t(
          'Đã tải ảnh của bạn lên khung hình.',
          'Uploaded your photo to the card.',
          '已上传你的照片。',
        ),
      );
    } catch {
      notice(
        t('Không thể đọc ảnh đã chọn.', 'Could not read the selected image.', '无法读取所选图片。'),
      );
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
    const active = themes[slide];
    const trip = postcard(active.id, catalog, r);
    const title = field(active.id, 'name', sayTo(active.name));
    const poses = ['map', 'pho', 'camera', 'wave', 'lantern'] as const;
    const start = trip.patch.startMinute!;
    const end = start + trip.patch.hours! * 60;
    const personalize = () => {
      choose(active);
      window.scrollTo(0, 0);
    };
    return (
      <section
        className="discovery album"
        aria-label={t('Chọn hành trình', 'Choose a journey', '选择行程')}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            stepSlide(e.key === 'ArrowLeft' ? -1 : 1);
          }
        }}
      >
        <header className="album-top">
          <span className="script">
            {t('Sài Gòn qua từng trang', 'Saigon, page by page', '一页一页看西贡')}
          </span>
          <span>THÁM VĂN · SAIGONPASS</span>
          <button className="plain" onClick={cancel}>
            <Map size={17} />
            {r.route.length
              ? t('Về lịch trình', 'Back to trip', '返回行程')
              : t('Mở bản đồ', 'Open map', '打开地图')}
          </button>
        </header>
        <div className="feature-spread">
          <div
            className="plate"
            onPointerDown={(e) => {
              if (e.isPrimary) {
                dragOrigin.current = e.clientX;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }}
            onPointerUp={(e) => {
              if (dragOrigin.current !== null && Math.abs(e.clientX - dragOrigin.current) > 40)
                stepSlide(e.clientX < dragOrigin.current ? 1 : -1);
              dragOrigin.current = null;
            }}
            onPointerCancel={() => {
              dragOrigin.current = null;
            }}
          >
            <img key={active.id} src={watercolorArtwork[slide]} alt={title} draggable={false} />
            <Postmark />
            <Companion home profile={r} pose={poses[slide]} onTap={dress} />
          </div>
          <div className="plate-copy">
            <div className="folio">
              <b>0{slide + 1}</b> / 0{count}
              <span>{subtitles[slide]}</span>
            </div>
            <div key={active.id} className="plate-words" aria-live="polite">
              <h1>{title}</h1>
              <p>{field(active.id, 'intro', sayTo(active.intro))}</p>
            </div>
            <div className="plate-meta">
              <strong>
                {trip.stops.length} {t('điểm dừng', 'stops', '站')}
              </strong>
              <span>
                {clock(start)} – {clock(end)}
              </span>
            </div>
            <div className="quick-trip">
              <button
                className="primary"
                disabled={!trip.stops.length}
                onClick={() => openCard(trip)}
              >
                {r.route.length
                  ? t('Dùng lịch mẫu', 'Use itinerary', '应用路线')
                  : t('Mở hành trình', 'View itinerary', '查看行程')}
                <ArrowRight size={18} />
              </button>
              <button className="secondary theme-slide-more" onClick={personalize}>
                {t('Tự chọn · 10 câu hỏi', 'Personalize · 10 questions', '定制 · 10个问题')}
              </button>
            </div>
            {r.route.length > 0 && (
              <small>
                {t(
                  'Dùng lịch mẫu sẽ thay thế lịch hiện tại.',
                  'Using this itinerary replaces your current trip.',
                  '应用路线会替换当前行程。',
                )}
              </small>
            )}
          </div>
        </div>
        <div className="album-line">
          <h2>{t('Năm góc Sài Gòn', 'Five sides of Saigon', '西贡的五个侧面')}</h2>
          <button
            className="circle"
            aria-label={t('Chủ đề trước', 'Previous theme', '上一个主题')}
            onClick={() => stepSlide(-1)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="circle"
            aria-label={t('Chủ đề tiếp theo', 'Next theme', '下一个主题')}
            onClick={() => stepSlide(1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <div ref={indexRail} className="album-index">
          {themes.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={i === slide}
              onClick={() => setSlide(i)}
            >
              <img src={watercolorArtwork[i]} alt="" />
              <span>
                <small>0{i + 1}</small>
                {subtitles[i]}
              </span>
            </button>
          ))}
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
        <Companion profile={r} home pose={mascotPose} onTap={dress} />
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
            {t('Chọn ảnh', 'Upload photo', '上传照片')}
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
          <div className="prompt-row">
            <h2 className="question-title" aria-live="polite">
              {askText}
            </h2>
            <Companion profile={r} home pose={mascotPose} />
          </div>
          {q.kind === 'many' && (
            <small>{t('Có thể chọn nhiều đáp án.', 'Select all that apply.', '可以多选。')}</small>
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
            <button className="primary advance" disabled={!values.length} onClick={() => advance()}>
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
