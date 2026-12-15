const { chromium, expect } = require('@playwright/test');
const base = process.env.TV_URL || 'http://127.0.0.1:3260';
(async () => {
  const browser = await chromium.launch({ args: ['--disable-webgl'] });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(9000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    let unavailable = false;
    await page.route('https://tiles.openfreemap.org/**', (r) => r.abort());
    await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
    await page.route('**/api/route?*', (r) => {
      if (unavailable) return r.fulfill({ status: 503, body: '' });
      const coords = new URL(r.request().url()).searchParams
        .get('stops')
        .split(',')
        .map((_, i) => [106.69 + i * 0.001, 10.77 + i * 0.001]);
      const line = coords.flatMap(([x, y], i) =>
        i
          ? [
              [coords[i - 1][0], y],
              [x, y],
            ]
          : [[x, y]],
      );
      return r.fulfill({
        json: {
          code: 'Ok',
          routes: [
            {
              geometry: { type: 'LineString', coordinates: line },
              legs: coords.slice(1).map(() => ({ distance: 1250, duration: 920 })),
            },
          ],
        },
      });
    });
    await page.goto(base + '/vi/journey');
    await page.locator('.quick-trip button').first().click();
    const atlas = page.locator('.atlas');
    await atlas.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const paths = atlas.locator('[data-road] path');
    await paths.first().waitFor();
    const count = await page.locator('.stop').count();
    expect((await paths.first().getAttribute('d')).split('L').length).toBe(count * 2 - 1);
    await expect(atlas.locator('[data-poi]').first()).toBeVisible();
    await atlas.locator('[data-category=food]').click();
    const plus = atlas.locator('[data-add-stop]').first();
    const id = await plus.getAttribute('data-add-stop');
    await plus.click();
    await expect(page.locator('.stop')).toHaveCount(count + 1);
    await expect(atlas.locator('[data-place-card="' + id + '"]')).toBeVisible();
    await expect(atlas.locator('.road-summary')).toContainText((count * 1.25).toFixed(1) + ' km');
    await atlas.getByRole('button', { name: 'Đặt xe', exact: true }).click();
    await expect(atlas.locator('[data-ride] a')).toHaveAttribute(
      'href',
      /^https:\/\/grab\.onelink\.me\//,
    );
    await atlas.locator('[data-ride] button').first().click();
    await atlas.locator('[data-category=cafe]').click();
    await expect(atlas.locator('[data-add-stop="' + id + '"]')).toHaveCount(0);
    await atlas.locator('[data-suggestions] button:has(small)').first().click();
    unavailable = true;
    await atlas.getByRole('button', { name: 'Thêm vào lịch', exact: true }).click();
    await expect(page.locator('.stop')).toHaveCount(count + 2);
    await expect(atlas.locator('.road-summary')).toContainText('Thử lại');
    await expect(paths).toHaveCount(0);
    unavailable = false;
    await atlas.locator('.road-summary button').click();
    await paths.first().waitFor();
    await atlas.locator('[data-sources] summary').click();
    await expect(atlas.locator('[data-sources]')).toContainText('OpenFreeMap');
    await page.keyboard.press('Escape');
    await expect(atlas.locator('[data-sources][open]')).toHaveCount(0);
    expect(errors).toEqual([]);
    console.log(
      'Plan + category pins, direct and card additions, road geometry, failed route and retry, booking link and source toggle passed',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
