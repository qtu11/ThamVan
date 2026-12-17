'use client';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronsRight,
  Minus,
  Plus,
  PencilLine,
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
import { welcomeText } from '@/lib/site-copy';
import { brand, companionName, translator } from '@/lib/locale-copy';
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
            disabled={r.hours === 16}
            aria-label="+"
            onClick={() => update({ hours: Math.min(16, r.hours + 1) })}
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
  edits,
}: Setup & { edits?: Record<string, string>; onFinish: () => void; start?: number }) {
  const [step, setStep] = useState(start),
    [pose, setPose] = useState<Pose | null>(null);
  const lang = r.lang,
    t = translator(lang),
    name = r.name.trim() || brand(lang);
  const { headings, hints, bubbles } = welcomeText(t, name, edits);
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
      <div className="painted" aria-hidden="true" />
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
              {bubbles[step]}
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
                    update({
                      lang: code,
                      name: companionName(r.name, lang, code),
                      address: r.address === greet(lang) ? greet(code) : r.address,
                    });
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
                <PencilLine size={19} />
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
                {['Thám Văn', 'SaiGonPass'].map((n) => (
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
