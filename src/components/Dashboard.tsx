'use client';
import { useEffect, useState } from 'react';
import { ArrowRight, Check, MapPin, RotateCcw } from 'lucide-react';
import { useTrip } from './session';
import Postmark from './Postmark';
import { PlaceCard } from './Explore';
import { labels } from '@/lib/journey';
import { say, themes } from '@/data/discovery';
type Contribution = {
  id: string;
  place_id: string;
  body: string;
  created_at: string;
  status: 'pending' | 'approved' | 'rejected';
};
export default function Dashboard() {
  const { account, titles, user: r, go, t, show, catalog, logout, text: field } = useTrip();
  const [posts, setPosts] = useState<Contribution[] | null>();
  const [retry, refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/dashboard', { cache: 'no-store', signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw Error();
        const data = await res.json();
        if (!controller.signal.aborted) setPosts(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setPosts(null);
      });
    return () => controller.abort();
  }, [account?.id, retry]);
  const places = new Map(catalog.map((p) => [p.id, p]));
  const answered = Object.keys(r.answers).length;
  const kinds = labels(t);
  const answerRows = themes.flatMap((theme) =>
    theme.questions
      .filter((q) => r.answers[q.id]?.length)
      .map((q) => ({
        id: q.id,
        ask: field(theme.id, q.id + '.ask', say(q.ask, r.lang)),
        values: r.answers[q.id].map((v) => {
          const option = q.options?.find((o) => o.id === v);
          return option ? say(option.label, r.lang) : v;
        }),
      })),
  );
  const statuses = {
    pending: t('Chờ duyệt', 'Pending', '待审核'),
    approved: t('Đã duyệt', 'Approved', '已审核'),
    rejected: t('Từ chối', 'Rejected', '已拒绝'),
  };
  return (
    <div className="desk">
      <header className="desk-heading">
        <div>
          <p>{account?.email}</p>
          <h1>{titles.dashboard}</h1>
        </div>
        <Postmark />
      </header>
      <div className="desk-links">
        <button onClick={() => go('profile')}>
          {t('Hộ chiếu và cài đặt', 'Passport and settings', '护照与设置')}
        </button>
        <button onClick={() => go('group')}>{t('Lập nhóm', 'Plan together', '组队')}</button>
        <button onClick={() => go('passes')}>{t('Thẻ khám phá', 'Passes', '探索卡')}</button>
        {account?.admin && <button onClick={() => go('admin')}>Quản trị</button>}
        <button onClick={logout}>{t('Đăng xuất', 'Sign out', '退出')}</button>
      </div>
      <section className="survey-desk">
        <h2>
          {t('Chân dung của Mây', 'Mây’s portrait', 'Mây 的画像')} <em>{answered}/50</em>
        </h2>
        {answered ? (
          <>
            <div className="survey-themes">
              {themes.map((theme) => {
                const done = theme.questions.filter((q) => r.answers[q.id]?.length).length;
                return (
                  <div key={theme.id}>
                    <strong>{field(theme.id, 'name', say(theme.name, r.lang))}</strong>
                    <span>
                      {done}/{theme.questions.length}
                    </span>
                    <i style={{ width: (done / theme.questions.length) * 100 + '%' }} />
                  </div>
                );
              })}
            </div>
            <p>
              {t('Mây đã hiểu gu của bạn', 'Mây picked up your taste', 'Mây 读懂了你的偏好')}
              {r.topics.length ? ': ' + r.topics.map((k) => kinds[k]).join(' · ') : ''} ·{' '}
              {r.hours} {t('giờ mỗi ngày', 'hours a day', '小时/天')}
            </p>
            <details className="survey-answers">
              <summary>
                {t('Xem câu trả lời đã lưu', 'See the saved answers', '查看已保存的回答')}
              </summary>
              <ol>
                {answerRows.map((row) => (
                  <li key={row.id}>
                    <strong>{row.ask}</strong>
                    <span>{row.values.join(' · ')}</span>
                  </li>
                ))}
              </ol>
            </details>
            <button className="plain" onClick={() => go('journey')}>
              <RotateCcw size={17} />
              {t('Xem lại hoặc làm lại khảo sát', 'Review or retake the survey', '查看或重新作答')}
            </button>
          </>
        ) : (
          <>
            <p>
              {t(
                'Bạn chưa trả lời khảo sát sở thích. Mười phút trò chuyện sẽ giúp Mây xếp lịch đúng gu hơn.',
                'You have not taken the taste survey yet. Ten minutes with Mây makes the plan fit you.',
                '你还没有完成偏好问答。花十分钟，Mây 的计划会更合你心意。',
              )}
            </p>
            <button className="primary" onClick={() => go('journey')}>
              {t('Bắt đầu khảo sát', 'Start the survey', '开始问答')}
              <ArrowRight size={17} />
            </button>
          </>
        )}
        {account?.stored && (
          <small>
            {t(
              'Khảo sát đã được lưu vào hồ sơ trên máy chủ.',
              'The survey is stored in your server profile.',
              '问答已保存到服务器档案。',
            )}
          </small>
        )}
      </section>
      <div className="two-col">
        <section>
          <h2>
            {t('Hành trình', 'Journey', '行程')}{' '}
            <em>
              {r.route.filter((id) => r.done.includes(id)).length}/{r.route.length}
            </em>
          </h2>
          {!r.route.length && (
            <p>
              {t(
                'Chọn một chủ đề hoặc lưu điểm dừng đầu tiên trên bản đồ.',
                'Choose a theme or a first stop on the map.',
                '选择主题或在地图上添加第一站。',
              )}
            </p>
          )}
          {r.route.map((id, i) => (
            <button className="desk-line" key={id} onClick={() => show(id)}>
              <span>{i + 1}</span>
              <strong>{places.get(id)?.name || id}</strong>
              {r.done.includes(id) ? <Check size={19} /> : <MapPin size={18} />}
            </button>
          ))}
          <button className="primary" onClick={() => go('journey')}>
            {r.route.length
              ? t('Tiếp tục hành trình', 'Continue trip', '继续行程')
              : t('Lên hành trình', 'Plan a trip', '规划行程')}
            <ArrowRight size={17} />
          </button>
        </section>
        <section>
          <h2>{t('Đóng góp của tôi', 'My contributions', '我的投稿')}</h2>
          {posts === undefined ? (
            '…'
          ) : posts === null ? (
            <button className="plain" onClick={() => refresh(retry + 1)}>
              {t('Chưa tải được bài. Thử lại', 'Cannot load. Retry', '无法加载，重试')}
            </button>
          ) : posts.length ? (
            posts.map((p) => (
              <article key={p.id} className="submission">
                <small>
                  {new Date(p.created_at).toLocaleDateString(r.lang)} · {statuses[p.status]}
                </small>
                <h3>{places.get(p.place_id)?.name || p.place_id}</h3>
                <p>{p.body}</p>
              </article>
            ))
          ) : (
            <p>
              {t(
                'Các bài gửi từ mục Thử thách sẽ hiện ở đây.',
                'Quest submissions will appear here.',
                '挑战投稿将在这里显示。',
              )}
            </p>
          )}
          <button className="plain" onClick={() => go('quest')}>
            {r.quiz.length * 15}{' '}
            {t('Dấu Ấn · Mở thử thách', 'Marks · Open quests', '印记 · 开始挑战')}
            <ArrowRight size={17} />
          </button>
        </section>
      </div>
      <section>
        <h2>
          {t('Địa điểm đã lưu', 'Saved places', '收藏地点')} <em>{r.saved.length}</em>
        </h2>
        <div className="grid">
          {catalog
            .filter((p) => r.saved.includes(p.id))
            .map((p) => (
              <PlaceCard key={p.id} p={p} />
            ))}
        </div>
        <button className="plain" onClick={() => go('explore')}>
          {t('Khám phá thêm', 'Explore more', '继续探索')}
          <ArrowRight size={17} />
        </button>
      </section>
    </div>
  );
}
