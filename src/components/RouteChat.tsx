'use client';
import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { avoidMeals, fold, type Place, type Topic } from '@/lib/journey';
import { post, useTrip } from './session';
import Companion from './Companion';

type Line = { who: 'mascot' | 'me'; text: string };

const tags: [Topic, string[]][] = [
  ['cafe', ['ca phe', 'cafe', 'coffee', 'caphe']],
  ['food', ['an', 'do an', 'mon an', 'food', 'quan an', 'nha hang', 'restaurant']],
  ['culture', ['lich su', 'history', 'bao tang', 'museum', 'van hoa', 'culture']],
  ['architecture', ['kien truc', 'architecture', 'cong trinh', 'nha tho', 'french', 'phap']],
  ['faith', ['chua', 'den', 'mieu', 'faith', 'tam linh', 'spiritual', 'temple']],
  ['nature', ['thien nhien', 'nature', 'cong vien', 'park', 'cay xanh']],
  ['local', ['dia phuong', 'local', 'cho', 'market', 'hem', 'alley']],
];

function has(text: string, word: string) {
  const padded = ' ' + text + ' ';
  return word.includes(' ') ? text.includes(word) : padded.includes(' ' + word + ' ');
}

/** Understand the common edits without any network round trip. */
function local(q: string, rows: Place[], pool: Place[]): string[] | null {
  const f = fold(q);
  const ids = rows.map((p) => p.id);
  const remove = rows.find((p) => f.includes(fold(p.name)));
  if (remove && ['bo', 'xoa', 'remove', 'khong thich'].some((w) => has(f, w)))
    return ids.filter((id) => id !== remove.id);
  const named = pool.find((p) => !ids.includes(p.id) && f.includes(fold(p.name)));
  if (remove && named && ['doi', 'replace', 'thay'].some((w) => has(f, w)))
    return ids.map((id) => (id === remove.id ? named.id : id));
  if (named) return [...ids, named.id];
  if (['it hon', 'ngan hon', 'fewer', 'less', 'shorter'].some((w) => has(f, w)))
    return ids.slice(0, Math.max(2, ids.length - 2));
  const topic = tags.find(([, words]) => words.some((w) => has(f, w)))?.[0];
  if (topic) {
    const add = pool.find((p) => !ids.includes(p.id) && p.topic === topic);
    if (add) return [...ids, add.id];
  }
  if (['nhieu hon', 'them', 'more', 'longer'].some((w) => has(f, w))) {
    const add = pool.find((p) => !ids.includes(p.id));
    if (add) return [...ids, add.id];
  }
  return null;
}

export default function RouteChat({
  rows,
  apply,
}: {
  rows: Place[];
  apply: (ids: string[]) => boolean;
}) {
  const { user: r, catalog, t, account } = useTrip();
  const [lines, setLines] = useState<Line[]>([
    {
      who: 'mascot',
      text: t(
        'Rồi, giờ đến lượt cậu nè! Cậu muốn thay đổi điều gì trong chuyến đi của chúng ta? Cứ nói theo cách cậu muốn nhé.',
        'Your turn! What would you like to change about our trip? Say it however you like.',
        '轮到你啦！你想在这次行程里改什么？怎么自然怎么说就好。',
      ),
    },
  ]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const routeKey = rows.map((p) => p.id).join(',');
  useEffect(() => {
    return () => {
      pending.current?.abort();
      pending.current = null;
    };
  }, [routeKey, r.theme, r.hours, r.startMinute, r.transport]);
  async function send() {
    const q = text.trim();
    if (!q || busy || pending.current) return;
    setText('');
    setLines((l) => [...l, { who: 'me', text: q }]);
    const current = rows.map((p) => p.id);
    let ids: string[] | null = null;
    if (account) {
      const controller = new AbortController();
      pending.current = controller;
      setBusy(true);
      try {
        const out = await post('companion', { profile: r, question: q, route: current }, controller.signal);
        if (Array.isArray(out.ids)) ids = out.ids;
      } catch {
        /* Fall back to the local intent parser. */
      } finally {
        if (pending.current === controller) pending.current = null;
        setBusy(false);
      }
      if (controller.signal.aborted) return;
    }
    ids ??= local(
      q,
      rows,
      avoidMeals(r)
        ? catalog.filter((p) => current.includes(p.id) || !['food', 'cafe'].includes(p.topic))
        : catalog,
    );
    if (!ids || ids.join() === current.join()) {
      setLines((l) => [
        ...l,
        {
          who: 'mascot',
          text: t(
            'Mình chưa chắc đã hiểu đúng ý cậu. Thử nói kiểu như “thêm vài quán cà phê”, “bỏ điểm này” hoặc “ít địa điểm hơn” nhé!',
            'I’m not sure I got that. Try something like “add a few cafés”, “remove this stop” or “fewer places”!',
            '我可能没听懂。试试“多加几家咖啡馆”“去掉这一站”或“少几个地点”吧！',
          ),
        },
      ]);
      return;
    }
    if (!apply(ids)) return;
    setLines((l) => [
      ...l,
      {
        who: 'mascot',
        text: t(
          'Đây rồi! Mình đã cập nhật lại một chút. Cậu xem thử nhé, lần này đã gần với chuyến đi mà cậu hình dung hơn chưa?',
          'Here you go! I updated the route. Take a look — is it closer to the trip you pictured?',
          '好啦！我更新了一下路线。看看这次是不是更接近你想要的行程？',
        ),
      },
    ]);
  }
  return (
    <div className="card panel chat">
      <div className="chat-head">
        <Companion profile={r} pose="think" />
        <b>{r.name}</b>
      </div>
      <div className="chat-log">
        {lines.map((line, i) => (
          <p key={i} className={line.who}>
            {line.text}
          </p>
        ))}
      </div>
      <div className="row chat-input">
        <input
          className="field"
          value={text}
          maxLength={220}
          placeholder={t('Mình muốn thay đổi...', 'I’d like to change...', '我想改…')}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send();
          }}
        />
        <button
          className="primary"
          aria-label={t('Gửi', 'Send', '发送')}
          disabled={busy || !text.trim()}
          onClick={send}
        >
          <Send size={17} />
        </button>
      </div>
    </div>
  );
}
