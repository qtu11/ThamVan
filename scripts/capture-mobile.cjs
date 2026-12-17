// Run against the current local build. Each language uses a temporary guest profile.
const { chromium, devices } = require('@playwright/test');
const fs = require('node:fs'),
  path = require('node:path');
const sharp = require('sharp');
const origin = process.env.TV_URL || 'http://localhost:3000';
const root = path.resolve('public/mobile');
const langs = { vi: 'Tiếng Việt', en: 'English', zh: '中文' };
const lang = process.argv[2] || 'en';
if (!Object.hasOwn(langs, lang)) throw Error('Use vi, en or zh');
const target = path.join(root, lang);
const viewport = { width: 390, height: 844 };
const topics = ['footprints', 'taste', 'architecture', 'soul', 'thousand'];
const only = process.argv.slice(3);
const issues = [];
const results = [];
const two = (n) => String(n).padStart(2, '0');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function capture(browser) {
  const c = await browser.newContext({
    ...devices['iPhone 13'],
    viewport,
    screen: viewport,
    deviceScaleFactor: 2,
    locale: { vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }[lang],
    reducedMotion: 'reduce',
    timezoneId: 'Asia/Ho_Chi_Minh',
  });
  const p = await c.newPage();
  p.setDefaultTimeout(18000);
  const loc = (s) => p.locator(s).first();
  const click = async (s) => loc(s).click();
  const ready = async (s) => loc(s).waitFor();
  const top = async () => p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  p.on('pageerror', (e) => issues.push([p.url(), e.message.slice(0, 200)]));
  const go = async (route, s) => {
    await p.goto(origin + '/' + lang + (route ? '/' + route : ''), {
      waitUntil: 'domcontentloaded',
      timeout: 55000,
    });
    await ready(s);
  };
  async function shot(file, title, full = false, delay = 260) {
    await p.evaluate(async (load) => {
      await document.fonts.ready;
      const images = Array.from(document.images).filter(
        (img) => img.clientHeight > 0 && (load || img.getBoundingClientRect().top < innerHeight),
      );
      if (load) for (const img of images) img.loading = 'eager';
      await Promise.race([
        Promise.all(images.map((img) => img.decode().catch(() => {}))),
        new Promise((done) => setTimeout(done, 2800)),
      ]);
    }, full);
    await wait(delay);
    const state = await p.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.scrollHeight,
      scrollY,
      document.querySelector('[data-renderer]')?.dataset.renderer,
      Array.from(
        document.querySelectorAll(
          'h1,h2,h3,.guide-heading,.lens-author,.directory-guide,.trip-controls,.welcome .hint',
        ),
      ).some((node) => node.innerText.includes('Mây')),
    ]);
    if (state[0] > viewport.width + 1 || state[4]) issues.push([file, state]);
    const png = path.join(target, file + '.png');
    await p.screenshot({ path: png, animations: 'disabled', caret: 'hide', timeout: 25000 });
    const row = {
      file: file + '.png',
      title,
      url: p.url().replace(origin, ''),
      renderer: state[3],
    };
    if (full && state[1] > viewport.height + 12) {
      const image = await p.screenshot({
        fullPage: true,
        animations: 'disabled',
        caret: 'hide',
        timeout: 30000,
      });
      const height = (await sharp(image).metadata()).height;
      if (height > 1700 && height < 16384) {
        row.full = file + '-full.webp';
        await sharp(image).webp({ quality: 92 }).toFile(path.join(target, row.full));
      }
    }
    results.push(row);
    if (results.length % 6 === 0) console.log(lang, results.length, file);
  }
  const task = async (name, fn) => {
    if (only.length && !only.includes(name)) return;
    try {
      await fn();
      console.log(lang, 'ok', name);
    } catch (err) {
      const message = err.message.slice(0, 360);
      console.error(lang, name, message);
      issues.push([name, message]);
    }
  };
  const reset = async () => {
    if (!p.url().startsWith(origin)) await go('journey', '.album');
    await p.evaluate(() => localStorage.removeItem('tv:guest:2'));
    await go('journey', '.album');
  };
  async function mapReady() {
    await ready('[data-place-map]');
    await p
      .locator('[data-loaded=true], [data-basemap=street] img')
      .first()
      .waitFor({ state: 'attached', timeout: 17000 });
    await wait(950);
  }
  await task('intro', async () => {
    await go('', '.film canvas[data-ready=true]');
    await shot('01-01-intro', 'Mở đầu');
    for (const [i, n] of [52, 120, 180, 233].entries()) {
      await p.evaluate(
        (n) =>
          scrollTo(
            0,
            Math.round(((document.documentElement.scrollHeight - innerHeight) * n) / 239),
          ),
        n,
      );
      await ready('.film canvas[data-frame="' + n + '"]');
      await shot('01-0' + (i + 2) + '-frame-' + (n + 1), 'Mở đầu · Khung ' + (n + 1));
    }
  });
  await task('welcome', async () => {
    await go('welcome', '.welcome.step0');
    const labels = [
      'Ngôn ngữ',
      'Tên linh vật',
      'Gặp linh vật',
      'Quốc gia',
      'Độ tuổi và cách xưng hô',
      'Diện mạo',
      'Hoàn tất',
    ];
    for (let i = 0; i < 7; i++) {
      await ready('.welcome.step' + i);
      if (i === 5) await ready('[data-wardrobe] [data-renderer="3d"]');
      if (i === 1) {
        const name = await loc('.setup input').inputValue();
        if (name !== (lang === 'vi' ? 'Thám Văn' : 'SaiGonPass'))
          throw Error('Unexpected name ' + name);
      }
      await top();
      await shot(
        '02-0' + (i + 1) + '-welcome',
        'Làm quen · ' + labels[i],
        true,
        i === 3 ? 1050 : 420,
      );
      if (i < 6) await click('.setup .advance');
    }
  });
  await task('wardrobe', async () => {
    await go('journey', '.closet-shortcut');
    await click('.closet-shortcut');
    await ready('dialog [data-renderer="3d"]');
    const tabs = p.locator('[data-look-tabs] button'),
      gear = p.locator('[data-gear-tabs] button');
    await shot('03-01-wardrobe', 'Tủ đồ · Áo');
    await p.locator('[data-wardrobe] .swatches button').nth(1).click();
    await p.locator('[data-kind=outfit] button').nth(7).click();
    await loc('[data-wardrobe] input[type=range]').fill('45');
    await shot('03-02-rotation', 'Tủ đồ · Xoay 3D');
    await loc('[data-wardrobe] input[type=range]').fill('0');
    await tabs.nth(1).click();
    await p.locator('[data-kind=hair] button').nth(4).click();
    await shot('03-03-hair', 'Tủ đồ · Tóc');
    await tabs.nth(2).click();
    await shot('03-04-face', 'Tủ đồ · Da và má');
    await tabs.nth(3).click();
    await click('[data-kind=hat] button');
    await shot('03-05-hat', 'Tủ đồ · Nón');
    await gear.nth(1).click();
    await p.locator('[data-kind=accessory] button').nth(1).click();
    await shot('03-06-wear', 'Tủ đồ · Phụ kiện');
    await gear.nth(2).click();
    await p.locator('[data-kind=prop] button').nth(2).click();
    await shot('03-07-hold', 'Tủ đồ · Đạo cụ');
    await tabs.nth(4).click();
    await shot('03-08-motion', 'Tủ đồ · Chuyển động');
    await p.keyboard.press('Escape');
  });
  await task('poses', async () => {
    await go('journey', '.closet-shortcut');
    await click('.closet-shortcut');
    await ready('dialog [data-renderer="3d"]');
    const seen = new Set();
    for (let i = 0; i < 26; i++) {
      const pose = await loc('dialog [data-renderer]').getAttribute('data-pose');
      if (seen.has(pose)) throw Error('Repeated pose ' + pose);
      seen.add(pose);
      await shot('04-' + two(i + 1) + '-' + pose, 'Dáng 3D · ' + pose, false, 95);
      await p.locator('[data-pose-controls] button').last().click();
    }
    await p.keyboard.press('Escape');
  });
  for (const [i, theme] of topics.entries())
    await task(theme, async () => {
      await reset();
      await p.locator('.album-index button').nth(i).click();
      await top();
      const prefix = two(5 + i) + '-' + theme + '-';
      const label = await loc('.plate-words h1').innerText();
      await shot(prefix + '01-cover', label, true);
      await click('.quick-trip .primary');
      await mapReady();
      await top();
      await shot(prefix + '02-map', label + ' · Bản đồ', true);
      const sw = p.locator('.journey-switch button');
      await sw.nth(1).click();
      await top();
      await shot(prefix + '03-timeline', label + ' · Lịch trình', true);
      await sw.nth(2).click();
      await top();
      await wait(850);
      await shot(prefix + '04-tips', label + ' · Ghi chú', true);
      if (i !== 0) return;
      await sw.nth(0).click();
      await ready('[data-place-map]');
      await click(
        '[data-place-map] button[aria-label="' +
          { vi: 'Toàn màn hình', en: 'Full screen', zh: '全屏' }[lang] +
          '"]',
      );
      await shot('10-01-fullmap', 'Toàn màn hình', false, 700);
      await p.keyboard.press('Escape');
      await sw.nth(1).click();
      await click('.time-edit summary');
      await top();
      await shot('10-02-time', 'Chỉnh giờ');
      await click('.time-edit summary');
      await sw.nth(0).click();
      await sw.nth(3).click();
      await top();
      await shot('10-03-controls', 'Chỉnh lịch trình');
      const tools = p.locator('.trip-controls [aria-expanded]');
      await tools.nth(0).click();
      await shot('10-04-preferences', 'Sở thích', true);
      await tools.nth(0).click();
      await tools.nth(1).click();
      await shot('10-05-chat', 'Trò chuyện về lịch trình', true);
      await tools.nth(1).click();
      await sw.nth(3).click();
      await click('.atlas-add-btn');
      await ready('.search-results');
      await shot('10-06-add', 'Thêm điểm');
      await click('.search-results .row button');
      await click('.editorial-stop-btns button.solid');
      await ready('.search-results');
      await shot('10-07-swap', 'Đổi điểm');
      await click('.search-results .row button');
      await top();
      await click('.editorial-stop-btns button[aria-pressed]');
      await wait(350);
      await shot('10-08-checkin', 'Ghi dấu điểm dừng');
    });
  await task('empty', async () => {
    await reset();
    await click('.album-top button');
    await mapReady();
    await shot('10-09-empty', 'Bản đồ tự chọn', true);
  });
  for (const [i, theme] of topics.entries())
    await task(theme + '-quiz', async () => {
      await reset();
      await p.locator('.album-index button').nth(i).click();
      await click('.theme-slide-more');
      for (let k = 1; k <= 10; k++) {
        await ready('.question-title');
        await top();
        const no = two(11 + i) + '-' + theme + '-' + two(k);
        const title = 'Chủ đề ' + (i + 1) + ' · Câu ' + k;
        await shot(no, title, k === 1, 130);
        if (k === 10) break;
        if (await p.locator('.answers button').count()) await click('.answers button');
        else await loc('.dialogue textarea').fill('Sài Gòn');
        if (k === 1) await shot(no + '-answer', title + ' · Đã chọn');
        await click('.survey-actions .advance');
      }
    });
  await task('explore', async () => {
    await go('explore', '.directory .place');
    await shot('16-01-explore', 'Khám phá', true, 700);
    await click('.search-bar button');
    await shot('16-02-filters', 'Bộ lọc');
    await click('.search-bar button');
    await p.locator('.chips.scroller button').nth(1).click();
    await ready('.tngo-card');
    await shot('16-03-bikes', 'Trạm xe đạp');
    await click('.chips.scroller button');
    await loc('.search-bar input').fill('Dinh Doc Lap');
    await ready('.place-btn');
    await shot('16-04-search', 'Tìm địa điểm');
    await click('.place-btn');
    await ready('.detail-head h2');
    await shot('16-04a-cover', 'Independence Palace · Overview', false, 550);
    for (const [i, title] of ['Câu chuyện', 'Điểm nổi bật', 'Kinh nghiệm'].entries()) {
      await p.locator('.detail-tabs button').nth(i).click();
      await shot('16-0' + (i + 5) + '-detail', 'Dinh Độc Lập · ' + title);
    }
    await click('.detail-close');
    await loc('.search-bar input').fill('');
    await top();
    await click('.directory-guide button');
    await ready('.guide-heading');
    await shot('16-08-guide', 'Trợ lý');
    await p.keyboard.press('Escape');
    await click('[data-map-toggle]');
    await mapReady();
    await shot('16-09-map', 'Bản đồ khám phá', true);
  });
  await task('lens', async () => {
    await go('lens', '.lens-page');
    await shot('17-01-lens', 'Ống kính AI', false, 750);
    await click('.manual-open');
    await ready('.lens-sheet[open]');
    await shot('17-02-qr', 'Nhập mã QR');
  });
  await task('quest', async () => {
    await go('quest', '.challenge');
    for (const [i, b] of (await p.locator('.chips.scroller button').all()).entries()) {
      await b.click();
      await top();
      await shot('18-' + two(i + 1) + '-quest', 'Thử thách · ' + (await b.innerText()), true);
    }
  });
  await task('passport', async () => {
    await reset();
    await click('.quick-trip .primary');
    await ready('.editorial-stop-card');
    await click('.editorial-stop-btns button[aria-pressed]');
    await p.locator('.nav-wrap nav button').last().click();
    await ready('.stamp-book');
    await wait(3600);
    await top();
    await shot('19-01-profile', 'Hộ chiếu', true);
    await loc('.stamp-book').scrollIntoViewIfNeeded();
    await shot('19-02-stamps', 'Dấu chân trên hành trình', false, 500);
    await top();
    await wait(320);
    await click('[data-flight]>button');
    await ready('[data-flight] [role=group]');
    await shot('19-03-menu', 'Menu linh vật');
  });
  for (const [route, s, slug, title] of [
    ['passes', '.tickets', '20-01-passes', 'Gói khám phá'],
    ['group', '.group-title', '20-02-group', 'Điểm Giao Thoa'],
    ['auth/login', '.auth form', '21-01-login', 'Đăng nhập'],
    ['auth/register', '.auth form', '21-02-register', 'Đăng ký'],
    ['privacy', '.legal-document', '22-01-privacy', 'Chính sách bảo mật'],
    ['terms', '.legal-document', '22-02-terms', 'Điều khoản sử dụng'],
  ])
    await task(route, async () => {
      await go(route, s);
      await shot(slug, title, true, 450);
    });
  await c.close();
}
(async () => {
  fs.mkdirSync(target, { recursive: true });
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    await capture(browser);
  } finally {
    await browser.close();
    const file = path.join(target, 'screenshots.json');
    const rows = new Map(
      (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).shots : []).map((r) => [
        r.file,
        r,
      ]),
    );
    results.forEach((r) => rows.set(r.file, r));
    fs.writeFileSync(
      file,
      JSON.stringify(
        {
          lang,
          viewport,
          deviceScaleFactor: 2,
          issues,
          shots: [...rows.values()].sort((a, b) => a.file.localeCompare(b.file)),
        },
        null,
        2,
      ),
    );
    console.log(
      lang,
      'captured',
      results.length,
      'total',
      rows.size,
      'issues',
      JSON.stringify(issues).slice(0, 1200),
    );
    if (issues.length) process.exitCode = 1;
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
