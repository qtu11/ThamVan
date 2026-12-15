'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
import { labels, topics, type Profile } from '@/lib/journey';
import { translator } from '@/lib/locale-copy';
import { languages, type PlaceEdit, type CopySection } from '@/lib/editorial';
import { post, useTrip } from './session';

const tabs = {
  overview: 'Tổng quan',
  users: 'Tài khoản',
  profiles: 'Hồ sơ khảo sát',
  places: 'Địa điểm',
  content: 'Nội dung',
  submissions: 'Kiểm duyệt',
  rooms: 'Nhóm',
};
type Tab = keyof typeof tabs;
type UserRow = {
  id: string;
  email: string;
  profile: Profile;
  locked: boolean;
  admin: boolean;
  suspended: boolean;
  confirmed: boolean;
  answers?: number;
  updated_at?: string;
};
type Submission = {
  id: string;
  author: string;
  body: string;
  place_id: string;
  status: string;
  kind: number;
};
type Room = {
  code: string;
  creator: string;
  expires_at: string;
  tv_votes: { member: string; choices: string[] }[];
};
type Entry =
  | UserRow
  | Submission
  | Room
  | { value: PlaceEdit; changed: boolean }
  | (CopySection & { changed: boolean });
type Results = { rows: Entry[]; owner: boolean; total: number; pageSize: number } & Partial<
  Record<Tab, number | null>
