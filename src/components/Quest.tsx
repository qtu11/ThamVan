'use client';
import { useState } from 'react';
import { Trophy, ArrowRight, Check } from 'lucide-react';
import { imageData } from '@/lib/photo';
import { useTrip, post } from './session';
import { matches } from '@/lib/journey';
import Companion from './Companion';
export default function Quest() {
  const { catalog, user: r, account, t, login, update, show } = useTrip();
  const [mode, set] = useState(0),
    [msg, say] = useState(''),
    [busy, wait] = useState(false),
    [query, search] = useState(''),
    [sel, select] = useState('HCM-0049');
  const items = [
    [
      'HCM-0049',
      t(
        'Chợ Bến Thành hiện nay khánh thành vào năm nào?',
        'When did the current Bến Thành Market open?',
        '如今的滨城市场哪年开业？',
      ),
      '1900',
      '1914',
      '1945',
      '1914',
    ],
    [
      'HCM-0051',
      t(
        'Bưu điện Trung tâm được xây dựng vào giai đoạn nào?',
        'When was the Central Post Office built?',
        '中央邮局是什么时候建成的？',
      ),
      '1886–1891',
      '1920–1925',
      '1964–1968',
      '1886–1891',
    ],
    [
      'HCM-0066',
      t(
        'Công trình nào được xây dựng từ năm 1898 đến 1900?',
        'Which landmark was built between 1898 and 1900?',
        '哪座建筑建于 1898 至 1900 年？',
      ),
      'Bến Nhà Rồng',
      'Dinh Độc Lập',
      'Nhà hát Thành phố',
      'Nhà hát Thành phố',
    ],
  ];
  const quiz = items.find((x) => !r.quiz.includes(x[0]));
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
      <h1>{t('Thử thách Sài Gòn', 'Saigon Quest', '西贡挑战')}</h1>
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
      <div className="two-col">
        <section className="card panel">
          {!mode ? (
            quiz ? (
              <>
                <span className="kicker">
                  {r.quiz.length + 1}/3 · +15 {t('Dấu Ấn', 'Saigon Marks', '印记')}
                </span>
                <h2>{quiz[1]}</h2>
                {quiz.slice(2, 5).map((n) => (
                  <button
                    className="secondary"
                    onClick={() => {
                      if (n === quiz[5]) {
                        update({ quiz: [...r.quiz, quiz[0]] });
                        say(t('Chính xác! +15 Dấu Ấn', 'Correct! +15 Marks', '答对了！+15 印记'));
                      } else say(t('Thử lại nhé!', 'Try again!', '再试一次！'));
                    }}
                    key={n}
                  >
                    {n}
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
                  search(e.target.value);
                  select(catalog.find((p) => matches(p, e.target.value))?.id || '');
                }}
                className="field"
              />
              <select
                required
                value={sel}
                aria-label={t('Địa điểm', 'Place', '地点')}
                onChange={(e) => select(e.target.value)}
              >
                {catalog
                  .filter((p) => !query || matches(p, query))
                  .map((p) => (
                    <option value={p.id} key={p.id}>
                      {p.name}
                    </option>
                  ))}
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
