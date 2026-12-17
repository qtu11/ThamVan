'use client';
import { useState, useRef, useEffect } from 'react';
import { ArrowRight, Search, X, MapPin } from 'lucide-react';
import May3D from './May3D';
import { useTrip, post } from './session';
import { distance, labels, topics, fold, matches, type Place } from '@/lib/journey';
export default function Guide({ close }: { close: () => void }) {
  const { user: r, catalog, t, account, show, login, spot } = useTrip();
  const [question, ask] = useState(''),
    [state, status] = useState<'ask' | 'wait' | 'local' | 'ai' | 'failed'>('ask'),
    [list, setList] = useState<Place[]>([]);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const hints = topics
    .filter((k) => r.topics.includes(k))
    .concat(topics.filter((k) => !r.topics.includes(k)))
    .slice(0, 5);
  const terms = {
    culture: /bao tang|lich su|nghe thuat|museum|histor|art |历史|博物馆/,
    architecture: /kien truc|architecture|建筑/,
    food: /mon an|an gi|quan an|am thuc|banh|\bpho\b|food|eat|restaurant|美食|吃/,
    cafe: /ca phe|cafe|coffee|咖啡/,
    faith: /tin nguong|chua|temple|church|信仰/,
    nature: /thien nhien|cong vien|park|nature|自然/,
    local: /doi song|local|cho |本地/,
  };
  async function search(txt: string, ai = false) {
    const q = txt.trim();
    if (!q) return;
    ask(q);
    status('wait');
    const key = topics.find((k) => fold(labels(t)[k]) === fold(q) || terms[k].test(fold(q)));
    const district = fold(q).match(/(?:quan|district|q)\s*(\d{1,2})\b/)?.[1];
    const filtered = catalog.filter(
      (p) =>
        p.image &&
        (matches(p, q) || key === p.topic) &&
        (!district || fold(p.area) === 'quan ' + district),
    );
    function score(p: Place) {
      return (
        (matches(p, q) ? 20 : 0) +
        (p.verified ? 3 : 0) +
        (spot && p.point ? 5 - Math.min(distance(spot, p.point), 6) : 0) +
        (r.saved.includes(p.id) ? 1 : 0)
      );
    }
    const local = filtered.sort((a, b) => score(b) - score(a)).slice(0, 4);
    if (!ai) {
      setList(local);
      status('local');
      return;
    }
    if (!account) {
      close();
      login();
      return;
    }
    try {
      const data = await post('companion', { profile: r, question: q });
      const picks = (data.ids as string[])
        .map((id) => catalog.find((p) => p.id === id))
        .filter((p): p is Place => !!p);
      if (!picks.length) throw Error();
      setList(picks.slice(0, 4));
      status('ai');
    } catch {
      status('failed');
      setList(local);
    }
  }
  return (
    <dialog
      className="details guide"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <article className="info">
        <button onClick={close} className="circle close" aria-label={t('Đóng', 'Close', '关闭')}>
          <X size={18} />
        </button>
        <div className="guide-heading">
          <div className="guide-may">
            <May3D
              studio
              profile={r}
              pose={
                state === 'ask'
                  ? 'wave'
                  : state === 'wait'
                    ? 'think'
                    : list.length
                      ? 'point'
                      : 'map'
              }
            />
          </div>
          <div>
            <b>{r.name}</b>
            <h3>{t('Bạn muốn đi đâu nhỉ?', 'What are you curious about?', '想探索什么？')}</h3>
          </div>
        </div>
        <div className="chips">
          {hints.map((k) => (
            <button disabled={state === 'wait'} key={k} onClick={() => search(labels(t)[k])}>
              {labels(t)[k]}
            </button>
          ))}
        </div>
        <form
          className="field"
          onSubmit={(e) => {
            e.preventDefault();
            search(question);
          }}
        >
          <input
            value={question}
            maxLength={220}
            onChange={(e) => ask(e.target.value)}
            placeholder={t(
              'Ví dụ, quán cà phê ở Quận 1',
              'Try cafés in District 1',
              '例如，第一区咖啡馆',
            )}
          />
          <button
            className="plain"
            aria-label={t('Tìm', 'Find', '搜索')}
            disabled={!question.trim() || state === 'wait'}
          >
            <Search size={20} />
          </button>
        </form>
        <button
          className="primary"
          onClick={() => search(question, true)}
          disabled={!question.trim() || state === 'wait'}
        >
          {state === 'wait'
            ? '…'
            : t('Hỏi ' + r.name + ' AI', 'Ask ' + r.name + ' AI', '询问' + r.name + ' AI')}{' '}
          <ArrowRight size={17} />
        </button>
        <small>
          {t(
            'Tìm nhanh trên máy hoặc đăng nhập để gửi câu hỏi và sở thích đến DeepSeek.',
            'Search locally or sign in to send your question and preferences to DeepSeek.',
            '可在本地搜索，或登录后将问题和偏好发送到 DeepSeek。',
          )}
        </small>
        {state === 'failed' && (
          <p>
            {t(
              'AI chưa trả lời. Mình đã tra danh bạ trên máy.',
              'AI unavailable. I checked the local directory.',
              'AI 暂不可用，已搜索本地目录。',
            )}
          </p>
        )}
        {state !== 'ask' &&
          state !== 'wait' &&
          (list.length ? (
            <div>
              {list.map((p) => (
                <button
                  key={p.id}
                  className="pick row"
                  onClick={() => {
                    close();
                    show(p.id);
                  }}
                >
                  <MapPin size={16} />
                  <span>
                    {p.name}
                    <small>
                      {p.area} · {labels(t)[p.topic]}
                    </small>
                  </span>
                  <ArrowRight size={16} />
                </button>
              ))}
            </div>
          ) : (
            <p>
              {t(
                'Thử tên món ăn hoặc tên đường cụ thể nhé.',
                'Try the name of a dish or street.',
                '请尝试具体的菜名或街名。',
              )}
            </p>
          ))}
      </article>
    </dialog>
  );
}
