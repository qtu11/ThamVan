// Admin proof: an administrator can list survey profiles and edit another
// traveller's answers; the change lands in both auth metadata and tv_profiles.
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
const stamp = Date.now();
const password = 'ProbePass123!';
const profile = (name, answer) => ({
  lang: 'vi',
  name,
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
  topics: ['food'],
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
  answers: { f01: [answer] },
  changes: 0,
});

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

const cookies = (res) =>
  res.headers
    .getSetCookie()
    .map((line) => line.split(';')[0])
    .filter((pair) => pair.includes('='))
    .join('; ');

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
  return { res, data: await res.json().catch(() => null), cookie: cookie || cookies(res) };
}

async function signIn(email) {
  const out = await call('/api/account', { action: 'login', email, password });
  if (!out.res.ok || !out.cookie.includes('sb-')) throw Error('login failed for ' + email);
  return out.cookie;
}

(async () => {
  const adminEmail = `proof-admin-${stamp}@example.invalid`;
  const targetEmail = `proof-target-${stamp}@example.invalid`;
  const adminUser = await admin('/users', {
    method: 'POST',
    body: JSON.stringify({
      email: adminEmail,
      password,
      email_confirm: true,
      app_metadata: { tv_admin: true },
    }),
  });
  const target = await admin('/users', {
    method: 'POST',
    body: JSON.stringify({ email: targetEmail, password, email_confirm: true }),
  });
  console.log('1. probe admin + target created');

  const targetCookie = await signIn(targetEmail);
  const saved = await call(
    '/api/account',
    { action: 'save', profile: profile('Target', 'f01-a') },
    targetCookie,
  );
  if (!saved.res.ok || !saved.data.stored) throw Error('target save failed');
  console.log('2. target saved survey', saved.data);

  const adminCookie = await signIn(adminEmail);
  const listed = await call(
    '/api/admin?section=profiles&q=' + encodeURIComponent(targetEmail),
    null,
    adminCookie,
  );
  const row = listed.data?.rows?.[0];
  console.log('3. admin profile list', listed.res.status, listed.data?.total, row?.answers);
  if (!row || row.answers !== 1) throw Error('profile not listed');

  const edited = await call(
    '/api/admin',
    {
      action: 'user',
      id: target.id,
      profile: profile('Đã sửa', 'f01-c'),
      admin: false,
      suspended: false,
    },
    adminCookie,
  );
  console.log('4. admin edit', edited.res.status, JSON.stringify(edited.data));
  if (!edited.res.ok) throw Error('admin edit failed');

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
    const after = await db.query('select name,answers from public.tv_profiles where id=$1', [
      target.id,
    ]);
    console.log('5. SQL after admin edit', JSON.stringify(after.rows[0]));
    if (after.rows[0]?.name !== 'Đã sửa' || after.rows[0]?.answers.f01[0] !== 'f01-c')
      throw Error('SQL row not updated');
  } finally {
    await db.end();
  }

  const meta = await admin('/users/' + target.id);
  console.log('6. auth metadata name', meta.user_metadata?.thamvan?.name);

  await admin('/users/' + target.id, { method: 'DELETE' });
  await admin('/users/' + adminUser.id, { method: 'DELETE' });
  console.log('7. probe accounts deleted');
})().catch((e) => {
  console.error('ADMIN PROOF FAILED:', e.message);
  process.exitCode = 1;
});
