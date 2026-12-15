'use client';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronsRight,
  Minus,
  Plus,
  Sparkles,
  Camera,
  Leaf,
  Coffee,
  Landmark,
  Utensils,
  Building,
  Flower2,
} from 'lucide-react';
import type { Profile, Topic } from '@/lib/journey';
import { languages, labels, pickers, toggle, topics, greet, defaults } from '@/lib/journey';
import { translator } from '@/lib/locale-copy';
import Companion, { type Pose } from './Companion';
import Brand from './Brand';
import Flight from './Flight';
import Wardrobe from './Wardrobe';
import Globe from './Globe';
export type Setup = { user: Profile; update: (change: Partial<Profile>) => void };
const icons = {
  culture: Landmark,
  architecture: Building,
  food: Utensils,
  cafe: Coffee,
  faith: Flower2,
  nature: Leaf,
  local: Camera,
};
export function TopicIcon({ name }: { name: Topic }) {
  const Icon = icons[name];
  return <Icon size={18} />;
}
export function Preferences({ user: r, update }: Setup) {
  const t = translator(r.lang);
  return (
    <div className="preferences">
      <div className="row">
        <b>{t('Thời gian khám phá', 'Time to explore', '探索时间')}</b>
        <span className="row">
          <button
            className="circle"
            type="button"
            disabled={r.hours === 1}
            aria-label="−"
            onClick={() => update({ hours: Math.max(1, r.hours - 1) })}
          >
            <Minus size={16} />
          </button>
          <strong>
            {r.hours} {t('giờ', 'h', '小时')}
          </strong>
          <button
            type="button"
            className="circle"
            disabled={r.hours === 12}
            aria-label="+"
            onClick={() => update({ hours: Math.min(12, r.hours + 1) })}
          >
            <Plus size={16} />
          </button>
        </span>
      </div>
      <div className="chips">
        {topics.map((k) => (
          <button
            type="button"
            key={k}
            aria-pressed={r.topics.includes(k)}
            onClick={() => update({ topics: toggle(r.topics, k) })}
          >
            <TopicIcon name={k} />
            {labels(t)[k]}
          </button>
        ))}
      </div>
      <div className="pref-grid">
        {pickers(t).map(([key, label, items]) => (
          <label key={key}>
            {label}
            <select value={r[key]} onChange={(e) => update({ [key]: Number(e.target.value) })}>
              {items.map((v, i) => (
                <option key={v} value={i}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </div>
  );
}
export default function Welcome({
  user: r,
  update,
  onFinish,
  start = 0,
}: Setup & { onFinish: () => void; start?: number }) {
  const [step, setStep] = useState(start),
    [pose, setPose] = useState<Pose | null>(null);
  const lang = r.lang,
    t = translator(lang),
    name = r.name.trim() || 'Mây';
  const headings = [
    t('Chọn ngôn ngữ', 'Choose your language', '选择语言'),
    t('Đặt tên cho mình nhé!', 'Name your companion', '给我起个名字吧'),
    t('Xin chào, mình là ' + name + '!', 'Hi, I’m ' + name + '!', '你好，我是' + name + '！'),
    t('Bạn đến từ đâu?', 'Where are you from?', '你来自哪里？'),
    t('Mình gọi bạn là gì?', 'What should I call you?', '怎么称呼你？'),
    t('Diện mạo của ' + name, 'Make ' + name + ' yours', '定制' + name),
    t('Khám phá Sài Gòn!', 'Let’s discover Saigon!', '一起探索西贡！'),
  ];
  const hints = [
    t(
      'Bạn muốn trò chuyện với mình bằng ngôn ngữ nào?',
      'Which language should we speak together?',
      '你想用哪种语言和我聊天？',
    ),
    t(
      'Một cái tên thật thân quen để mình đồng hành cùng bạn.',
      'Pick a name for your new travel companion.',
      '给你的旅行伙伴起个亲切的名字。',
    ),
    t(
      'Rất vui được đồng hành cùng bạn. Mình sẽ tìm những góc Sài Gòn hợp gu bạn nhất.',
      'I’m glad to be your guide. Let’s find the side of Saigon you’ll love.',
      '很高兴与你同行，一起寻找你喜欢的西贡。',
    ),
    t(
      'Hãy chọn quốc gia hoặc vùng lãnh thổ của bạn nhé!',
      'Pick your country or region!',
      '选择你的国家或地区吧！',
    ),
    t(
      'Chọn cách xưng hô phù hợp với bạn nhé. Bạn cũng có thể tự nhập cách gọi mà mình yêu thích!',
      'Pick how I should address you, or type your own!',
      '选择适合你的称呼，也可以自己输入！',
    ),
    t(
      'Bạn có thể thay đổi tùy thích cho đến khi thật sự hài lòng nhé!',
      'Change anything until you truly love it!',
      '可以一直调整，直到你满意为止！',
    ),
    t(
      'Bạn đã sẵn sàng chưa? Mình đã nóng lòng muốn bắt đầu chuyến đi này lắm rồi!',
      'Ready? I can’t wait to start this trip with you!',
      '准备好了吗？我已经迫不及待想和你出发了！',
    ),
  ];
  const bubbles = [
    t(
      'Chào bạn! Chạm vào mình để chào nhau nhé!',
      'Hi there! Tap me to say hello!',
      '你好！点点我打个招呼吧！',
    ),
    t(
      'Đi cùng nhau rồi, bạn gọi mình là gì nhỉ?',
      'What will you call me on our trips?',
      '一起旅行，你想叫我什么？',
    ),
    t(
      'Có tên rồi! Tụi mình làm quen nhé!',
      'I have a name! Let’s get to know each other.',
      '我有名字啦！来认识一下吧！',
    ),
    t(
      'Nhà bạn ở đâu trên quả địa cầu này?',
      'Where on the globe is home for you?',
      '地球上哪个地方是你的家？',
    ),
    t('Còn bạn, mình gọi thế nào cho thân?', 'And what should I call you?', '那我怎么称呼你呢？'),
    '',
    t(
      'Túi đã đầy rồi. Mình đi khám phá Sài Gòn thôi!',
      'Bag packed. Let’s see Saigon together!',
      '行囊收好了，我们一起探索西贡吧！',
    ),
  ];
  const poses: Pose[] = ['wave', 'think', 'jump', 'map', 'love', 'stand', 'travel'];
  const defaultAddress = [
    ['em', 'bạn', 'mình'],
    ['bạn', 'anh', 'chị'],
    ['anh', 'chị', 'bạn'],
    ['cô', 'chú', 'bác'],
  ][r.age];
  const addresses =
    lang === 'vi'
      ? defaultAddress
      : lang === 'en'
        ? r.age === 3
          ? ['Sir', 'Ma’am', 'friend']
          : ['friend', 'traveller', 'explorer']
        : r.age === 3
          ? ['您', '先生', '女士']
          : ['朋友', '旅人', '探索者'];
  useEffect(() => {
    if (pose) {
      const timer = setTimeout(() => setPose(null), 1250);
      return () => clearTimeout(timer);
    }
  }, [pose]);
  const invalid = (step === 1 && !r.name.trim()) || (step === 4 && !r.address.trim());
  const next = () => {
    if (invalid) return;
    if (step === 1) update({ name: r.name.trim() });
    if (step === 4) update({ address: r.address.trim() });
    if (step === 6) onFinish();
    else {
      setPose(null);
      setStep(step + 1);
      window.scrollTo(0, 0);
    }
  };
  return (
    <main className={'welcome step' + step}>
      <div className="painted" />
      <header className="canopy">
        <Brand lang={lang} />
        <div className="tools">
          <button
            className="pill skip"
            onClick={() => {
              if (!r.name.trim() || !r.address.trim())
                update({
                  name: r.name.trim() || defaults(lang).name,
                  address: r.address.trim() || greet(lang),
                });
              onFinish();
            }}
          >
            {t('Bỏ qua', 'Skip', '跳过')}
            <ChevronsRight size={17} />
          </button>
        </div>
      </header>
      {step !== 5 && (
        <div className="stage">
          <div className="actor">
            <div key={bubbles[step]} className="speech" aria-live="polite">
              {bubbles[step]} <Sparkles size={20} />
            </div>
            <Companion
              profile={r}
              home
              pose={pose || poses[step]}
              onTap={() => setPose('happy')}
              title={t('Chạm để chào', 'Tap to say hello', '点击打招呼')}
            />
          </div>
        </div>
      )}
      {step !== 5 && r.motion !== 'hidden' && <Flight key={step} user={r} page="welcome" />}
      <section className="setup card">
        <div className="stepper">
          {step > 0 && (
            <button
              type="button"
              aria-label={t('Quay lại', 'Back', '返回')}
              onClick={() => {
                setStep(step - 1);
                setPose(null);
              }}
            >
              <ArrowLeft size={21} />
            </button>
          )}
          <div className="segments" aria-hidden>
            {headings.map((_, i) => (
              <i key={i} className={i <= step ? 'on' : ''} />
            ))}
          </div>
          <small>
            {t('Bước', 'Step', '步骤')} {step + 1}/7
          </small>
        </div>
        <form
          key={step}
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
        >
          <h1>{headings[step]}</h1>
          <p className="hint">{hints[step]}</p>
          {step === 0 && (
            <div className="languages">
              {languages.map(([code, label, flag]) => (
                <button
                  type="button"
                  lang={code}
                  key={code}
                  aria-pressed={code === lang}
                  onClick={() => {
                    update({ lang: code, address: greet(code) });
                    setPose('happy');
                  }}
                >
                  <img src={'/images/journey/' + flag + '.svg'} alt="" />
                  <span>{label}</span>
                  <i>{code === lang && <Check size={15} strokeWidth={3} />}</i>
                </button>
              ))}
            </div>
          )}
          {step === 1 && (
            <>
              <label className="field">
                <Sparkles size={19} />
                <input
                  maxLength={24}
                  value={r.name}
                  onFocus={(e) => e.target.select()}
                  aria-label={headings[step]}
                  onChange={(e) => update({ name: e.target.value })}
                />
                <small>{r.name.length}/24</small>
              </label>
              <div className="chips">
                {['Mây', 'Nón', 'Bắp', 'Sa Sa'].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      update({ name: n });
                      setPose('love');
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 2 && (
            <div className="greeting">
              <p aria-live="polite">
                {pose === 'jump'
                  ? t('Sẵn sàng rồi, đi thôi!', 'Ready, let’s go!', '准备好了，出发！')
                  : pose === 'love'
                    ? t(
                        'Mình cũng rất vui được gặp bạn!',
                        'Lovely to meet you too!',
                        '我也很高兴认识你！',
                      )
                    : t(
                        'Mình sẽ cùng bạn khám phá Sài Gòn.',
                        'Let’s explore Saigon together.',
                        '我们一起探索西贡吧。',
                      )}
              </p>
              <button type="button" onClick={() => setPose('love')}>
                {t('Chào ', 'Hello, ', '你好，') + r.name}!
              </button>
              <button type="button" onClick={() => setPose('jump')}>
                {t('Đi thôi!', 'Let’s go!', '出发！')}
              </button>
            </div>
          )}
          {step === 3 && (
            <Globe
              value={r.country}
              lang={lang}
              choose={(country) => {
                update({ country });
                setPose('point');
              }}
            />
          )}
          {step === 4 && (
            <>
              <b>{t('Nhóm tuổi', 'Age group', '年龄段')}</b>
              <div className="chips">
                {['< 18', '18 – 29', '30 – 49', '50 +'].map((n, age) => (
                  <button
                    type="button"
                    key={n}
                    aria-pressed={age === r.age}
                    onClick={() =>
                      update({
                        age,
                        address:
                          lang === 'vi'
                            ? ['em', 'bạn', 'anh', 'cô'][age]
                            : lang === 'zh' && age === 3
                              ? '您'
                              : greet(lang),
                      })
                    }
                  >
                    {n}
                  </button>
                ))}
              </div>
              <div className="chips">
                {addresses.map((a) => (
                  <button
                    type="button"
                    key={a}
                    aria-pressed={r.address === a}
                    onClick={() => update({ address: a })}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <label className="field">
                <input
                  maxLength={24}
                  value={r.address}
                  aria-label={headings[step]}
                  onChange={(e) => update({ address: e.target.value })}
                />
              </label>
            </>
          )}
          {step === 5 && <Wardrobe user={r} update={update} />}
          <button type="submit" className="primary advance" disabled={invalid}>
            {step === 6
              ? t('Khám phá ngay', 'Discover now', '立即探索')
              : step === 2
                ? t('Cùng đi nào', 'Let’s go', '一起出发')
                : t('Tiếp tục', 'Continue', '继续')}
            <ArrowRight size={20} />
          </button>
        </form>
      </section>
    </main>
  );
}
