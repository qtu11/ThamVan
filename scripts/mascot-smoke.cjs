// Run against a local Thám Văn build with TV_URL=http://127.0.0.1:3000.
const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const url = process.env.TV_URL || 'http://127.0.0.1:3000';
const errors = [];
async function check(browser, width, height, lang) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 });
  page.setDefaultTimeout(9000);
  page.on('pageerror', (e) => errors.push(e.message));
  const button = page.locator('[data-flight]>button');
  const pose = button.locator('[data-renderer][data-pose]');
  const menu = page.locator('[data-flight] [role=group]');
  const studio = page.locator('[data-wardrobe]');
  const get = (vi, en, zh) => page.getByText({ vi, en, zh }[lang], { exact: true }).first();
  const profile = () => page.evaluate(() => JSON.parse(localStorage.getItem('tv:guest:2')));
  const fit = async () =>
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  const tap = async (target) => (width < 700 ? target.tap() : target.click());
  try {
    await page.goto(url + '/' + lang + '/welcome');
    await button.waitFor();
    await tap(button);
    assert.equal(await pose.getAttribute('data-pose'), 'jump');
    for (let i = 0; i < 5; i++) await page.locator('.step' + i + ' .advance').click();
    await studio.waitFor();
    await fit();
    await studio.locator('.swatches button').nth(2).click();
    await get('Hoa đào', 'Peach bloom', '桃花').click();
    await get('Tóc', 'Hair', '发型').click();
    await get('Tết đôi', 'Braids', '双辫').click();
    await get('Phụ kiện', 'Gear', '配饰').click();
    await get('Cầm tay', 'Hold', '手持').click();
    await get('Đèn lồng', 'Lantern', '灯笼').click();
    await page.locator('.step5 .advance').click();
    await button.waitFor();
    assert.equal((await profile()).outfit, 7);
    await page.goto(url + '/' + lang + '/explore');
    await page.locator('[data-flight][data-home=true]').waitFor();
    await page.waitForTimeout(400);
    const home = await button.boundingBox();
    await page.evaluate(() => window.scrollTo(0, 800));
    await page.locator('[data-flight] [data-renderer][data-pose=fly]').waitFor();
    await page.waitForTimeout(1200);
    const edge = await button.boundingBox();
    assert.ok(edge.height < home.height && edge.y > home.y, 'leaves the hero and scales down');
    if (width < 970)
      assert.ok(edge.y + edge.height < (await page.locator('.nav-wrap nav').boundingBox()).y);
    await page.mouse.move(edge.x + edge.width / 2, edge.y + edge.height / 2);
    await page.mouse.down();
    await page.mouse.move(34, height / 2, { steps: 7 });
    await page.mouse.up();
    await page.waitForTimeout(550);
    assert.ok((await button.boundingBox()).x < width * 0.25);
    assert.equal(await menu.count(), 0, 'drag must not open the menu');
    await tap(button);
    await menu.waitFor();
    await get('Bay một vòng', 'Fly a lap', '飞一圈').click();
    await page.waitForTimeout(800);
    const arc = await button.boundingBox();
    assert.ok(arc.x > width * 0.15 && arc.height < edge.height);
    await page.waitForTimeout(2350);
    await button.focus();
    await page.keyboard.press('Enter');
    await menu.waitFor();
    const settings = () => get('Tủ đồ và chuyển động', 'Looks and motion', '衣橱与动作');
    await settings().click();
    await studio.waitFor();
    await fit();
    await get('Bộ gốc', 'Original look', '初始装扮').click();
    await page.keyboard.press('Escape');
    await studio.waitFor({ state: 'hidden' });
    assert.equal((await profile()).prop, 2, 'Escape must discard changes');
    await page.locator('nav .to-profile').click();
    await page.locator('.passport').waitFor();
    await settings().click();
    await get('Da & má', 'Face', '肤色').click();
    await studio.locator('.swatches').first().locator('button').nth(8).click();
    await get('Bay', 'Motion', '动态').click();
    await get('Lớn', 'Large', '大').click();
    await studio
      .getByRole('button', { name: /Ẩn khi lướt|Hide while browsing|隐藏悬浮伙伴/ })
      .click();
    const save = () => get('Lưu thay đổi', 'Save changes', '保存更改').click();
    await save();
    await button.waitFor({ state: 'hidden' });
    await page.reload();
    await page.locator('.passport').waitFor();
    assert.equal(await button.count(), 0);
    const user = await profile();
    assert.deepEqual(
      [user.coat, user.hair, user.skin, user.hat, user.outfit, user.prop, user.size],
      [2, 9, 8, 1, 7, 2, 'large'],
    );
    await settings().click();
    await get('Bay', 'Motion', '动态').click();
    await studio.getByRole('button', { name: /Tung tăng|Lively|活泼/ }).click();
    await save();
    await button.waitFor();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('[data-flight][data-motion=still]').waitFor();
    assert.equal(await button.evaluate((el) => el.getAnimations({ subtree: true }).length), 0);
    await page.locator('nav .to-journey').click();
    await page.locator('.discovery').waitFor();
    await button.waitFor();
    await fit();
    console.log('OK', width, lang);
  } finally {
    await page.close();
  }
}
(async () => {
  const browser = await chromium.launch();
  try {
    const checks = await Promise.allSettled(
      [
        [1366, 850, 'vi'],
        [390, 844, 'en'],
        [320, 660, 'zh'],
      ].map((args) => check(browser, ...args)),
    );
    for (const result of checks) if (result.status === 'rejected') errors.push(result.reason.stack);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
