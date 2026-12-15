const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const QR = require('../asset/build-tools/node_modules/qrcode');
const root = process.env.TV_URL || 'http://127.0.0.1:3250';
async function main() {
  const browser = await chromium.launch();
  const errors = [];
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 850 },
      reducedMotion: 'reduce',
    });
    const first = (s) => page.locator(s).first();
    const click = (s) => first(s).click();
    page.setDefaultTimeout(9000);
    page.on('pageerror', (e) => errors.push(e.message));
    let saved,
      frames = [],
      plans = [];
    await page.route('**/api/account', async (route) => {
      if (route.request().method() === 'POST') {
        saved = route.request().postDataJSON().profile;
        return route.fulfill({ json: { ok: true } });
      }
      return route.fulfill({
        json: { id: 'test', email: 'test@example.org', profile: saved || null },
      });
    });
    await page.route('**/api/companion', (route) => {
      plans.push(route.request().postDataJSON());
      return route.fulfill({ json: { ids: ['HCM-0041', 'HCM-0035'] } });
    });
    await page.route('**/api/lens', (route) => {
      frames.push(route.request().postDataJSON());
      return route.fulfill({
        json: {
          id: null,
          object: 'Tượng rồng',
          description: 'Họa tiết vảy',
          context: 'Trang trí',
          history: '',
          source: '',
        },
      });
    });
    await page.addInitScript(() => {
      navigator.mediaDevices.getUserMedia = async () => {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 512;
        window.surface = c.getContext('2d');
        window.surface.fillStyle = 'teal';
        window.surface.fillRect(0, 0, 512, 512);
        window.stream = c.captureStream(10);
        return window.stream;
      };
    });
    await page.goto(root + '/vi/journey');
    await first('.theme-choice').waitFor();
    assert.equal(await page.locator('.theme-choice').count(), 5);
    assert.match(await first('nav button').innerText(), /Hành trình/);
    await click('.theme-choice');
    for (let i = 1; i <= 10; i++) {
      assert.equal(await first('.story-top span').innerText(), i + ' / 10');
      if (i === 3) {
        await click('.skip-question');
        continue;
      }
      if (await page.locator('.answers button').count()) await click('.answers button');
      else await first('.dialogue textarea').fill('Dinh Độc Lập');
      await click('.dialogue .advance');
    }
    await first('.stop').waitFor();
    assert.equal(plans.length, 1);
    assert.equal(plans[0].profile.theme, 'footprints');
    assert.equal(Object.keys(plans[0].profile.answers).length, 9);
    assert.match(await first('.stop').innerText(), /Dinh Độc Lập/);
    await click('.time-edit summary');
    await first('input[name=begin]').fill('11:00');
    await first('input[name=end]').fill('12:00');
    await click('.time-edit button[type=submit]');
    await click('.replace-stop');
    await first('.trip-search input').fill('cho ben thanh');
    await first('.result').filter({ hasText: 'Chợ Bến Thành' }).click();
    assert.match(await first('.stop').innerText(), /11:00 – 12:00/);
    assert.match(await first('.stop').innerText(), /Chợ Bến Thành/);
    await first('.trip-search input').fill('banh xeo 46a');
    await click('.result');
    await page.getByText('Bánh Xèo 46A', { exact: true }).first().waitFor();
    await page.locator('.trip-controls input').last().fill('18:00');
    await page.locator('.time-edit summary').last().click();
    const form = page.locator('.time-edit').last();
    await form.locator('[name=begin]').fill('17:00');
    await form.locator('[name=end]').fill('18:00');
    const scheduled = page.waitForRequest(request =>
      request.url().endsWith('/api/account') && request.method() === 'POST' &&
      request.postDataJSON().profile?.slots?.['HCM-NEW-0172']?.[0] === 1020
    );
    await form.locator('button[type=submit]').click();
    await (await scheduled).response();
    assert.deepEqual(saved.slots['HCM-0049'], [660, 720]);
    assert.deepEqual(saved.slots['HCM-NEW-0172'], [1020, 1080]);
    assert.equal(saved.hours, 9);
    await page.reload();
    await first('.stop').waitFor();
    assert.match(await page.locator('.time-edit summary').last().innerText(), /17:00 – 18:00/);
    console.log(
      '10 prompts, skip, AI selection, swap, search, two scheduled visits and account reload passed',
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await click('nav .to-lens');
    await click('.open-camera');
    await first('.recording').waitFor();
    await page.waitForTimeout(1350);
    assert.equal(frames.length, 0);
    await click('.consent input');
    await click('.live-button');
    await first('.lens-reply').waitFor();
    await first('.lens-reply').scrollIntoViewIfNeeded();
    const camera = await first('.viewfinder').boundingBox();
    assert.ok(Math.abs(camera.y) < 1 && Math.abs(camera.height - 844) < 1);
    assert.equal(await page.locator('.top:visible, .site-footer:visible').count(), 0);
    assert.doesNotMatch(await page.locator('.lens-page').innerText(), /deepseek/i);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.equal(frames.length, 1);
    assert.ok(frames[0].live);
    assert.ok(frames[0].image.startsWith('data:image/jpeg;base64,'));
    await click('.lens-expand');
    assert.match(await first('.lens-reply').innerText(), /Chưa xác định/);
    await click('.lens-expand');
    await page.evaluate(() => {
      window.surface.fillStyle = 'yellow';
      window.surface.fillRect(0, 0, 512, 512);
    });
    await page.waitForTimeout(7200);
    assert.equal(frames.length, 2);
    await first('.lens-talk .field input').fill('Đây là gì?');
    await click('.lens-talk .field button');
    await page.waitForTimeout(500);
    assert.equal(frames[2].question, 'Đây là gì?');
    assert.equal(frames[2].live, frames[0].live);
    await first('.lens-question input').fill('Làm bằng gì?');
    await click('.lens-question button');
    await page.waitForFunction(
      () => document.querySelector('.visitor-question')?.textContent === 'Làm bằng gì?',
    );
    assert.equal(frames[3].previous[0].question, frames[2].question);
    assert.equal(frames[3].live, frames[0].live);
    await click('.lens-author button');
    await first('dialog[open] .close').click();
    await click('.live-button');
    await click('.consent input');
    const code = await QR.toDataURL('thamvan:HCM-0049', { width: 512 });
    await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      window.surface.drawImage(img, 148, 148, 216, 216);
    }, code);
    await first('dialog[open] h2').waitFor();
    assert.equal(await first('dialog[open] h2').innerText(), 'Chợ Bến Thành');
    assert.equal(await page.evaluate(() => window.stream.getTracks()[0].readyState), 'ended');
    assert.equal(frames.length, 4);
    console.log(
      'Camera consent, scene change, Live, questions, local QR and track shutdown passed',
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
