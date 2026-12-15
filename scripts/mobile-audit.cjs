const { chromium, devices } = require('playwright');

const sizes = [
  ['iphone13', { ...devices['iPhone 13'] }],
  ['small', { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
  ['landscape', { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
];

(async () => {
  const browser = await chromium.launch();
  for (const [name, options] of sizes) {
    const context = await browser.newContext({ ...options, locale: 'vi-VN' });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    await page.goto('http://localhost:3000/vi/journey', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    const report = await page.evaluate(() => {
      const stage = document.querySelector('.winter-stage')?.getBoundingClientRect();
      const perch = document.querySelector('[data-perch]')?.getBoundingClientRect();
      const traveller = document.querySelector('[data-flight] button')?.getBoundingClientRect();
      const header = document.querySelector('.nav-wrap')?.getBoundingClientRect();
      return {
        width: innerWidth,
        height: innerHeight,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        stage: stage && { x: stage.x, y: stage.y, w: stage.width, h: stage.height },
        perch: perch && { x: perch.x, y: perch.y, w: perch.width, h: perch.height },
        traveller: traveller && { x: traveller.x, y: traveller.y, w: traveller.width, h: traveller.height },
        header: header && { y: header.y, h: header.height },
      };
    });
    await page.screenshot({ path: `asset/audit-${name}-journey.png` });

    const mascot = page.locator('[data-flight] button').first();
    if (await mascot.count()) {
      await mascot.click({ force: true }).catch(() => {});
      await page.waitForTimeout(500);
      const menu = await page.locator('[data-flight] > div').first().evaluate((el) => {
        const b = el.getBoundingClientRect();
        const t = document.querySelector('[data-flight] > button').getBoundingClientRect();
        const overlap =
          Math.max(0, Math.min(b.right, t.right) - Math.max(b.left, t.left)) *
          Math.max(0, Math.min(b.bottom, t.bottom) - Math.max(b.top, t.top));
        return {
          x: b.x, y: b.y, w: b.width, h: b.height,
          bottom: b.bottom,
          inside: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight,
          coversMascot: overlap > 0,
          overlap: Math.round(overlap),
        };
      });
      await page.screenshot({ path: `asset/audit-${name}-menu.png` });
      report.menu = menu;
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    console.log(name, JSON.stringify({ ...report, errors: errors.slice(0, 3) }));
    await context.close();
  }
  await browser.close();
})();
