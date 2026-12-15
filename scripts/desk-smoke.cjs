// Local UI fixtures only. No real account, Supabase traffic or changes to user records.
const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const origin = process.env.TV_URL || 'http://127.0.0.1:3168';
(async () => {
  const browser = await chromium.launch();
  try {
    for (const width of [320, 390, 1366]) {
      const p = await browser.newPage({
        hasTouch: true,
        viewport: { width, height: width === 320 ? 652 : 846 },
      });
      p.setDefaultTimeout(16000);
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      const el = (s) => p.locator(s).first();
      const fit = async () =>
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      const admin = width !== 390;
      const writes = [];
      await p.route('**/api/account', (r) => {
        if (r.request().method() === 'POST') {
          writes.push(r.request().postDataJSON());
          return r.fulfill({ json: { ok: true } });
        }
        return r.fulfill({ json: { email: 'demo@example.org', id: 'demo', admin } });
      });
      await p.route('**/api/dashboard', (r) =>
        r.fulfill({
          json: [
            {
              status: 'pending',
              id: '1',
              body: 'Bài thử nghiệm',
              place_id: 'HCM-0049',
              created_at: '2026-01-01',
            },
          ],
        }),
      );
      let saved;
      await p.route('**/api/admin**', (r) => {
        if (r.request().method() === 'POST') {
          saved = r.request().postDataJSON();
          return r.fulfill({ json: { ok: true } });
        }
        const section = new URL(r.request().url()).searchParams.get('section');
        return r.fulfill({
          json:
            section === 'overview'
              ? { users: 4, places: 12, rooms: 1, submissions: 1, content: 3 }
              : { rows: [], pageSize: 25, total: 0, owner: true },
        });
      });
      await p.goto(origin + '/vi/explore');
      await el('.directory-head').waitFor();
      const buddy = el('[data-flight] > button');
      await el('[data-flight][data-home=true]').waitFor();
      await p.waitForTimeout(650);
      const rect = await buddy.boundingBox();
      const x = rect.x + rect.width / 2,
        y = rect.y + rect.height / 2;
      const c = await p.context().newCDPSession(p);
      const touch = (type, x, y) =>
        c.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }],
        });
      await touch('touchStart', x, y);
      for (let i = 1; i <= 8; i++)
        await touch('touchMove', x + ((34 - x) * i) / 8, y + ((370 - y) * i) / 8);
      await touch('touchEnd');
      await p.waitForTimeout(900);
      assert.ok((await buddy.boundingBox()).x < width * 0.25);
      assert.equal(await p.locator('[data-flight] [role=group]').count(), 0);
      await buddy.tap();
      const menu = el('[data-flight] [role=group]');
      await menu.waitFor();
      const bounds = await menu.boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width + 1);
      await menu.locator('header button').tap();
      await el('.nav-wrap .pill').click();
      await el('.desk').waitFor();
      await fit();
      if (admin) {
        await p.getByRole('button', { name: 'Địa điểm', exact: true }).click();
        await p.getByText('Thêm địa điểm', { exact: true }).click();
        await el('[name=name]').fill('Thử nghiệm');
        await el('[name=address]').fill('Địa chỉ thử nghiệm');
        await el('[name=area]').fill('Quận 1');
        await fit();
        await el('.editor-save .primary').click();
        await el('.editor').waitFor({ state: 'hidden' });
        assert.equal(saved.value.name, 'Thử nghiệm');
        await p.getByText('Chuyến đi của tôi', { exact: true }).click();
      }
      await el('.submission').waitFor();
      await fit();
      await el('.language-switch select').selectOption('en');
      await el('.desk-links button:last-child').click();
      await el('.directory-head').waitFor();
      assert.equal(writes.at(-1)?.action, 'logout');
      assert.equal(writes.at(-2)?.profile.lang, 'en');
      await p.goBack();
      await p
        .getByText('Vui lòng đăng nhập', { exact: true })
        .or(p.getByText('Sign in to continue', { exact: true }))
        .first()
        .waitFor();
      assert.equal(await p.locator('.desk').count(), 0);
      assert.deepEqual(errors, []);
      console.log(width, 'touch + dashboard passed');
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
