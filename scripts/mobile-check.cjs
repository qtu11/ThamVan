const { chromium, devices } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices['iPhone 13'], locale: 'vi-VN' });
  const page = await context.newPage();
  const shots = [];
  async function shot(name) {
    const path = `asset/mobile-${name}.png`;
    await page.screenshot({ path, fullPage: false });
    shots.push(path);
  }

  await page.goto('http://localhost:3000/vi/journey', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await shot('discovery');

  // open the mascot menu (bottom right / floating companion)
  const traveller = page.locator('button[aria-label]').filter({ hasText: '' });
  const mascot = page.locator('[data-home] button').first();
  if (await mascot.count()) {
    await mascot.click({ force: true }).catch(() => {});
    await page.waitForTimeout(500);
    await shot('mascot-menu');
    await page.keyboard.press('Escape');
  }

  // answer one question to see the reply
  const opt = page.locator('.discovery-options button').first();
  if (await opt.count()) {
    await opt.click();
    await page.waitForTimeout(400);
    await shot('discovery-reply');
  }

  // chat surface
  await page.goto('http://localhost:3000/vi/journey', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const change = page.getByRole('button', { name: /thay đổi/i }).first();
  if (await change.count()) {
    await change.click();
    await page.waitForTimeout(600);
    await shot('chat');
  }

  console.log(JSON.stringify(shots));
  await browser.close();
})();