>;
const stats = {
  users: 'Tài khoản',
  profiles: 'Hồ sơ khảo sát',
  places: 'Địa điểm hiển thị',
  submissions: 'Bài chờ duyệt',
  rooms: 'Nhóm còn hạn',
  content: 'Mục đã biên tập',
};
const status: Record<string, string> = {
  approved: 'Đã duyệt',
  rejected: 'Từ chối',
  pending: 'Chờ duyệt',
};
const fields: Record<string, string> = {
  intro: 'Địa danh mở đầu',
  cue: 'Gợi ý cuộn',
  footer: 'Chân trang',
  journey: 'Giới thiệu hành trình',
  explore: 'Khám phá',
  city: 'Thành phố',
  lens: 'Ống kính AI',
  quest: 'Thử thách',
  passport: 'Hộ chiếu',
  passes: 'Thẻ khám phá',
  group: 'Nhóm',
  dashboard: 'Trang khách hàng',
  login: 'Đăng nhập',
  register: 'Đăng ký',
  title: 'Tiêu đề',
  body: 'Nội dung',
  description: 'Mô tả',
  price: 'Giá USD',
  name: 'Tên',
  ask: 'Câu hỏi',
  label: 'Lựa chọn',
  hint: 'Gợi ý',
  reply: 'Phản hồi',
  question: 'Câu hỏi',
  correct: 'Đáp án đúng (1–3)',
  '0': 'Đáp án 1',
  '1': 'Đáp án 2',
  '2': 'Đáp án 3',
};
const blank = { summary: '', story: '', prompt: '' };
function newPlace(): Entry {
  return {
    value: {
      id: 'HCM-' + crypto.randomUUID().replaceAll('-', '').slice(0, 16),
      name: '',
      address: '',
      area: '',
      point: null,
      image: null,
      topic: 'local',
      verified: false,
      hidden: false,
      source: '',
      photoSource: null,
      license: '',
      author: '',
      vi: blank,
      en: blank,
      zh: blank,
    },
    changed: false,
  };
}
function describe(e: Entry) {
  if ('value' in e)
    return [
      e.value.name || 'Địa điểm mới',
      e.value.area + ' · ' + (e.value.hidden ? 'Đã ẩn' : e.value.id),
    ];
  if ('profile' in e)
    return [
      e.email || e.id,
      [
        e.answers !== undefined ? e.answers + ' câu khảo sát' : '',
        e.suspended ? 'Đã khóa' : e.admin ? 'Quản trị viên' : e.confirmed ? 'Khách hàng' : 'Chưa xác nhận',
        e.updated_at ? new Date(e.updated_at).toLocaleDateString('vi') : '',
      ]
        .filter(Boolean)
        .join(' · '),
    ];
  if ('body' in e) return [e.body.slice(0, 100), status[e.status] + ' · ' + e.place_id];
  if ('code' in e)
    return [
      'Nhóm ' + e.code.slice(0, 8),
      e.tv_votes.length + ' thành viên · ' + new Date(e.expires_at).toLocaleDateString('vi'),
    ];
  return [e.title, e.changed ? 'Đã chỉnh sửa' : 'Bản gốc'];
}
function readForm(e: Entry, f: FormData) {
  const get = (k: string) => String(f.get(k) ?? '').trim();
  if ('profile' in e)
    return {
      action: 'user',
      id: e.id,
      admin: f.has('admin'),
      suspended: f.has('suspended'),
      profile: { ...JSON.parse(get('profile')), name: get('name'), address: get('address') },
    };
  if ('value' in e) {
    const translate = (l: string) => ({
      summary: get(l + 'summary'),
      story: get(l + 'story'),
      prompt: get(l + 'prompt'),
    });
    const lat = get('lat'),
      lng = get('lng');
    if (!!lat !== !!lng) throw Error('point');
    return {
      action: 'place',
      value: {
        id: e.value.id,
        name: get('name'),
        address: get('address'),
        area: get('area'),
        topic: get('topic'),
        point: lat ? { lat: Number(lat), lng: Number(lng) } : null,
        image: get('image') || null,
        verified: f.has('verified'),
        hidden: f.has('hidden'),
        source: get('source'),
        photoSource: get('photoSource') || null,
        author: get('author'),
        license: get('license'),
        vi: translate('vi'),
        en: translate('en'),
        zh: translate('zh'),
      },
    };
  }
  if ('body' in e)
    return {
      action: 'submission',
      id: e.id,
      body: get('body'),
      kind: Number(get('kind')),
      place_id: get('place_id'),
      status: get('status'),
    };
  if ('code' in e)
    return { action: 'room', code: e.code, expires_at: new Date(get('expires_at')).toISOString() };
  return {
    action: 'copy',
    id: e.id,
    fields: Object.fromEntries(Object.keys(e.fields).map((k) => [k, get(k)])),
  };
}
function Photo({ id }: { id: string }) {
  const [photo, set] = useState('');
  return photo.startsWith('data:') ? (
    <img src={photo} alt="Ảnh gửi kèm" />
  ) : (
    <button
      type="button"
      className="plain"
      onClick={async () => {
        try {
          const res = await fetch('/api/admin?section=submissions&photo=' + id);
          if (!res.ok) throw Error();
          const data = await res.json();
          set(data.photo ? 'data:image/jpeg;base64,' + data.photo : 'Không có ảnh');
        } catch {
          set('Tải lại ảnh');
        }
      }}
    >
      {photo || 'Xem ảnh gửi kèm'}
    </button>
  );
}
function Editor({
  entry: e,
  owner,
  save,
}: {
  entry: Entry;
  owner: boolean;
  save: (data: object) => void;
}) {
  if ('profile' in e) {
    const { name, address, ...other } = e.profile;
    if (e.locked)
      return <p>Tài khoản quản trị được bảo vệ. Bạn có thể sửa hồ sơ của mình ở mục Cá nhân.</p>;
    return (
      <>
        <label>
          Tên linh vật
          <input name="name" required maxLength={24} defaultValue={name} />
        </label>
        <label>
          Cách xưng hô
          <input name="address" required maxLength={24} defaultValue={address} />
        </label>
        {e.answers !== undefined && (
          <p>
            Khảo sát sở thích: <strong>{e.answers}</strong> câu đã trả lời
            {e.updated_at && ' · cập nhật ' + new Date(e.updated_at).toLocaleString('vi')}. Nội
            dung từng câu nằm trong mục JSON bên dưới (khóa <code>answers</code>).
          </p>
        )}
        <label className="check">
          <input type="checkbox" name="suspended" defaultChecked={e.suspended} />
          Khóa đăng nhập
        </label>
        {owner && (
          <label className="check">
            <input type="checkbox" name="admin" disabled={!e.confirmed} defaultChecked={e.admin} />
            Quyền quản trị
          </label>
        )}
        <details>
          <summary>Hồ sơ, lịch trình và tiến độ (JSON)</summary>
          <textarea name="profile" defaultValue={JSON.stringify(other, null, 2)} rows={18} />
        </details>
      </>
    );
  }
  if ('body' in e)
    return (
      <>
        <p>Tác giả · {e.author}</p>
        <label>
          Mã địa điểm
          <input required name="place_id" defaultValue={e.place_id} />
        </label>
        <label>
          Loại bài
          <select name="kind" defaultValue={e.kind}>
            {['Ảnh', 'Câu chuyện', 'Khám phá', 'Trải nghiệm', 'Cộng đồng'].map((n, i) => (
              <option value={i + 1} key={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label>
          Nội dung
          <textarea
            name="body"
            required
            rows={6}
            minLength={12}
            maxLength={1600}
            defaultValue={e.body}
          />
        </label>
        <Photo id={e.id} />
        <label>
          Trạng thái
          <select name="status" defaultValue={e.status}>
            {Object.entries(status).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </>
    );
  if ('code' in e) {
    const d = new Date(e.expires_at);
    return (
      <>
        <p>Chủ nhóm · {e.creator}</p>
        <label>
          Thời điểm hết hạn theo giờ máy
          <input
            name="expires_at"
            type="datetime-local"
            required
            defaultValue={new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
          />
        </label>
        {e.tv_votes.map((v) => (
          <details key={v.member}>
            <summary>{v.member}</summary>
            <label>
              Mã địa điểm, cách nhau bằng dấu phẩy
              <textarea name={v.member} defaultValue={v.choices.join(', ')} />
            </label>
            <button
              type="button"
              className="plain"
              onClick={(event) =>
                save({
                  action: 'vote',
                  room: e.code,
                  member: v.member,
                  choices: String(new FormData(event.currentTarget.form!).get(v.member))
                    .split(/[,\s]+/)
                    .filter(Boolean),
                })
              }
            >
              Lưu phiếu này
            </button>
          </details>
        ))}
      </>
    );
  }
  if ('fields' in e)
    return (
      <>
        {Object.entries(e.fields).map(([k, v]) => (
          <label key={k}>
            {fields[k.split('.').at(-1)!] || k} <small>{k}</small>
            {v.length > 90 ? (
              <textarea
                name={k}
                defaultValue={v}
                rows={Math.min(10, Math.ceil(v.length / 55))}
                required
              />
            ) : (
              <input required name={k} defaultValue={v} />
            )}
          </label>
        ))}
      </>
    );
  const p = e.value;
  return (
    <>
      <small>{p.id}</small>
      <label>
        Tên địa điểm
        <input name="name" required defaultValue={p.name} />
      </label>
      <label>
        Địa chỉ
        <input name="address" required defaultValue={p.address} />
      </label>
      <label>
        Khu vực
        <input name="area" required defaultValue={p.area} />
      </label>
      <label>
        Chủ đề
        <select name="topic" defaultValue={p.topic}>
          {topics.map((k) => (
            <option value={k} key={k}>
              {labels(translator('vi'))[k]}
            </option>
          ))}
        </select>
      </label>
      <div className="two-col">
        <label>
          Vĩ độ
          <input type="number" step="any" name="lat" defaultValue={p.point?.lat} />
        </label>
        <label>
          Kinh độ
          <input type="number" step="any" name="lng" defaultValue={p.point?.lng} />
        </label>
      </div>
      <label className="check">
        <input type="checkbox" name="verified" defaultChecked={p.verified} />
        Đã kiểm chứng
      </label>
      <label className="check">
        <input type="checkbox" name="hidden" defaultChecked={p.hidden} />
        Ẩn khỏi danh bạ
      </label>
      {languages.map((l) => (
        <details key={l} open={l === 'vi'}>
          <summary>{l.toUpperCase()}</summary>
          <label>
            Tóm tắt
            <textarea name={l + 'summary'} defaultValue={p[l].summary} />
          </label>
          <label>
            Câu chuyện
            <textarea name={l + 'story'} rows={5} defaultValue={p[l].story} />
          </label>
          <label>
            Gợi ý quan sát
            <textarea name={l + 'prompt'} defaultValue={p[l].prompt} />
          </label>
        </details>
      ))}
      <details>
        <summary>Ảnh và nguồn tư liệu</summary>
        <label>
          Đường dẫn ảnh có sẵn trong /images/
          <input name="image" defaultValue={p.image || ''} />
        </label>
        <label>
          Tác giả
          <input name="author" defaultValue={p.author} />
        </label>
        <label>
          Giấy phép
          <input name="license" defaultValue={p.license} />
        </label>
        <label>
          Nguồn ảnh
          <input name="photoSource" type="url" defaultValue={p.photoSource || ''} />
        </label>
        <label>
          Nguồn thông tin
          <input name="source" type="url" defaultValue={p.source} />
        </label>
      </details>
    </>
  );
}

export default function Admin() {
  const { go, refreshContent, notice, logout } = useTrip();
  const [section, setSection] = useState<Tab>('overview'),
    [page, setPage] = useState(1),
    [lang, language] = useState('vi'),
    [query, search] = useState(''),
    [result, setResult] = useState<Results>(),
    [entry, edit] = useState<Entry>(),
    [error, report] = useState(''),
    [busy, wait] = useState(false),
    [nonce, reload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ section, page: String(page), lang, q: query });
    setResult(undefined);
    report('');
    fetch('/api/admin?' + params, { signal: controller.signal, cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw Error(String(res.status));
        const data = await res.json();
        if (!controller.signal.aborted) setResult(data);
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          report(
            ['401', '403'].includes(e.message)
              ? 'Phiên không có quyền quản trị. Vui lòng đăng nhập lại.'
              : 'Không thể tải dữ liệu. Kiểm tra cấu hình Supabase và các bảng quản trị.',
          );
      });
    return () => controller.abort();
  }, [section, page, lang, query, nonce]);
  function tab(t: Tab) {
    if (t !== section) setResult(undefined);
    setSection(t);
    edit(undefined);
    search('');
    setPage(1);
    report('');
    window.scrollTo(0, 0);
  }
  async function save(data: object) {
    if (busy) return;
    wait(true);
    report('');
    try {
      await post('admin', data);
      edit(undefined);
      reload((n) => n + 1);
      notice('Đã lưu thay đổi.');
      if (section === 'places' || section === 'content') refreshContent();
      window.scrollTo(0, 0);
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      report(
        code === '400'
          ? 'Dữ liệu chưa hợp lệ. Kiểm tra các trường, mã địa điểm và định dạng.'
          : code === '403'
            ? 'Không có quyền thực hiện thay đổi này.'
            : 'Chưa lưu được. Vui lòng kiểm tra kết nối rồi thử lại.',
      );
    } finally {
      wait(false);
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!entry) return;
    try {
      const data = readForm(entry, new FormData(event.currentTarget));
      if (
        'profile' in entry &&
        'admin' in data &&
        (data.admin !== entry.admin || data.suspended !== entry.suspended) &&
        !confirm('Xác nhận thay đổi quyền truy cập của ' + entry.email + '?')
      )
        return;
      void save(data);
    } catch {
      report('Kiểm tra tọa độ, ngày giờ hoặc cú pháp JSON.');
    }
  }
  return (
    <div className="desk">
      <header className="desk-heading">
        <div>
          <p>Thám Văn</p>
          <h1>Quản trị</h1>
        </div>
        <div className="tools">
          <button className="plain" onClick={() => go('dashboard')}>
            Chuyến đi của tôi
          </button>
          <button className="plain" onClick={logout}>
            Đăng xuất
          </button>
        </div>
      </header>
      <div className="desk-links">
        {(Object.keys(tabs) as Tab[]).map((t) => (
          <button disabled={busy} aria-pressed={t === section} key={t} onClick={() => tab(t)}>
            {tabs[t]}
          </button>
        ))}
      </div>
      {!entry && (
        <div className="desk-heading">
          <h2>
            {tabs[section]} {result?.total != null && <em>{result.total}</em>}
          </h2>
          {section === 'places' && (
            <button className="primary" onClick={() => edit(newPlace())}>
              <Plus size={17} />
              Thêm địa điểm
            </button>
          )}
          {section === 'content' && (
            <select
              aria-label="Ngôn ngữ nội dung"
              value={lang}
              onChange={(e) => language(e.target.value)}
            >
              {languages.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          )}
        </div>
      )}
      {error && !entry && (
        <div role="alert">
          {error}{' '}
          <button className="plain" onClick={() => reload((n) => n + 1)}>
            Thử lại
          </button>
        </div>
      )}
      {!result && !error && <p role="status">Đang tải…</p>}
      {entry ? (
        <form
          className="editor"
          onSubmit={submit}
          key={
            section +
            ':' +
            ('value' in entry
              ? entry.value.id
              : 'code' in entry
                ? entry.code
                : 'lang' in entry
                  ? entry.lang + ':' + entry.id
                  : entry.id)
          }
        >
          <button
            type="button"
            className="plain"
            disabled={busy}
            onClick={() => {
              edit(undefined);
              report('');
            }}
          >
            <ChevronLeft size={17} />
            Quay lại
          </button>
          <h2>{describe(entry)[0]}</h2>
          <Editor entry={entry} owner={!!result?.owner} save={save} />
          {!('locked' in entry && entry.locked) && (
            <div className="editor-save">
              {error && <p role="alert">{error}</p>}
              <button className="primary" disabled={busy}>
                {busy ? 'Đang lưu…' : 'code' in entry ? 'Lưu hạn nhóm' : 'Lưu thay đổi'}
              </button>
              {'changed' in entry && entry.changed && (
                <button
                  className="plain"
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (
                      confirm('Bỏ chỉnh sửa và khôi phục dữ liệu gốc? Địa điểm tạo mới sẽ bị xóa.')
                    )
                      save({
                        action: 'reset',
                        key: 'value' in entry ? 'place:' + entry.value.id : 'copy:' + entry.id,
                      });
                  }}
                >
                  Khôi phục bản gốc
                </button>
              )}
            </div>
          )}
        </form>
      ) : section === 'overview' ? (
        result && (
          <div>
            {Object.entries(stats).map(([key, label]) => (
              <button className="desk-line" key={key} onClick={() => tab(key as Tab)}>
                <strong>{label}</strong>
                <em>{result[key as Tab] ?? 'Chưa kết nối'}</em>
                <ArrowRight size={18} />
              </button>
            ))}
          </div>
        )
      ) : (
        <div>
          {(section === 'places' || section === 'profiles') && (
            <form
              className="desk-search"
              onSubmit={(e) => {
                e.preventDefault();
                setPage(1);
                search(String(new FormData(e.currentTarget).get('q') || ''));
              }}
            >
              <input
                className="field"
                name="q"
                type="search"
                placeholder={
                  section === 'profiles' ? 'Email hoặc tên linh vật' : 'Tên, quận hoặc mã địa điểm'
                }
                defaultValue={query}
              />
              <button className="secondary">
                <Search size={18} />
                Tìm
              </button>
            </form>
          )}
          {result?.rows.map((e, i) => {
            const [title, sub] = describe(e);
            return (
              <button
                className="desk-line"
                key={i}
                onClick={() => {
                  report('');
                  edit(e);
                  window.scrollTo(0, 0);
                }}
              >
                <strong>{title}</strong>
                <small>{sub}</small>
                <ArrowRight size={18} />
              </button>
            );
          })}
          {result && !result.rows.length && <p>Chưa có dữ liệu.</p>}
          {result && result.total > result.pageSize && (
            <div className="row pager">
              <button
                className="secondary"
                disabled={page === 1}
                onClick={() => {
                  setPage(page - 1);
                  window.scrollTo(0, 0);
                }}
              >
                <ChevronLeft size={16} />
                Trước
              </button>
              {page} / {Math.ceil(result.total / result.pageSize)}
              <button
                className="secondary"
                disabled={page * result.pageSize >= result.total}
                onClick={() => {
                  setPage(page + 1);
                  window.scrollTo(0, 0);
                }}
              >
                Sau
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
