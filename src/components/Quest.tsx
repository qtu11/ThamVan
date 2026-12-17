'use client';
import { useState } from 'react';
import { Trophy, ArrowRight, Check } from 'lucide-react';
import { imageData } from '@/lib/photo';
import { useTrip, post } from './session';
import { matches } from '@/lib/journey';
import { quizItems } from '@/lib/offers';
import Companion from './Companion';
export default function Quest() {
  const { catalog, user: r, account, t, titles, text, login, update, show } = useTrip();
  const [mode, set] = useState(0),
    [msg, say] = useState(''),
    [busy, wait] = useState(false),
    [query, search] = useState(''),
    [sel, select] = useState('HCM-0049');
  const items = quizItems(t).map(([id, question, a, b, c, correct]) => {
    const answers = [a, b, c].map((answer, index) => text('quiz', id + '.' + index, answer));
    const index = Number(text('quiz', id + '.correct', String([a, b, c].indexOf(correct) + 1))) - 1;
    return [id, text('quiz', id + '.question', question), ...answers, answers[index]];
  });
  const filtered = query ? catalog.filter((p) => matches(p, query)) : catalog;
  const activeSelection = filtered.some((p) => p.id === sel) ? sel : (filtered[0]?.id ?? '');
  const quiz = items.find((x) => !r.quiz.includes(x[0]));
  const subject = catalog.find((p) => p.id === (mode ? activeSelection : quiz?.[0]));
  const modes = [
    t('Kiến thức', 'Quiz', '知识'),
    t('Nhiếp ảnh', 'Photo', '摄影'),
    t('Câu chuyện', 'Story', '故事'),
    t('Khám phá', 'Discovery', '发现'),
    t('Trải nghiệm', 'Experience', '体验'),
    t('Cộng đồng', 'Community', '社区'),
  ];
  const prompts = [
    '',
    t(
      'Ghi lại một chi tiết kiến trúc bạn yêu thích.',
      'Photograph an architectural detail you love.',
      '拍下你喜欢的建筑细节。',
    ),
    t(
      'Viết về một câu chuyện bạn nghe ở đây.',
      'Share a story you heard here.',
      '写下听到的故事。',
    ),
    t('Tìm một dấu hiệu ít ai để ý.', 'Find an overlooked detail.', '发现被忽略的细节。'),
    t(
      'Kể về một món ăn hoặc hoạt động bạn vừa thử.',
      'Describe a dish or an activity you tried.',
      '分享刚体验的美食或活动。',
    ),
    t(
      'Góp ý về địa chỉ, thông tin hoặc nguồn cần sửa.',
      'Suggest a correction and cite a source.',
      '提供地址或信息更正与来源。',
    ),
  ];
  async function submit(form: HTMLFormElement) {
    if (!account) return login();
    const f = new FormData(form),
      file = f.get('photo');
    say('');
    wait(true);
    try {
      const photo =
        file instanceof File && file.size
          ? (await imageData(file)).toDataURL('image/jpeg', 0.8)
          : null;
      await post('community', {
        place: sel,
        mode,
        text: f.get('text'),
        photo,
        consent: f.has('consent'),
      });
      say(
        t(
          'Đã gửi để kiểm duyệt. Chưa cộng điểm.',
          'Submitted for review. No marks awarded yet.',
          '已提交审核，尚未获奖。',
        ),
      );
      form.reset();
    } catch {
      say(
        t(
          'Chưa gửi được. Bài của bạn vẫn ở đây.',
          'Submission failed. Your draft is still here.',
          '未能提交，草稿仍在此处。',
        ),
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className="stack">
      <header className="edition-head">
        <em>
          {t(
            'Bạn hiểu thành phố đến đâu?',
            'How well do you know the city?',
            '你有多了解这座城市？',
          )}
        </em>
        <h1>{titles.quest}</h1>
      </header>
      <div className="chips scroller">
        {modes.map((n, i) => (
          <button
            key={n}
            aria-pressed={mode === i}
            onClick={() => {
              set(i);
              say('');
            }}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="two-col challenge">
        {subject?.image && (
          <button type="button" className="quiz-photo" onClick={() => show(subject.id)}>
            <img key={subject.id} src={subject.image} alt={subject.name} />
            <span className="quiz-caption">
              {subject.name}
              <ArrowRight size={17} />
            </span>
          </button>
        )}
        <section className="card panel">
          {!mode ? (
            quiz ? (
              <>
                <span className="kicker">
                  {r.quiz.length + 1}/{items.length} · +15 {t('Dấu Ấn', 'Saigon Marks', '印记')}
                </span>
                <div className="quiz-progress" aria-hidden="true">
                  {items.map(([id]) => (
                    <span
                      key={id}
                      data-complete={r.quiz.includes(id)}
                      data-current={quiz[0] === id}
                    />
                  ))}
                </div>
                <h2>{quiz[1]}</h2>
                {quiz.slice(2, 5).map((n, i) => (
                  <button
                    className="secondary answer-choice"
                    onClick={() => {
                      if (n === quiz[5]) {
                        update({ quiz: [...r.quiz, quiz[0]] });
                        if (account) {
                          void post('activity', { action: 'quest', quest_id: quiz[0] }).catch(
                            () => null,
                          );
                        }
                        say(t('Chính xác! +15 Dấu Ấn', 'Correct! +15 Marks', '答对了！+15 印记'));
                      } else say(t('Thử lại nhé!', 'Try again!', '再试一次！'));
                    }}
                    key={n}
                  >
                    <span aria-hidden="true">{'ABC'[i]}</span>
                    <span>{n}</span>
                  </button>
                ))}
                <button className="plain" onClick={() => show(quiz[0])}>
                  {t('Đọc gợi ý', 'Read a hint', '阅读提示')} <ArrowRight size={17} />
                </button>
              </>
            ) : (
              <h2>
                <Check /> {t('Đã hoàn thành bộ câu hỏi', 'Quiz complete', '答题完成')}
              </h2>
            )
          ) : (
            <form
              key={mode}
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                submit(e.currentTarget);
              }}
            >
              <h3>{prompts[mode]}</h3>
              <input
                type="search"
                value={query}
                placeholder={t('Tìm địa điểm', 'Find place', '搜索地点')}
                onChange={(e) => {
                  const nextQuery = e.target.value;
                  search(nextQuery);
                  select(
                    (nextQuery
                      ? catalog.find((p) => matches(p, nextQuery))
                      : (catalog.find((p) => p.id === sel) ?? catalog[0])
                    )?.id || '',
                  );
                }}
                className="field"
              />
              <select
                required
                value={filtered.length ? activeSelection : ''}
                aria-label={t('Địa điểm', 'Place', '地点')}
                onChange={(e) => select(e.target.value)}
              >
                {filtered.length ? (
                  filtered.map((p) => (
                    <option value={p.id} key={p.id}>
                      {p.name}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>
                    {t('Không tìm thấy địa điểm', 'No matching place', '未找到地点')}
                  </option>
                )}
              </select>
              <textarea
                name="text"
                required
                minLength={12}
                maxLength={1600}
                rows={4}
                placeholder={t('Quan sát của bạn…', 'Your observations…', '你的观察…')}
              />
              <input type="file" name="photo" accept="image/*" required={mode === 1} />
              <label className="consent">
                <input required name="consent" type="checkbox" />
                {t(
                  'Tôi có quyền chia sẻ và đồng ý cho xét duyệt nội dung này.',
                  'I have permission to share and submit this for review.',
                  '我有权分享并同意提交审核。',
                )}
              </label>
              <button type="submit" disabled={busy} className="primary">
                {busy
                  ? '…'
                  : account
                    ? t('Gửi kiểm duyệt', 'Submit for review', '提交审核')
                    : t('Đăng nhập để gửi', 'Sign in to submit', '登录提交')}
              </button>
            </form>
          )}
          {msg && (
            <p role="status" className="insight">
              {msg}
            </p>
          )}
        </section>
        <aside className="empty card">
          <Companion profile={r} pose={mode === 1 ? 'camera' : 'star'} home />
          <h2>
            <Trophy /> {r.quiz.length * 15} {t('Dấu Ấn', 'Saigon Marks', '印记')}
          </h2>
          <p>
            {t(
              'Điểm trải nghiệm thử, chưa dùng đổi thưởng.',
              'Pilot marks cannot be redeemed yet.',
              '体验印记暂时无法兑换。',
            )}
          </p>
        </aside>
      </div>
    </div>
  );
}
