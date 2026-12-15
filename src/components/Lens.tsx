'use client';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import {
  Camera,
  ImagePlus,
  ScanQrCode,
  X,
  Radio,
  MapPin,
  Send,
  ChevronLeft,
  ScanLine,
  Square,
  SwitchCamera,
  History,
  Sparkles,
  LoaderCircle,
  ChevronDown,
} from 'lucide-react';
import { useTrip, post } from './session';
import { imageData, qr } from '@/lib/photo';
import { distance, resolveCode } from '@/lib/journey';
import Companion from './Companion';

type Answer = {
  id: string | null;
  object: string;
  description: string;
  context: string;
  history: string;
  source: string;
  evidence: string;
  address: string;
};
function fingerprint(canvas: HTMLCanvasElement) {
  const small = document.createElement('canvas');
  small.width = 24;
  small.height = 16;
  const c = small.getContext('2d')!;
  c.drawImage(canvas, 0, 0, 24, 16);
  return c.getImageData(0, 0, 24, 16).data;
}
function difference(a: Uint8ClampedArray, b?: Uint8ClampedArray) {
  if (!b) return Infinity;
  let sum = 0;
  for (let i = 0; i < a.length; i += 4)
    sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
  return sum / (a.length * 0.75);
}
export default function Lens() {
  const {
    user,
    catalog,
    show,
    t,
    titles,
    account,
    login,
    spot,
    locate,
    back,
    tracking,
    clearLocation,
  } = useTrip();
  const [active, start] = useState(false),
    [ready, setReady] = useState(false),
    [photo, preview] = useState(''),
    [message, note] = useState(''),
    [code, enter] = useState(''),
    [consent, accept] = useState(false),
    [live, broadcast] = useState(''),
    [answer, setAnswer] = useState<Answer | null>(null),
    [busy, wait] = useState(false),
    [artifact, setArtifact] = useState(false),
    [question, ask] = useState(''),
    [count, counter] = useState(0);
  const [history, remember] = useState<{ question: string; answer: string }[]>([]);
  const [lastQuestion, asked] = useState('');
  const [selfie, flip] = useState(false);
  const [wantsLive, intent] = useState(false);
  const [pending, setPending] = useState('');
  const queuedQuestion = useRef('');
  function queue(value: string) {
    queuedQuestion.current = value;
    setPending(value);
  }
  const [expanded, expand] = useState(false);
  const codes = useRef<HTMLDialogElement>(null);
  const archive = useRef<HTMLDialogElement>(null);
  const answerBox = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    function adjust() {
      if (!page.current || !viewport || viewport.scale !== 1) return;
      page.current.style.setProperty('--camera-height', viewport.height + 'px');
      page.current.style.setProperty('--camera-top', viewport.offsetTop + 'px');
    }
    adjust();
    viewport.addEventListener('resize', adjust);
    viewport.addEventListener('scroll', adjust);
    return () => {
      viewport.removeEventListener('resize', adjust);
      viewport.removeEventListener('scroll', adjust);
    };
  }, []);
  const generation = useRef({ epoch: 0 });
  const camera = useRef<HTMLVideoElement>(null),
    request = useRef<AbortController | null>(null);
  const frame = useRef<{
    last?: Uint8ClampedArray;
    prev?: Uint8ClampedArray;
    time: number;
    expires: number;
    count: number;
  }>({ time: 0, expires: 0, count: 0 });
  function pause() {
    generation.current.epoch++;
    request.current?.abort();
    request.current = null;
    wait(false);
    broadcast('');
    intent(false);
    queue('');
  }
  function stop() {
    pause();
    start(false);
    setReady(false);
    accept(false);
  }
  function reset() {
    setAnswer(null);
    setArtifact(false);
    asked('');
    ask('');
    remember([]);
    expand(false);
    note('');
    preview('');
    counter(0);
  }
  function identify(raw: string) {
    const incense = raw.trim().toLowerCase() === 'thamvan:object:incense-burner';
    const p = resolveCode(raw, catalog) || catalog.find((p) => p.name === raw.trim());
    if (!p && !incense) {
      note(
        t(
          'Mã chưa có trong danh bạ. Không mở liên kết lạ.',
          'Unrecognized code. External links stay closed.',
          '未知二维码，未打开外部链接。',
        ),
      );
      return false;
    }
    codes.current?.close();
    stop();
    reset();
    if (incense) setArtifact(true);
    else if (p) show(p.id);
    return true;
  }
  function endSession() {
    if (queuedQuestion.current) ask(queuedQuestion.current);
    queue('');
    broadcast('');
  }
  async function analyze(image: string, key = '', q = '') {
    if (!consent || !account || request.current || !image) return;
    const controller = new AbortController();
    request.current = controller;
    wait(true);
    note('');
    try {
      const nearby = spot
        ? catalog
            .filter((p) => p.point && distance(spot, p.point) < 1)
            .sort((a, b) => distance(spot, a.point!) - distance(spot, b.point!))
            .slice(0, 12)
            .map((p) => p.id)
        : [];
      const out: Answer = await post(
        'lens',
        {
          image,
          lang: user.lang,
          nearby,
          question: q,
          live: key || undefined,
          previous: q
            ? history.slice(-3).map((turn) => ({ ...turn, answer: turn.answer.slice(0, 480) }))
            : undefined,
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setAnswer(out);
      asked(q);
      if (q) remember((items) => [...items.slice(-9), { question: q, answer: out.description }]);
      expand(false);
      if (answerBox.current) answerBox.current.scrollTop = 0;
      setArtifact(out.id === 'incense-burner');
      if (key) {
        const n = ++frame.current.count;
        counter(n);
        if (n >= 10) {
          endSession();
          note(
            t(
              'Đã đủ 10 lần phân tích. Camera vẫn quét QR.',
              '10 analyses complete. QR scanning continues.',
              '已分析10次，继续扫码。',
            ),
          );
        }
      }
    } catch (e) {
      if (controller.signal.aborted) return;
      endSession();
      if (q) ask(q);
      const status = e instanceof Error ? e.message : '';
      note(
        status === '429'
          ? t(
              'Đã hết lượt hoặc cần chờ giữa hai lần quét.',
              'Scan limit or cooldown reached.',
              '扫描次数已达上限或需稍候。',
            )
          : status === '401'
            ? t(
                'Hãy đăng nhập và xác nhận email để dùng AI.',
                'Sign in and verify your email to use AI.',
                '请登录并验证邮箱。',
              )
            : t(
                'Không kết nối được AI. Bạn vẫn quét QR được trên máy.',
                'AI unavailable. On-device QR still works.',
                'AI 暂不可用，仍可扫码。',
              ),
      );
    } finally {
      if (request.current === controller) {
        request.current = null;
        wait(false);
      }
    }
  }
  const expire = useEffectEvent(() => {
    pause();
    note(t('Đã dừng Live sau 90 giây.', 'Live ended after 90 seconds.', '直播90秒后已停止。'));
  });
  useEffect(() => {
    if (!live) return;
    const timer = setTimeout(() => expire(), Math.max(0, frame.current.expires - Date.now()));
    return () => clearTimeout(timer);
  }, [live]);
  const scan = useEffectEvent(async (el: HTMLVideoElement, closed: () => boolean) => {
    if (document.hidden || !el.videoWidth || document.querySelector('dialog[open]')) return;
    const epoch = generation.current.epoch;
    const canvas = await imageData(el),
      raw = await qr(canvas);
    if (closed() || document.hidden || epoch !== generation.current.epoch) return;
    if (raw) {
      identify(raw);
      return;
    }
    if (
      !live ||
      !consent ||
      question.trim() ||
      pending ||
      expanded ||
      document.activeElement?.closest('.lens-question')
    )
      return;
    const f = frame.current,
      now = Date.now();
    if (now >= f.expires) return;
    const current = fingerprint(canvas),
      steady = difference(current, f.prev) < 13;
    f.prev = current;
    if (!steady || request.current || now - f.time < 6000 || difference(current, f.last) < 19)
      return;
    f.time = now;
    f.last = current;
    void analyze(canvas.toDataURL('image/jpeg', 0.8), live);
  });
  const report = useEffectEvent((failed: boolean) =>
    note(
      failed
        ? t(
            'Không mở được camera. Kiểm tra quyền truy cập trên HTTPS hoặc chọn ảnh.',
            'Check camera permission and HTTPS, or upload a photo.',
            '请检查相机权限或上传照片。',
          )
        : t('Chưa đọc được khung hình.', 'Could not read frame.', '无法读取画面。'),
    ),
  );
  const cameraFailed = useEffectEvent(() => {
    stop();
    report(true);
  });
  const hide = useEffectEvent(() => {
    if (document.hidden) stop();
  });
  useEffect(() => {
    const lifecycle = generation.current;
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      lifecycle.epoch++;
      request.current?.abort();
    };
  }, []);
  useEffect(() => {
    if (!active) return;
    let closed = false,
      stream: MediaStream | undefined,
      timer: ReturnType<typeof setTimeout>;
    const el = camera.current!;
    async function loop() {
      if (closed) return;
      try {
        await scan(el, () => closed);
      } catch {
        if (!closed) report(false);
      }
      if (!closed) timer = setTimeout(loop, 480);
    }
    async function run() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: selfie ? 'user' : 'environment' }, width: { ideal: 1280 } },
        });
        if (closed) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        el.srcObject = stream;
        await el.play();
        if (closed) return;
        setReady(true);
        void loop();
      } catch {
        if (!closed) {
          cameraFailed();
        }
      }
    }
    void run();
    return () => {
      closed = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
      el.srcObject = null;
    };
  }, [active, selfie]);
  async function capture(input: File | HTMLVideoElement) {
    pause();
    reset();
    try {
      const canvas = await imageData(input);
      stop();
      const raw = await qr(canvas);
      if (raw) {
        identify(raw);
        return;
      }
      preview(canvas.toDataURL('image/jpeg', 0.83));
    } catch {
      note(t('Ảnh không đọc được.', 'Cannot read photo.', '图片无效。'));
    }
  }
  function openCamera(liveRequested = false) {
    pause();
    accept(false);
    reset();
    start(true);
    intent(liveRequested);
  }
  function toggleLive(approved = consent) {
    if (live) {
      pause();
      return;
    }
    if (!account) return login();
    if (!active) {
      openCamera(true);
      return;
    }
    if (!approved) {
      intent(true);
      return;
    }
    intent(false);
    frame.current = { time: 0, expires: Date.now() + 90000, count: 0 };
    counter(0);
    note('');
    setAnswer(null);
    broadcast(crypto.randomUUID());
  }
  const submitQuestion = useEffectEvent(async (q: string) => {
    const epoch = generation.current.epoch;
    try {
      const image =
        photo ||
        (camera.current?.videoWidth
          ? (await imageData(camera.current)).toDataURL('image/jpeg', 0.8)
          : '');
      if (epoch !== generation.current.epoch || document.hidden) return;
      if (!image) throw Error();
      if (request.current) return;
      if (live) frame.current.time = Date.now();
      queue('');
      void analyze(image, live, q);
    } catch {
      queue('');
      ask(q);
      report(false);
    }
  });
  useEffect(() => {
    if (!pending || busy || !consent || (!photo && !ready)) return;
    void submitQuestion(pending);
  }, [pending, busy, consent, photo, ready]);
  const nearest =
    spot && answer && !answer.id
      ? catalog
          .flatMap((p) => (p.point ? [{ p, km: distance(spot, p.point) }] : []))
          .filter((x) => x.km < 0.5)
          .sort((a, b) => a.km - b.km)[0]
      : undefined;
  const found = catalog.find((p) => p.id === answer?.id);
  const title = titles.lens;
  const canAsk = !!account && consent && (ready || !!photo);
  const startText = t('Mở camera', 'Open camera', '打开相机');
  const shot = active ? t('Chụp ảnh', 'Capture', '拍照') : startText;
  const gpsText = tracking
    ? t('Tắt định vị', 'Disable location', '关闭定位')
    : t('Gợi ý gần tôi', 'Nearby hints', '附近提示');
  return (
    <section
      ref={page}
      className="lens-page"
      data-mode={live ? 'live' : active ? 'scan' : photo ? 'photo' : 'idle'}
      data-ready={ready}
      data-response={!!answer || artifact}
    >
      <div className="lens-head">
        <button
          className="lens-exit lens-icon"
          aria-label={t('Quay lại', 'Back', '返回')}
          onClick={() => {
            stop();
            back();
          }}
        >
          <ChevronLeft size={25} />
        </button>
        <h1>{title}</h1>
        <button
          className="lens-icon manual-open"
          aria-label={t('Nhập mã QR', 'Enter QR code', '输入二维码')}
          onClick={() => codes.current?.showModal()}
        >
          <ScanQrCode size={21} />
          <span>QR</span>
        </button>
      </div>
      <div className="lens-layout">
        <section className="lens-camera">
          <div className="viewfinder">
            {active ? (
              <video ref={camera} playsInline muted />
            ) : photo ? (
              <img src={photo} alt={t('Ảnh chụp', 'Photo', '照片')} />
            ) : (
              <button className="open-camera" onClick={() => openCamera()}>
                <ScanLine size={54} strokeWidth={1.5} />
                <strong>{t('Chạm để mở camera', 'Tap to open camera', '点击打开相机')}</strong>
                <span>
                  {t(
                    'Nhận diện địa điểm và quét QR',
                    'Recognize landmarks and scan QR codes',
                    '识别地标和二维码',
                  )}
                </span>
              </button>
            )}
            {!photo && (
              <div className="lens-reticle" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </div>
            )}
            {active && (
              <span className="recording" role="status">
                <i />
                {live
                  ? 'LIVE · ' + count + '/10'
                  : ready
                    ? t('Tự quét QR', 'Auto QR', '自动扫码')
                    : t('Đang mở…', 'Starting…', '正在打开…')}
              </span>
            )}
            {(active || photo) && (
              <div className="lens-tools">
                <button
                  className="lens-icon"
                  aria-label={
                    photo
                      ? t('Bỏ ảnh', 'Discard photo', '移除照片')
                      : t('Tắt camera', 'Stop camera', '关闭相机')
                  }
                  onClick={() => {
                    stop();
                    reset();
                  }}
                >
                  <X size={20} />
                </button>
                {active && (
                  <button
                    className="lens-icon"
                    aria-label={t('Đổi camera', 'Switch camera', '切换摄像头')}
                    disabled={!ready}
                    onClick={() => {
                      pause();
                      setReady(false);
                      setAnswer(null);
                      flip((v) => !v);
                    }}
                  >
                    <SwitchCamera size={21} />
                  </button>
                )}
                <button
                  className="lens-icon"
                  aria-label={gpsText}
                  title={gpsText}
                  aria-pressed={tracking}
                  onClick={tracking ? clearLocation : locate}
                >
                  <MapPin size={19} />
                </button>
              </div>
            )}
          </div>
          <div className="lens-actions">
            <label className="upload lens-tool">
              <ImagePlus size={23} />
              {t('Chọn ảnh', 'Upload', '选图')}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (file.size > 12582912) note(t('Tối đa 12 MB', '12 MB maximum', '最多12 MB'));
                    else void capture(file);
                  }
                  e.target.value = '';
                }}
              />
            </label>
            <button
              className="shutter"
              aria-label={shot}
              disabled={active && !ready}
              onClick={() =>
                active && camera.current ? void capture(camera.current) : openCamera()
              }
            >
              <Camera size={26} />
              <span>{shot}</span>
            </button>
            {photo ? (
              <button
                className="analyze lens-tool"
                disabled={busy}
                onClick={() =>
                  !account
                    ? login()
                    : consent
                      ? void analyze(photo)
                      : note(
                          t(
                            'Hãy đồng ý gửi ảnh trước khi phân tích.',
                            'Allow image sharing to analyze.',
                            '请先同意发送图片。',
                          ),
                        )
                }
              >
                <Sparkles size={22} />
                {t('Phân tích', 'Analyze', '分析')}
              </button>
            ) : (
              <button
                className="live-button lens-tool"
                aria-pressed={!!live}
                disabled={active && !ready}
                onClick={() => toggleLive()}
              >
                {live ? <Square size={18} fill="currentColor" /> : <Radio size={24} />}{' '}
                {live ? t('Dừng Live', 'Stop Live', '停止直播') : 'Live'}
              </button>
            )}
          </div>
        </section>
        <section className="lens-talk">
          <div className="lens-guide">
            <Companion
              profile={user}
              pose={busy ? 'think' : answer || artifact ? 'happy' : 'camera'}
            />
            <div className="lens-bubble">
              <div className="lens-author">
                <strong>{user.name}</strong>
                {!!history.length && (
                  <button
                    aria-label={t('Xem hội thoại', 'Chat history', '聊天记录')}
                    onClick={() => archive.current?.showModal()}
                  >
                    <History size={18} />
                  </button>
                )}
              </div>
              {!answer && !artifact && !busy && !message && (
                <p>
                  {live
                    ? t(
                        'Giữ yên máy một chút hoặc hỏi mình về cảnh trước mắt.',
                        'Hold steady or ask about this scene.',
                        '请保持稳定或向我提问。',
                      )
                    : active
                      ? t(
                          'Đưa mã QR vào khung hoặc bật Live để hỏi mình.',
                          'Scan a QR code or start Live to ask me.',
                          '扫描二维码或开启实时问答。',
                        )
                      : photo
                        ? t(
                            'Bạn muốn biết gì về ảnh này?',
                            'What would you like to know about this photo?',
                            '想了解这张照片的什么内容？',
                          )
                        : t(
                            'Bạn thấy điều gì thú vị? Bật Live để cùng mình khám phá nhé.',
                            'See something interesting? Start Live and ask me about it.',
                            '看到有趣的事物？开启实时问答吧。',
                          )}
                </p>
              )}
              {busy && (
                <div className="lens-wait" role="status">
                  <LoaderCircle className="spin" size={16} />
                  {t('Đang quan sát…', 'Looking…', '正在识别…')}
                </div>
              )}
              {pending && <p role="status">{pending}</p>}
              {message && (
                <p role="status" className="lens-error">
                  {message}
                </p>
              )}
              <div
                className="lens-transcript"
                ref={answerBox}
                data-expanded={expanded}
                aria-live="polite"
              >
                {artifact && !answer && (
                  <div className="lens-reply">
                    <h3>{t('Lư hương', 'Incense burner', '香炉')}</h3>
                    <p>
                      {t(
                        'Vật dụng đốt hương trong nghi lễ tưởng niệm. Hãy tìm minh văn để xác định xuất xứ và niên đại.',
                        'A vessel for incense in remembrance rituals. Look for inscriptions to establish its origin.',
                        '香炉用于焚香纪念，可观察铭文了解年代。',
                      )}
                    </p>
                  </div>
                )}
                {answer && (
                  <div className="lens-reply">
                    {lastQuestion && <div className="visitor-question">{lastQuestion}</div>}
                    <h3>{answer.object}</h3>
                    <p>{answer.description}</p>
                    {expanded && (
                      <>
                        <b>{t('Vị trí', 'Location', '位置')}</b>
                        {found ? (
                          <>
                            <button
                              className="lens-match"
                              onClick={() => {
                                stop();
                                show(found.id);
                              }}
                            >
                              {t('Có thể là ', 'Possible match · ', '可能是') + found.name} ↗
                            </button>
                            <p>
                              {answer.address} · {answer.evidence}
                            </p>
                          </>
                        ) : (
                          <p>
                            {t(
                              'Chưa xác định được. Hãy quay rõ biển tên hoặc quét QR.',
                              'Not confirmed. Show the sign or scan a QR code.',
                              '位置未确认，请对准标牌或扫码。',
                            )}
                          </p>
                        )}
                        {nearest && (
                          <small>
                            {t(
                              'Theo GPS, bạn cách ',
                              'Your GPS position is near ',
                              '根据定位，您距离',
                            ) +
                              nearest.p.name +
                              ' ≈ ' +
                              Math.round(nearest.km * 1000) +
                              ' m'}
                          </small>
                        )}
                        <b>{t('Lịch sử và bối cảnh', 'History and context', '历史与背景')}</b>
                        {answer.context && <p>{answer.context}</p>}
                        {answer.history ? (
                          <p>{answer.history}</p>
                        ) : (
                          !answer.context && (
                            <p>
                              {t(
                                'Chưa có tư liệu đủ tin cậy.',
                                'Insufficient evidence.',
                                '资料不足。',
                              )}
                            </p>
                          )
                        )}
                        {answer.source?.startsWith('https://') && (
                          <a target="_blank" rel="noreferrer" href={answer.source}>
                            {t('Nguồn địa điểm', 'Place source', '地点资料')} ↗
                          </a>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
              {answer && (
                <button
                  className="lens-expand"
                  aria-expanded={expanded}
                  onClick={() => {
                    if (answerBox.current) answerBox.current.scrollTop = 0;
                    expand(!expanded);
                  }}
                >
                  {expanded
                    ? t('Thu gọn', 'Collapse', '收起')
                    : t('Xem chi tiết', 'Details', '详情')}
                  <ChevronDown size={15} />
                </button>
              )}
            </div>
          </div>
          {(active || photo) && account && (
            <label className="consent" data-accepted={consent}>
              <input
                type="checkbox"
                checked={consent}
                disabled={active && !ready}
                onChange={(e) => {
                  const ok = e.target.checked;
                  accept(ok);
                  if (!ok) pause();
                  else {
                    note('');
                    if (wantsLive) toggleLive(true);
                  }
                }}
              />
              <span>
                {consent
                  ? t('Cho phép gửi ảnh cho AI', 'Share frames with AI', '允许向 AI 发送画面')
                  : photo
                    ? t(
                        'Đồng ý gửi ảnh và câu hỏi cho AI.',
                        'Share the photo and questions with AI.',
                        '同意向 AI 发送照片和问题。',
                      )
                    : t(
                        'Đồng ý gửi khung hình và câu hỏi cho AI. Live tối đa 10 ảnh trong 90 giây.',
                        'Share frames and questions with AI. Live sends up to 10 frames in 90 seconds.',
                        '同意向 AI 发送画面和问题，90 秒内最多 10 帧。',
                      )}
              </span>
            </label>
          )}
          {wantsLive && !consent && account && (
            <p className="lens-permit">
              {t('Tích chọn để bắt đầu Live', 'Check to start Live', '勾选后开启实时问答')}
            </p>
          )}
          {canAsk && (
            <form
              className="field lens-question"
              onSubmit={(e) => {
                e.preventDefault();
                if (!question.trim() || pending) return;
                queue(question.trim());
                if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
                ask('');
                expand(false);
              }}
            >
              <input
                aria-label={t('Câu hỏi', 'Question', '问题')}
                value={question}
                maxLength={240}
                onChange={(e) => ask(e.target.value)}
                placeholder={t('Hỏi về cảnh trước mắt…', 'Ask about this view…', '询问眼前的事物…')}
                enterKeyHint="send"
              />
              <button
                aria-label={t('Gửi', 'Send', '发送')}
                disabled={!question.trim() || !!pending}
              >
                <Send size={18} />
              </button>
            </form>
          )}
          {(active || photo) && !account && (
            <button className="lens-login" onClick={login}>
              {t('Đăng nhập để hỏi AI', 'Sign in to ask AI', '登录以提问')}
            </button>
          )}
        </section>
      </div>
      <dialog
        ref={codes}
        className="lens-sheet"
        aria-label={t('Nhập mã QR', 'Enter QR code', '输入二维码')}
      >
        <button
          className="circle close"
          aria-label={t('Đóng', 'Close', '关闭')}
          onClick={() => codes.current?.close()}
        >
          <X size={18} />
        </button>
        <h2>{t('Nhập mã QR', 'Enter QR code', '输入二维码')}</h2>
        <form
          className="field"
          onSubmit={(e) => {
            e.preventDefault();
            codes.current?.close();
            identify(code);
          }}
        >
          <input
            aria-label={t('Mã', 'Code', '编码')}
            value={code}
            onChange={(e) => enter(e.target.value)}
            placeholder="HCM-0049"
          />
          <button disabled={!code.trim()}>{t('Tra cứu', 'Find', '搜索')}</button>
        </form>
        <button className="sample-code" onClick={() => identify('thamvan:object:incense-burner')}>
          <img
            src="/images/journey/incense-qr.png"
            alt={t('Lư hương', 'Incense burner', '香炉')}
            width={104}
          />
          {t('Thử mã hiện vật', 'Try an exhibit code', '试用藏品码')}
        </button>
      </dialog>
      <dialog
        ref={archive}
        className="lens-sheet"
        aria-label={t('Hội thoại', 'Conversation', '对话')}
      >
        <button
          className="circle close"
          aria-label={t('Đóng', 'Close', '关闭')}
          onClick={() => archive.current?.close()}
        >
          <X size={18} />
        </button>
        <h2>{t('Hội thoại', 'Conversation', '对话')}</h2>
        {history.map((turn, i) => (
          <div key={i}>
            <b>{turn.question}</b>
            <p>{turn.answer}</p>
          </div>
        ))}
      </dialog>
    </section>
  );
}
