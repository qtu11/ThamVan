const { chromium, devices } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const origin = process.env.TV_URL || 'https://tham-van.vercel.app';
const output = path.resolve('public/mobile');

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    ...devices['iPhone 13'], viewport: { width: 400, height: 824 }, deviceScaleFactor: 2, locale: 'vi-VN', reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  const shots = [];
  const errors = [];
  page.on('pageerror', (e) => errors.push({ url: page.url(), message: e.message }));
  async function shot(slug, title, fullPage = true) {
    await page.evaluate(async () => {
      await document.fonts.ready;
      // Load images below the fold before the full-page capture.
      document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
      await Promise.race([
        Promise.all([...document.images].map((img) => img.decode().catch(() => {}))),
        new Promise((resolve) => setTimeout(resolve, 5000)),
      ]);
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.waitForTimeout(650);
    const file = `${String(shots.length + 1).padStart(2, '0')}-${slug}.png`;
    await page.screenshot({ path: path.join(output, file), fullPage, animations: 'disabled' });
    shots.push({ file, title, url: page.url(), fullPage });
    console.log(file);
  }
  async function go(route, ready) {
    await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
    await page.locator(ready).first().waitFor();
  }
  try {
    await go('/', '.film canvas[data-ready="true"]');
    await shot('intro', 'Mở đầu — khung hình 1', false);
    await page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.5));
    await page.locator('.film canvas[data-frame="120"]').waitFor();
    // Keep the current scroll position for this frame.
    const file = `${String(shots.length + 1).padStart(2, '0')}-intro-middle.png`;
    await page.screenshot({ path: path.join(output, file), fullPage: false });
    shots.push({ file, title: 'Mở đầu — khung hình 121', url: page.url(), fullPage: false });
    console.log(file);

    await go('/vi/welcome', '.welcome.step0');
    const names = ['Ngôn ngữ', 'Tên bạn', 'Chào hỏi', 'Quốc gia', 'Độ tuổi và xưng hô', 'Trang phục linh vật', 'Sẵn sàng khám phá'];
    for (let step = 0; step < 7; step++) {
      await page.locator('.welcome.step' + step).waitFor();
      if (step === 1) await page.locator('.setup input').fill('Mây');
      if (step === 3) await page.locator('.globe-picker canvas').waitFor();
      await shot('welcome-' + (step + 1), 'Giới thiệu — ' + names[step]);
      await page.locator('.advance').click();
    }
    await page.locator('.snow-survey').waitFor();
    await shot('journey-themes', 'Hành trình — chọn chủ đề');
    await page.locator('.theme-choice').first().click();
    await page.locator('.dialogue').waitFor();
    await shot('journey-question', 'Hành trình — câu hỏi sở thích');
    const answer = page.locator('.answers button').first();
    if (await answer.count()) {
      await answer.click();
      await shot('journey-answer', 'Hành trình — trả lời câu hỏi');
    }
    await go('/vi/journey', '.snow-survey');
    await page.locator('.quick-trip .primary').click();
    await page.locator('.planner').waitFor();
    if (!(await page.locator('.planner .stop').count())) {
      await shot('journey-empty', 'Hành trình — lịch trình trống');
      for (const query of ['Dinh Doc Lap', 'Nha tho Duc Ba', 'Cho Ben Thanh']) {
        await page.locator('.trip-search input').fill(query);
        await page.locator('.search-results .result').first().click();
      }
    }
    await page.locator('.planner .stop').first().waitFor();
    await shot('journey-plan', 'Hành trình — lịch trình đề xuất');
    const controls = page.locator('.trip-controls [aria-expanded]').first();
    if (await controls.count()) {
      await controls.click();
      await shot('journey-preferences', 'Hành trình — tùy chỉnh');
    }

    await go('/vi/explore', '.directory .place');
    await shot('explore', 'Khám phá — danh sách địa điểm');
    await page.locator('input[type="search"]').fill('Dinh Doc Lap');
    await page.locator('.place-btn').first().waitFor();
    await shot('explore-search', 'Khám phá — tìm kiếm địa điểm');
    await page.locator('.place-btn').first().click();
    await page.locator('dialog[open] h2').waitFor();
    await shot('place-detail', 'Địa điểm — Dinh Độc Lập');
    await page.locator('dialog[open] .close').click();
    await page.locator('[data-map-toggle]').click();
    await page.locator('[data-place-map]').waitFor();
    await page.waitForTimeout(11000);
    await shot('explore-map', 'Khám phá — bản đồ');

    for (const [route, ready, slug, title] of [
      ['/vi/lens', '.lens-page', 'lens', 'Ống kính — quét hình ảnh và QR'],
      ['/vi/quest', '.wrap h1', 'quest', 'Thử thách'],
      ['/vi/profile', '.passport', 'profile', 'Hồ sơ — hộ chiếu khám phá'],
      ['/vi/passes', '.tickets', 'passes', 'Các gói khám phá'],
      ['/vi/group', '.group-title', 'group', 'Nhóm — Điểm Giao Thoa'],
      ['/vi/auth/login', '.auth form', 'login', 'Đăng nhập'],
      ['/vi/auth/register', '.auth form', 'register', 'Đăng ký'],
      ['/vi/privacy', '.legal-document', 'privacy', 'Chính sách bảo mật'],
      ['/vi/terms', '.legal-document', 'terms', 'Điều khoản sử dụng'],
    ]) {
      await go(route, ready);
      await shot(slug, title);
    }
  } finally {
    fs.writeFileSync(path.join(output, 'screenshots.json'), JSON.stringify({
      capturedAt: new Date().toISOString(), source: origin, viewport: { width: 400, height: 824 },
      deviceScaleFactor: 2, shots, errors,
      notes: 'Ảnh giao diện local. Admin/dashboard yêu cầu đăng nhập nên không bao gồm. Bản đồ dùng trạng thái thực tế theo kết nối mạng.',
    }, null, 2));
    const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
    fs.writeFileSync(path.join(output, 'index.html'), `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ThamVăn — Giao diện mobile</title><style>body{margin:0;background:#f6f1e5;color:#183a31;font:16px system-ui}header{padding:32px}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:24px;padding:0 32px 32px}figure{margin:0;background:white;border-radius:12px;overflow:hidden}figcaption{padding:16px}img{width:100%;height:540px;object-fit:cover;object-position:top}a{color:inherit}</style><header><h1>ThamVăn · Mobile</h1><p>${shots.length} ảnh · iPhone 13 · 390 × 844 CSS px · PNG 2× · Chạm ảnh để xem đầy đủ.</p></header><main>${shots.map((s) => `<figure><a href="${escape(s.file)}"><img loading="lazy" src="${escape(s.file)}" alt="${escape(s.title)}"></a><figcaption><a href="${escape(s.file)}">${escape(s.title)}</a></figcaption></figure>`).join('')}</main></html>`);
    await browser.close();
    console.log(JSON.stringify({ output, count: shots.length, errors }));
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
