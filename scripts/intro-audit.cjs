const { chromium, devices } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices['iPhone 13'], locale: 'vi-VN' });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 90,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  let bytes = 0;
  page.on('response', async (r) => {
    if (r.url().includes('/images/intro/')) {
      const len = Number(r.headers()['content-length'] || 0);
      bytes += len;
    }
  });
  await page.goto('http://localhost:3000/vi', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.film canvas');
  await page.waitForTimeout(2500);
  await page.evaluate(() => {
    window.__samples = [];
    let last = performance.now();
    window.__stop = false;
    const tick = (now) => {
      window.__samples.push(now - last);
      last = now;
      if (!window.__stop) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    window.__long = [];
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__long.push(Math.round(e.duration));
    }).observe({ entryTypes: ['longtask'] });
  });
  const started = Date.now();
  await page.evaluate(
    () =>
      new Promise((done) => {
        let y = 0;
        const step = () => {
          y += 9;
          window.scrollTo(0, y);
          if (y < document.documentElement.scrollHeight - innerHeight) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      }),
  );
  await page.waitForTimeout(400);
  const data = await page.evaluate(() => {
    window.__stop = true;
    const s = window.__samples.slice(2).sort((a, b) => a - b);
    const p = (q) => Math.round(s[Math.floor((s.length - 1) * q)]);
    return {
      frames: s.length,
      p50: p(0.5),
      p90: p(0.9),
      p99: p(0.99),
      worst: Math.round(s.at(-1) || 0),
      long: window.__long,
      frame: document.querySelector('canvas')?.dataset.frame ?? 'gone',
      height: document.documentElement.scrollHeight,
    };
  });
  console.log(JSON.stringify({ ...data, seconds: (Date.now() - started) / 1000, mb: +(bytes / 1048576).toFixed(2) }));
  await page.screenshot({ path: 'asset/audit-film-end.png' });
  await browser.close();
})();
