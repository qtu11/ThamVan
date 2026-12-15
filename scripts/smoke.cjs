const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const QR = require('../asset/build-tools/node_modules/qrcode');
const root = process.env.TV_URL || 'http://127.0.0.1:3100';
async function main() {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  try {
    for (const [width, height, lang] of [
      [390, 844, 'vi'],
      [1440, 900, 'en'],
      [320, 690, 'zh'],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        hasTouch: width < 500,
        reducedMotion: 'reduce',
      });
      page.on('pageerror', (e) => errors.push(e.message));
      page.setDefaultTimeout(35000);
      const click = async (s) => page.locator(s).first().click();
      const fit = async () =>
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          'horizontal scroll on ' + page.url(),
        );
      await page.goto(root + '/vi/welcome');
      await click('.languages button[lang=' + lang + ']');
      await page.waitForTimeout(100);
      assert.equal(
        await page.locator('.brand').first().innerText(),
        lang === 'vi' ? 'Thám Văn' : 'SaiGonPass',
      );
      await fit();
      await click('.advance');
      await page.locator('form input').fill('Miu');
      await click('.advance');
      assert.match(await page.locator('h1').innerText(), /Miu/);
      await click('.advance');
      const world = page.locator('.globe-picker canvas');
      await world.waitFor();
      await page.waitForTimeout(550);
      const box = await world.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + 20, box.y + 76, { steps: 5 });
      await page.mouse.up();
      await click('.country-input input');
      await page.locator('.country-input input').fill('JP');
      await click('.country-list button');
      assert.equal(await page.locator('.country-input b').innerText(), 'JP');
      await click('.advance');
      await page.locator('form input').fill('Tú');
      await click('.advance');
      await page.locator('.swatches button').nth(2).click();
      await fit();
      await click('.advance');
      await fit();
      await click('.advance');
      await page.locator('.snow-survey').waitFor();
      await click('nav .to-explore');
      await page.locator('.place-btn').first().waitFor();
      await fit();
      await page.locator('input[type=search]').fill('banh xeo 46a');
      await click('.place-btn');
      await page.locator('dialog[open] h2').waitFor();
      assert.equal(await page.locator('dialog[open] h2').innerText(), 'Bánh Xèo 46A');
      await click('.close');
      await click('nav .to-journey');
      await click('.quick-trip button');
      await page.locator('.stop').first().waitFor();
      await fit();
      await click('.stop [aria-pressed]');
      await page.reload();
      await page.locator('.stop .plain[aria-pressed=true]').first().waitFor();
      console.log('Restored journey', lang);
      await click('nav .to-lens');
      await page.locator('input[type=file]').setInputFiles({
        name: 'qr.png',
        mimeType: 'image/png',
        buffer: await QR.toBuffer('thamvan:HCM-0049'),
      });
      await page.locator('dialog[open] h2').waitFor();
      assert.equal(
        await page.locator('dialog[open] h2').innerText(),
        'Chợ Bến Thành',
      );
      await click('dialog[open] .close');
      if (width <= 970) await click('.lens-exit');
      await click('nav .to-quest');
      await page.getByText('1914', { exact: true }).click();
      await page.locator('[role=status]').waitFor();
      await click('nav .to-profile');
      await page.locator('.passport').waitFor();
      await fit();
      assert.match(await page.locator('.passport').innerText(), /Miu/);
      await click('.passport button');
      await page.locator('input[type=email]').waitFor();
      await fit();
      await page.close();
      console.log(width, lang, 'pass');
    }
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await context.newPage();
    const requests = [];
    page.on('request', (r) => {
      if (r.url().includes('/images/intro/') && r.url().endsWith('.webp')) requests.push(r.url());
    });
    await page.goto(root + '/');
    const frame = async (p, n) =>
      p.locator('canvas[data-frame="' + n + '"]').waitFor({ timeout: 25000 });
    const seek = async (p, f) =>
      p.evaluate(
        (x) =>
          window.scrollTo(
            0,
            (document.documentElement.scrollHeight - innerHeight) * x,
          ),
        f,
      );
    await frame(page, 0);
    await page.waitForTimeout(1000);
    assert.equal(await page.locator('canvas').getAttribute('data-frame'), '0');
    await seek(page, 0.6);
    await frame(page, 143);
    await seek(page, 0.2);
    await frame(page, 48);
    assert.ok(requests.every((url) => url.includes('/mobile/')));
    const count = requests.length;
    await page.reload();
    await page.locator('.languages').waitFor();
    assert.equal(requests.length, count);
    await page.locator('.skip').click();
    await page.locator('.snow-survey').waitFor();
    const second = await context.newPage();
    await second.setViewportSize({ width: 1440, height: 900 });
    await second.goto(root + '/');
    await frame(second, 0);
    await seek(second, 1);
    await frame(second, 239);
    await second.locator('.snow-survey').waitFor();
    assert.equal(await second.evaluate(() => scrollY), 0);
    await second.reload();
    await second.locator('.snow-survey').waitFor();
    const third = await context.newPage();
    await third.goto(root + '/');
    await frame(third, 0);
    await third.locator('.scroll-cue').click();
    await third.waitForFunction(()=>window.scrollY>0);
    await third.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
    await frame(third,239);
    await third.locator('.snow-survey').waitFor();
    await third.reload();
    await third.locator('.snow-survey').waitFor();
    console.log(
      'Scroll, reverse, reload, new tab, completed profile and scroll cue OK',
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
