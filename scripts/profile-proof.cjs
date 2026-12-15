// End-to-end proof: create an account, sign in through the local API, save a
// survey profile, read it back from public.tv_profiles, then clean up.
const { readFileSync } = require('node:fs');
const { Client } = require('pg');

const env = Object.fromEntries(
  readFileSync('.env', 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.includes('=') && !line.trim().startsWith('#'))
    .map((line) => {
      const i = line.indexOf('=');
      const key = line.slice(0, i).trim();
      const raw = line.slice(i + 1).trim();
      return [key, /^(['"]).*\1$/.test(raw) ? raw.slice(1, -1) : raw];
    }),
);

const base = 'http://localhost:3000';
const email = `proof-${Date.now()}@example.invalid`;
const password = 'ProbePass123!';

const profile = {
  lang: 'vi',
  name: 'Mây',
  country: 'VN',
  age: 1,
  address: 'bạn',
  coat: 0,
  hair: 0,
  accessory: 0,
  face: 0,
  skin: 0,
  dye: 0,
  hat: 0,
  outfit: 0,
  prop: 0,
  motion: 'lively',
  size: 'medium',
  topics: ['food', 'culture'],
  hours: 4,
  startMinute: 540,
  theme: null,
  slots: {},
  budget: 1,
  transport: 0,
  style: 0,
  party: 0,
  pace: 1,
  saved: [],
  route: [],
  done: [],
  complete: false,
  quiz: [],
  answers: { f01: ['f01-a'], t01: ['t01-b'] },
  changes: 0,
};

async function admin(path, init = {}) {
  const res = await fetch(env.NEXT_PUBLIC_SUPABASE_URL + '/auth/v1/admin' + path, {
    ...init,
    headers: {
      apikey: env.SUPABASE_SECRET_KEY,
      'content-type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw Error(`admin ${path} ${res.status} ${JSON.stringify(body)}`);
  return body;
}

function cookies(res) {
  return res
    .headers
    .getSetCookie()
    .map((line) => line.split(';')[0])
    .filter((pair) => pair.includes('='))
    .join('; ');
}

async function call(path, body, cookie = '') {
  const res = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      origin: base,
      'content-type': 'application/json',
      ...(cookie ? { cookie } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => null);
  return { res, data, cookie: cookie || cookies(res) };
}

(async () => {
  const created = await admin('/users', {
    method: 'POST',
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  const id = created.id;
  console.log('1. account created', id, email);

  const login = await call('/api/account', { action: 'login', email, password });
  console.log('2. login', login.res.status, 'cookies', login.cookie.split(';').length);
  if (!login.res.ok || !login.cookie.includes('sb-')) throw Error('login failed');

  const who = await call('/api/account', null, login.cookie);
  console.log('3. session read', who.res.status, who.data.email === email, 'admin', who.data.admin);

  const save = await call(
    '/api/account',
    { action: 'save', profile },
    login.cookie,
  );
  console.log('4. save', save.res.status, JSON.stringify(save.data));
  if (!save.res.ok) throw Error('save failed');

  const db = new Client({
    host: 'db.' + new URL(env.NEXT_PUBLIC_SUPABASE_URL).host.split('.')[0] + '.supabase.co',
    port: 5432,
    user: 'postgres',
    password: env.SUPABASE_DB_PASSWORD,
    database: 'postgres',
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 15000,
  });
  await db.connect();
  try {
    const row = await db.query(
      'select id,email,lang,name,answers,updated_at from public.tv_profiles where id=$1',
      [id],
    );
    console.log(
      '5. SQL row',
      row.rows.length,
      row.rows[0] && JSON.stringify({ answers: row.rows[0].answers, lang: row.rows[0].lang }),
    );
    if (!row.rows.length) throw Error('profile row missing');
    const answerKeys = await db.query(
      "select count(*)::int as n from public.tv_profiles, jsonb_object_keys(answers) k where id=$1",
      [id],
    );
    console.log('6. queryable answer keys', answerKeys.rows[0].n);
  } finally {
    await db.end();
  }

  const again = await call('/api/account', null, login.cookie);
  console.log('7. stored flag', again.data.stored);

  const dash = await call('/api/dashboard', null, login.cookie);
  console.log('8. dashboard', dash.res.status, Array.isArray(dash.data), dash.data.length);

  await admin('/users/' + id, { method: 'DELETE' });
  console.log('9. account deleted (profile row cascades)');
})().catch((e) => {
  console.error('PROOF FAILED:', e.message);
  process.exitCode = 1;
});
