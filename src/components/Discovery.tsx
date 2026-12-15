'use client';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Map,
  Shirt,
  SkipForward,
  Moon,
  Landmark,
  Check,
} from 'lucide-react';
import { derive, fill, say, themes, type Theme } from '@/data/discovery';
import { themeTopics, type Profile, type ItineraryTheme } from '@/lib/journey';
import { useTrip } from './session';
import Companion from './Companion';

const covers = ['HCM-0041', 'HCM-NEW-0172', 'HCM-0051', 'HCM-0002', 'HCM-0057'];
export default function Discovery({
  done,
  cancel,
}: {
  done: (patch: Partial<Profile>) => void;
  cancel: () => void;
}) {
  const { user: r, catalog, t, dress, account } = useTrip();
  const [theme, choose] = useState<Theme | null>(null),
    [index, move] = useState(0);
  const [answers, setAnswers] = useState<Profile['answers']>({});
  const [picked, pick] = useState<string[]>([]),
    [text, write] = useState('');
  const q = theme?.questions[index];
  const sayTo = (line: readonly [string, string, string]) => fill(say(line, r.lang), r);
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
  return (
    <section className="discovery snow-survey">
      <div className="winter-stage">
        <button type="button" className="winter-dress" onClick={dress}>
          <Shirt size={17} />
          {t('Tủ đồ', 'Wardrobe', '衣橱')}
        </button>
        <Companion
          profile={r}
          home
          pose={picked.length ? 'happy' : q ? 'think' : 'wave'}
          onTap={dress}
        />
      </div>
      <div className="story-panel">
        <div className="story-top">
          {q && (
            <button
              type="button"
              className="circle"
              onClick={back}
              aria-label={t('Quay lại', 'Back', '返回')}
            >
              <ArrowLeft size={17} />
            </button>
          )}
          <b>{theme ? sayTo(theme.name) : t('Sài Gòn mùa đông', 'Winter in Saigon', '冬日西贡')}</b>
          {q ? (
            <span>{index + 1} / 10</span>
          ) : (
            <button className="plain" onClick={cancel}>
              <Map size={16} />
              {t('Mở bản đồ', 'Open map', '打开地图')}
            </button>
          )}
        </div>
        {theme && q ? (
          <div key={q.id} className="dialogue">
            <progress max={10} value={index + 1} />
            <h2>{sayTo(q.ask)}</h2>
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
                  {sayTo(o.label)}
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
                  q.hint ? sayTo(q.hint) : t('Nhập câu trả lời', 'Type your answer', '输入答案')
                }
                onChange={(e) => write(e.target.value)}
              />
            )}
            {values.length > 0 && reply && (
              <p className="reply" aria-live="polite">
                {sayTo(reply)}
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
        ) : (
          <>
            <h1>{t('Xin chào, mình là ', 'Hello, I’m ', '你好，我是') + r.name + '!'}</h1>
            <p>
              {t(
                'Chọn một chủ đề nhé. Mình sẽ hỏi 10 câu để xếp lịch cho bạn.',
                'Pick one theme. I’ll use 10 questions to plan your day.',
                '选择一个主题，回答十个问题，我来安排行程。',
              )}
            </p>
            {account && (
              <p className="ai-hint">
                {t(
                  'DeepSeek sẽ dùng sở thích và thời lượng để gợi ý điểm dừng.',
                  'DeepSeek uses preferences and trip duration to suggest stops.',
                  'DeepSeek 会根据偏好和游玩时间推荐地点。',
                )}
              </p>
            )}
            <div className="themes">
              {themes.map((th, i) => {
                const image = catalog.find((p) => p.id === covers[i])?.image;
                return (
                  <button
                    className="theme-choice"
                    key={th.id}
                    onClick={() => {
                      choose(th);
                      window.scrollTo(0, 0);
                    }}
                  >
                    {image ? <img src={image} alt="" /> : <Landmark />}
                    <span>
                      <b>{sayTo(th.name)}</b>
                      <small>
                        {
                          [
                            t('Lịch sử và di sản', 'History and heritage', '历史遗产'),
                            t('Ẩm thực và cà phê', 'Food and coffee', '美食与咖啡'),
                            t('Kiến trúc và nhiếp ảnh', 'Architecture and photos', '建筑摄影'),
                            t('Văn hóa và đời sống', 'Culture and local life', '本地文化'),
                            t('Kết hợp nhiều sở thích', 'A mix of interests', '多样体验'),
                          ][i]
                        }
                      </small>
                    </span>
                    <ChevronRight size={19} />
                  </button>
                );
              })}
            </div>
            <div className="quick-trip">
              <span>{t('Đi ngay', 'Quick trips', '快速行程')}</span>
              <button onClick={() => complete('history', {})}>
                <Landmark size={16} />
                History GO
              </button>
              <button onClick={() => complete('night', {})}>
                <Moon size={16} />
                City Night Pass
              </button>
            </div>
          </>
        )}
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
