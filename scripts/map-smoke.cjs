const { chromium } = require('@playwright/test');
const { fromGeojsonVt } = require('@maplibre/vt-pbf');
const tile = Buffer.from(
  fromGeojsonVt({
    transportation: {
      features: [
        {
          geometry: [
            [
              [0, 0],
              [4096, 4096],
            ],
          ],
          tags: { class: 'primary' },
          type: 2,
        },
      ],
    },
    transportation_name: {
      features: [
        {
          geometry: [
            [
              [0, 0],
              [4096, 4096],
            ],
          ],
          tags: { name: 'Sample' },
          type: 2,
        },
      ],
    },
  }),
);

const { expect } = require('@playwright/test');
const sharp = require('sharp');
const base = process.env.TV_URL || 'http://127.0.0.1:3260';
const button = (root, name) => root.getByRole('button', { name, exact: true });
async function center(p) {
  await p
    .locator('[data-place-map]')
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
}
async function findPalace(p) {
  await p.goto(base + '/vi/explore');
  await p.locator('input[type=search]').fill('Dinh Doc Lap');
  await p.locator('[data-map-toggle]').click();
  await center(p);
  await expect(p.locator('[data-marker="HCM-0041"]')).toBeVisible();
  const card = p.locator('[data-place-card="HCM-0041"]');
  await expect(card).toBeVisible();
  await expect.poll(() => card.locator('img').evaluate((e) => e.naturalWidth)).toBeGreaterThan(0);
  await expect(card.locator('a')).toHaveAttribute('href', /destination=10.777017%2C106.695403/);
  return card;
}
async function desktop(browser, errors) {
  const p = await browser.newPage({
    viewport: { width: 1366, height: 860 },
    geolocation: { latitude: 10.772571, longitude: 106.698017, accuracy: 12 },
    permissions: ['geolocation'],
    reducedMotion: 'reduce',
  });
  p.on('pageerror', (e) => errors.push(e.message));
  p.setDefaultTimeout(10000);
  let count = 0;
  // Use synthetic responses only inside Playwright. One failed tile must not hide good tiles.
  await p.route('https://tiles.openfreemap.org/**', (route) => {
    if (route.request().url().endsWith('planet/latest'))
      return route.fulfill({
        json: {
          tilejson: '3.0.0',
          name: 'Offline QA',
          minzoom: 0,
          maxzoom: 14,
          tiles: ['https://tiles.openfreemap.org/test/{z}/{x}/{y}.pbf'],
        },
      });
    count++;
    if (count === 2) return route.fulfill({ status: 503, body: '' });
    return route.fulfill({ contentType: 'application/x-protobuf', body: tile });
  });
  await p.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await p.goto(base + '/vi/journey');
  await button(p, 'Mở bản đồ').click();
  await center(p);
  const map = p.locator('[data-place-map]'),
    gps = map.locator('[data-gps]'),
    dot = map.locator('[data-device-location]');
  await expect(dot).toHaveCount(0);
  await expect.poll(() => count).toBeGreaterThanOrEqual(2);
  const firstTiles = Date.now();
  await gps.click();
  await expect(gps).toContainText('±12 m');
  await expect(dot).toBeVisible();
  await p.context().setGeolocation({ latitude: 10.779981, longitude: 106.700021, accuracy: 7 });
  await expect(gps).toContainText('±7 m');
  await expect
    .poll(() =>
      dot.evaluate((e) => {
        const m = e.closest('[data-place-map]').getBoundingClientRect(),
          d = e.getBoundingClientRect();
        return Math.abs(d.left + d.width / 2 - m.left - m.width / 2);
      }),
    )
    .toBeLessThan(2);
  await button(map, 'Tắt định vị').click();
  await expect(dot).toHaveCount(0);
  await p.waitForTimeout(Math.max(0, 11200 - (Date.now() - firstTiles)));
  await expect(map.locator('[data-basemap]')).toHaveAttribute('data-basemap', 'vector');
  console.log('GPS opt-in, follow, accuracy & stop; partial vector failure OK');
  const card = await findPalace(p);
  await button(card, 'Chi tiết Dinh Độc Lập').click();
  await expect(p.locator('dialog[open]')).toContainText('Dinh Độc Lập');
  await p.keyboard.press('Escape');
  await expect(p.locator('dialog[open]')).toHaveCount(0);
  await button(card, 'Thêm').click();
  await expect(p).toHaveURL(/\/vi\/journey/);
  await button(card, 'Đổi điểm').click();
  await p.locator('.trip-search input').fill('cho ben thanh');
  await p.locator('.result').filter({ hasText: 'Chợ Bến Thành' }).first().click();
  await expect(p.locator('[data-place-card="HCM-0049"]')).toBeVisible();
  await p.locator('.see-on-map').first().click();
  await expect(p.locator('[data-marker="HCM-0049"]')).toBeVisible();
  console.log('Search, photo, details, directions, add and replace OK');
  await p.close();
}
async function mobile(browser, errors) {
  const p = await browser.newPage({
    viewport: { width: 390, height: 850 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  p.setDefaultTimeout(10000);
  p.on('pageerror', (e) => errors.push(e.message));
  await p.addInitScript(() => {
    navigator.geolocation.watchPosition = (_, reject) => {
      setTimeout(() => reject({ code: 1 }), 5);
      return 1;
    };
  });
  const image = await sharp({
    create: { width: 256, height: 256, channels: 3, background: '#edede4' },
  })
    .png()
    .toBuffer();
  await p.route('**/api/tiles/**', (r) => r.abort());
  await p.route('https://tiles.openfreemap.org/**', (r) => r.abort());
  await p.route('https://tile.openstreetmap.org/**', (r) =>
    r.fulfill({ contentType: 'image/png', body: image }),
  );
  const card = await findPalace(p);
  const map = p.locator('[data-place-map]');
  await p.locator('[data-basemap="street"] img').first().waitFor({ timeout: 16000 });
  await expect
    .poll(() =>
      p
        .locator('[data-basemap="street"] img')
        .first()
        .evaluate((el) => el.naturalWidth),
    )
    .toBe(256);
  await button(map, 'Toàn màn hình').click();
  await expect(map).toHaveAttribute('data-expanded', 'true');
  await expect
    .poll(() => map.evaluate((el) => Math.abs(el.getBoundingClientRect().width - innerWidth)))
    .toBeLessThan(2);
  await button(map, 'Đóng thẻ').click();
  await map.locator('[data-marker="HCM-0041"]').click();
  await expect(card).toBeVisible();
  await p.keyboard.press('Escape');
  await expect(map).toHaveAttribute('data-expanded', 'false');
  await center(p);
  await map.locator('[data-gps]').click();
  await expect(map).toContainText('Hãy cho phép truy cập vị trí');
  await expect(p.locator('[data-device-location]')).toHaveCount(0);
  await p.locator('input[type=search]').fill('banh xeo 46a');
  await expect(map).toContainText('Chưa có tọa độ');
  await expect(map.locator('[data-marker]')).toHaveCount(0);
  await expect
    .poll(() => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true);
  console.log('Mobile fallback, fullscreen, pin, denied location & missing coordinates OK');
  await p.close();
}
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const errors = [];
  try {
    await Promise.all([desktop(browser, errors), mobile(browser, errors)]);
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
