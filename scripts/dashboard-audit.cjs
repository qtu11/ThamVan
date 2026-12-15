// Browser check for the two dashboards: a customer sees their saved survey,
// an administrator can find that survey row and open the editor.
const { readFileSync, mkdirSync } = require('node:fs');
const { chromium } = require('playwright');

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
const profile = (name, answers) => ({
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
  answers,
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

async function session(browser, email) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const res = await context.request.post(base + '/api/account', {
    headers: { origin: base, 'content-type': 'application/json' },
    data: { action: 'login', email, password },
  });
  if (!res.ok()) throw Error('login failed ' + email + ' ' + res.status());
  return context;
}

(async () => {
  mkdirSync('asset', { recursive: true });
  const adminEmail = `audit-admin-${stamp}@example.invalid`;
  const customerEmail = `audit-customer-${stamp}@example.invalid`;
  const adminUser = await admin('/users', {
    method: 'POST',
    body: JSON.stringify({
      email: adminEmail,
      password,
      email_confirm: true,
      app_metadata: { tv_admin: true },
    }),
  });
  const customer = await admin('/users', {
    method: 'POST',
    body: JSON.stringify({ email: customerEmail, password, email_confirm: true }),
  });

  const browser = await chromium.launch();
  const problems = [];
  try {
    const customerContext = await session(browser, customerEmail);
    const saved = await customerContext.request.post(base + '/api/account', {
      headers: { origin: base, 'content-type': 'application/json' },
      data: {
        action: 'save',
        profile: profile('Audit', { f01: ['f01-a', 'f01-c'], f02: ['f02-b'] }),
      },
    });
    const savedBody = await saved.json();
    if (!savedBody.stored) throw Error('survey not stored');
    const customerPage = await customerContext.newPage();
    customerPage.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
    await customerPage.goto(base + '/vi/dashboard', { waitUntil: 'networkidle' });
    await customerPage.getByText('Xem câu trả lời đã lưu').click();
    const rows = await customerPage.locator('.survey-answers li').count();
    const shown = await customerPage.locator('.survey-desk').innerText();
    if (!shown.includes('2/50')) throw Error('answer counter missing: ' + shown.slice(0, 120));
    if (rows !== 2) throw Error('expected 2 answer rows, saw ' + rows);
    await customerPage.screenshot({ path: 'asset/audit-dashboard.png', fullPage: true });
    console.log('1. customer dashboard', rows, 'answer rows, stored note:', shown.includes('máy chủ'));

    const adminContext = await session(browser, adminEmail);
    const adminPage = await adminContext.newPage();
    adminPage.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
    await adminPage.goto(base + '/vi/admin', { waitUntil: 'networkidle' });
    await adminPage.getByRole('button', { name: 'Hồ sơ khảo sát', exact: true }).click();
    await adminPage.getByText(customerEmail).waitFor({ timeout: 20000 });
    const list = await adminPage.locator('.desk').innerText();
    if (!list.includes('2 câu khảo sát')) throw Error('survey count missing from list');
    await adminPage.screenshot({ path: 'asset/audit-admin-profiles.png', fullPage: true });
    await adminPage.getByText(customerEmail).click();
    await adminPage.getByText('câu đã trả lời').waitFor({ timeout: 10000 });
    await adminPage.screenshot({ path: 'asset/audit-admin-editor.png', fullPage: true });
    console.log('2. admin profile list + editor rendered');

    // Edit one answer through the real form and read it back after the reload.
    await adminPage.getByText('Hồ sơ, lịch trình và tiến độ (JSON)').click();
    const box = adminPage.locator('textarea[name="profile"]');
    const draft = JSON.parse(await box.inputValue());
    draft.answers = { ...draft.answers, f01: ['f01-b'] };
    await box.fill(JSON.stringify(draft, null, 2));
    await adminPage.getByRole('button', { name: 'Lưu thay đổi' }).click();
    await adminPage.getByText('Đã lưu thay đổi.').waitFor({ timeout: 20000 });
    await adminPage.getByText(customerEmail).click();
    await adminPage.getByText('Hồ sơ, lịch trình và tiến độ (JSON)').click();
    const after = JSON.parse(await adminPage.locator('textarea[name="profile"]').inputValue());
    if (after.answers?.f01?.[0] !== 'f01-b') throw Error('admin form did not save the answer');
    console.log('3. admin form saved edited survey answer');

    if (problems.length) throw Error('console errors: ' + problems.join(' | '));
    console.log('4. no console errors');
  } finally {
    await browser.close();
    await admin('/users/' + customer.id, { method: 'DELETE' });
    await admin('/users/' + adminUser.id, { method: 'DELETE' });
    console.log('5. probe accounts deleted');
  }
})().catch((e) => {
  console.error('DASHBOARD AUDIT FAILED:', e.message);
  process.exitCode = 1;
});
