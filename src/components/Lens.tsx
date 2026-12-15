'use client';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Camera, ImagePlus, ScanQrCode, X, Radio, MapPin, Send } from 'lucide-react';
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
  const { user, catalog, show, t, account, login, spot, locate } = useTrip();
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
    stop();
    reset();
    if (incense) setArtifact(true);
    else if (p) show(p.id);
    return true;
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
        { image, lang: user.lang, nearby, question: q, live: key || undefined },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setAnswer(out);
      setArtifact(out.id === 'incense-burner');
      if (key) {
        const n = ++frame.current.count;
        counter(n);
        if (n >= 10) {
          broadcast('');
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
      broadcast('');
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
    if (!live || !consent) return;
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
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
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
          start(false);
          setReady(false);
          report(true);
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
  }, [active]);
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
  function toggleLive() {
    if (live) {
      pause();
      return;
    }
    if (!account) return login();
    frame.current = { time: 0, expires: Date.now() + 90000, count: 0 };
    counter(0);
    note('');
    setAnswer(null);
    broadcast(crypto.randomUUID());
  }
  const nearest =
    spot && answer && !answer.id
      ? catalog
          .flatMap((p) => (p.point ? [{ p, km: distance(spot, p.point) }] : []))
          .filter((x) => x.km < 0.5)
          .sort((a, b) => a.km - b.km)[0]
      : undefined;
  const found = catalog.find((p) => p.id === answer?.id);
  return (
    <section className="lens-page">
      <div className="trip-title">
        <h1>{user.lang === 'vi' ? 'Thám Văn Lens' : 'SaiGonPass Lens'}</h1>
        <b>
          <ScanQrCode size={20} /> {t('Tự quét QR', 'Auto QR', '自动扫码')}
        </b>
      </div>
      <div className="lens-layout">
        <section>
          <div className="viewfinder">
            {active ? (
              <video ref={camera} playsInline muted />
            ) : photo ? (
              <img src={photo} alt={t('Ảnh chụp', 'Photo', '照片')} />
            ) : (
              <button
                className="open-camera"
                onClick={() => {
                  reset();
                  start(true);
                }}
              >
                <ScanQrCode size={86} strokeWidth={1.25} />
                {t('Chạm để mở camera', 'Tap to open camera', '点击打开相机')}
              </button>
            )}
            {active && (
              <>
                <span className="recording">
                  {live
                    ? '● LIVE · ' + count + '/10'
                    : ready
                      ? t('Đang quét QR', 'Scanning QR', '扫码中')
                      : '…'}
                </span>
                <button
                  className="circle close"
                  aria-label={t('Tắt camera', 'Stop camera', '关闭相机')}
                  onClick={stop}
                >
                  <X />
                </button>
              </>
            )}
          </div>
          <div className="lens-actions">
            <button
              className="primary"
              disabled={active && !ready}
              onClick={() => {
                if (active && camera.current) {
                  void capture(camera.current);
                  return;
                }
                pause();
                accept(false);
                reset();
                start(true);
              }}
            >
              <Camera size={17} />
              {active
                ? t('Chụp ảnh', 'Capture', '拍照')
                : t('Mở camera', 'Open camera', '打开相机')}
            </button>
            <label className="secondary upload">
              <ImagePlus size={18} />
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
          </div>
          <details className="manual-code">
            <summary>
              {t(
                'Nhập mã hoặc thử mã QR hiện vật',
                'Enter code or try an object QR',
                '输入或试用藏品码',
              )}
            </summary>
            <form
              className="field"
              onSubmit={(e) => {
                e.preventDefault();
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
            <button onClick={() => identify('thamvan:object:incense-burner')}>
              <img
                src="/images/journey/incense-qr.png"
                alt={t('Lư hương', 'Incense burner', '香炉')}
                width={128}
              />
            </button>
          </details>
        </section>
        <section className="lens-talk card">
          <div className="lens-guide">
            <Companion
              home
              profile={user}
              pose={busy ? 'think' : answer || artifact ? 'happy' : 'camera'}
            />
            <div>
              <h2>{user.name} · DeepSeek</h2>
              <p>
                {t(
                  'Đưa vật thể vào khung và giữ yên một chút. QR được đọc ngay trên máy.',
                  'Hold the subject steady. QR is read on this device.',
                  '对准物体稍停，二维码在设备上识别。',
                )}
              </p>
            </div>
          </div>
          {(active || photo) && (
            <>
              <button className="plain" onClick={locate}>
                <MapPin size={17} />
                {spot
                  ? t('Đã bật gợi ý lân cận', 'Nearby hints on', '已开启附近提示')
                  : t(
                      'Dùng vị trí để tìm địa điểm gần đây',
                      'Use location for nearby hints',
                      '定位查找附近地点',
                    )}
              </button>
              <label className="consent">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    if (!e.target.checked) pause();
                    accept(e.target.checked);
                  }}
                />
                {t(
                  'Đồng ý gửi ảnh hoặc khung hình thay đổi đến DeepSeek (trực tiếp hoặc qua TheHive). Live tối đa 10 ảnh trong 90 giây. Tránh khuôn mặt và thông tin riêng tư.',
                  'Send photos or changed frames to DeepSeek directly or via TheHive. Live sends up to 10 frames in 90 seconds. Avoid faces and private data.',
                  '同意直接或通过 TheHive 发送照片或变化的画面给 DeepSeek。90 秒最多 10 张，避开人脸与隐私。',
                )}
              </label>
              {active ? (
                <button
                  className="primary live-button"
                  disabled={!ready || (!live && !!account && !consent)}
                  onClick={toggleLive}
                >
                  <Radio size={19} />
                  {!account
                    ? t('Đăng nhập để dùng Live', 'Sign in for Live', '登录直播')
                    : live
                      ? t('Dừng Live', 'Stop Live', '停止直播')
                      : t('Bật AI Live', 'Start AI Live', '开始实时分析')}
                </button>
              ) : (
                <button
                  className="primary analyze"
                  disabled={busy || (!!account && !consent)}
                  onClick={() => (account ? analyze(photo) : login())}
                >
                  {account
                    ? t('Phân tích ảnh', 'Analyze photo', '分析照片')
                    : t('Đăng nhập để nhận diện', 'Sign in to analyze', '登录分析')}
                </button>
              )}
              {account && consent && (
                <form
                  className="field"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!question.trim() || busy) return;
                    if (live && Date.now() - frame.current.time < 6000) {
                      note(
                        t(
                          'Chờ vài giây để gửi câu hỏi tiếp theo.',
                          'Wait a few seconds before asking again.',
                          '请稍等几秒再提问。',
                        ),
                      );
                      return;
                    }
                    const epoch = generation.current.epoch;
                    const img =
                      photo ||
                      (camera.current?.videoWidth
                        ? (await imageData(camera.current)).toDataURL('image/jpeg', 0.8)
                        : '');
                    if (
                      !img ||
                      request.current ||
                      epoch !== generation.current.epoch ||
                      document.hidden
                    )
                      return;
                    if (live) frame.current.time = Date.now();
                    void analyze(img, live, question);
                    ask('');
                  }}
                >
                  <input
                    value={question}
                    maxLength={240}
                    onChange={(e) => ask(e.target.value)}
                    placeholder={t('Hỏi về vật thể trong ảnh…', 'Ask about this view…', '提问…')}
                  />
                  <button aria-label={t('Gửi', 'Send', '发送')} disabled={!question.trim() || busy}>
                    <Send size={18} />
                  </button>
                </form>
              )}
            </>
          )}
          {busy && <p role="status">{t('Đang phân tích hình ảnh…', 'Analyzing…', '正在分析…')}</p>}
          {message && (
            <p role="status" className="insight">
              {message}
            </p>
          )}
          {artifact && (
            <div className="reply">
              <h3>{t('Lư hương', 'Incense burner', '香炉')}</h3>
              <p>
                {t(
                  'Vật dụng đốt hương trong nghi lễ tưởng niệm. Hãy tìm minh văn để xác định xuất xứ và niên đại.',
                  'A vessel for incense in remembrance rituals. Inscriptions can help establish its origin.',
                  '香炉用于焚香纪念，可观察铭文了解年代。',
                )}
              </p>
            </div>
          )}
          {answer && (
            <div className="lens-reply" aria-live="polite">
              <small>
                {t(
                  'Phân tích AI · Khung hình gần nhất',
                  'AI analysis · Last analyzed frame',
                  'AI 分析 · 最近画面',
                )}
              </small>
              <h3>{answer.object}</h3>
              <p>{answer.description}</p>
              <b>{t('Vị trí', 'Location', '位置')}</b>
              {found ? (
                <>
                  <button
                    className="plain"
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
                  {t('Theo GPS, bạn cách ', 'Your GPS position is near ', '根据定位，您距离') +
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
                  <p>{t('Chưa có tư liệu đủ tin cậy.', 'Insufficient evidence.', '资料不足。')}</p>
                )
              )}
              {answer.source?.startsWith('https://') && (
                <a target="_blank" rel="noreferrer" href={answer.source}>
                  {t('Nguồn địa điểm', 'Place source', '地点资料')} ↗
                </a>
              )}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
