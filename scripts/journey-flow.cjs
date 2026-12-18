// Run against the local Next dev server: node scripts/journey-flow.cjs
const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const base = process.env.TV_URL || 'http://localhost:3000';

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(30000);
    const directory = await (await page.request.get(base + '/api/places')).json();
    const mapped = directory.filter((p) => p.point).length;
    const suggested = ['HCM-0055', 'HCM-1481', 'HCM-OPEN-26452071db070d1b', 'HCM-OPEN-2608fa247bbb36ff'];
    assert.ok(suggested.every((id) => directory.some((p) => p.id === id && p.point && ['food', 'cafe'].includes(p.topic))));
    let calls = 0;
    let fail = true;
    let delay = false;
    let profile;
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    // Mock credentials and the AI provider; never send a real AI request or save to an account.
    await page.route('**/api/account', async (route) => {
      if (route.request().method() === 'POST') {
        profile = route.request().postDataJSON().profile;
        return route.fulfill({ json: { stored: true } });
      }
      return route.fulfill({ json: { id: 'test-account', email: 'journey@example.test', profile } });
    });
    await page.route('**/api/companion', async (route) => {
      calls++;
      const request = route.request().postDataJSON();
      assert.equal(request.profile.theme, 'taste');
      assert.ok(request.profile.topics.includes('food'));
      if (fail) return route.fulfill({ status: 502, json: {} });
      if (delay) await new Promise((resolve) => setTimeout(resolve, 1200));
      return route.fulfill({
        json: { ids: suggested, route: suggested },
      }).catch(() => {}); // a canceled generation may close the request
    });
    await page.route('**/api/route?**', async (route) => {
      const stops = new URL(route.request().url()).searchParams.get('stops').split(',');
      const coords = stops.map((id) => directory.find((p) => p.id === id)?.point);
      if (coords.some((p) => !p)) return route.fulfill({ status: 400, json: {} });
      return route.fulfill({ json: {
        code: 'Ok',
        routes: [{
          geometry: { type: 'LineString', coordinates: coords.map((p) => [p.lng, p.lat]) },
          legs: coords.slice(1).map(() => ({ distance: 800, duration: 480 })),
        }],
      } });
    });
    // Deliberately delay the activity write, simulating an API that reads its profile
    // before saving a check-in. The new route must still survive the full-profile sync.
    await page.route('**/api/activity', async (route) => {
      const payload = route.request().postDataJSON();
      const previous = structuredClone(profile);
      await new Promise((resolve) => setTimeout(resolve, 500));
      if (payload.action === 'checkin' && previous) {
        profile = {
          ...previous,
          done: payload.visited
            ? [...new Set([...previous.done, payload.place_id])]
            : previous.done.filter((id) => id !== payload.place_id),
        };
      }
      return route.fulfill({ json: { ok: true, stored: true, done: profile?.done ?? [] } });
    });
    await page.goto(base + '/en/journey');
    await page.locator('.quick-trip .primary').click();
    const map = page.locator('[data-place-map]');
    async function allPlaces() {
      await map.waitFor();
      await page.waitForFunction(
        ({ count, pins }) => {
          const el = document.querySelector('[data-place-map]');
          return el?.dataset.route === 'false' &&
            Number(el.dataset.placeCount) === count && Number(el.dataset.pinCount) === pins;
        },
        { count: directory.length, pins: mapped },
      );
    }
    await allPlaces();
    assert.equal(await page.locator('.editorial-stop-card').count(), 0);
    assert.equal(calls, 0);
    // All GPS records should be represented, either individually or inside a cluster.
    await page.waitForFunction((count) => {
      const markers = Array.from(document.querySelectorAll('[data-marker-size]'));
      return markers.reduce((sum, el) => sum + Number(el.dataset.markerSize), 0) === count;
    }, mapped);
    // A manual stop must not hide the rest of the catalog.
    await page.getByRole('searchbox', { name: 'Find places' }).fill('Dinh Độc Lập');
    await page.locator('.search-results .result').first().click();
    await allPlaces();
    assert.equal(await page.locator('.editorial-stop-card').count(), 1);
    assert.equal(calls, 0);
    // Choosing another theme and completing its questionnaire must not call AI.
    await page.getByRole('button', { name: 'Edit trip' }).click();
    await page.getByRole('button', { name: 'Themes', exact: true }).click();
    await page.locator('.album-index button').nth(1).click();
    await page.getByRole('button', { name: 'Personalize · 10 questions' }).click();
    for (let i = 0; i < 10; i++) {
      const dialogue = page.locator('.dialogue');
      await dialogue.waitFor();
      if (await dialogue.locator('.answers button').count()) {
        await dialogue.locator('.answers button').first().click();
      } else {
        await dialogue.locator('textarea').fill('Local history and sightseeing');
      }
      await dialogue.locator('.advance').click();
    }
    await allPlaces();
    assert.equal(await page.locator('.editorial-stop-card').count(), 0);
    assert.equal(calls, 0);
    const ai = page.getByRole('button', { name: 'AI picks', exact: true });
    assert.ok(await ai.isVisible(), 'AI button must be visible on mobile without opening settings');
    await ai.click();
    await page.getByText('AI is unavailable.', { exact: false }).waitFor();
    await allPlaces();
    assert.equal(await page.locator('.editorial-stop-card').count(), 0);
    assert.equal(calls, 1);
    fail = false;
    await ai.click();
    await page.waitForFunction(() => document.querySelector('[data-place-map]')?.dataset.route === 'true');
    assert.equal(Number(await map.getAttribute('data-place-count')), directory.length);
    assert.equal(Number(await map.getAttribute('data-pin-count')), mapped);
    await page.locator('[data-marker][data-stop=true]').first().waitFor();
    await page.locator('[data-marker][data-context=true]').first().waitFor();
    // Dense clusters must remain clickable even when a trip pin is the anchor.
    const mixed = map.locator('[data-marker][data-stop=true]:not([data-nearby-count="0"])').first();
    await mixed.waitFor();
    await mixed.click();
    await map.getByRole('button', { name: 'Close', exact: true }).first().waitFor();
    await map.getByRole('button', { name: 'Close', exact: true }).first().click();
    await page.locator('[data-road]').waitFor();
    assert.ok(await page.locator('.editorial-stop-card').count());
    assert.equal(calls, 2);
    await page.getByRole('button', { name: 'Check in', exact: true }).first().click();
    await page.waitForTimeout(1300);
    assert.equal(profile.route.length, 4, 'check-in must not overwrite the just-generated route');
    assert.ok(profile.done.includes(suggested[0]), 'check-in must be saved alongside the route');
    // Reload must restore the explicit suggestion without generating another one.
    await page.waitForTimeout(700);
    assert.equal(profile.mapView, 'suggested');
    assert.equal(profile.routeSource, 'ai');
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-place-map]')?.dataset.route === 'true');
    assert.equal(calls, 2);
    await page.getByRole('button', { name: /All places/ }).click();
    await allPlaces();
    assert.ok(await page.locator('.editorial-stop-card').count());
    assert.equal(calls, 2);
    await page.getByRole('button', { name: 'Fit itinerary', exact: true }).first().click();
    await page.waitForFunction(() => document.querySelector('[data-place-map]')?.dataset.route === 'true');
    assert.equal(calls, 2);
    await page.getByRole('button', { name: /All places/ }).click();
    await allPlaces();
    await page.waitForTimeout(700);
    assert.equal(profile.mapView, 'all');
    await page.reload();
    await allPlaces();
    assert.equal(calls, 2);
    delay = true;
    await ai.click();
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await page.waitForTimeout(1500);
    await allPlaces();
    assert.deepEqual(profile.route, suggested, 'canceled AI response must not overwrite the route');
    assert.deepEqual(errors, []);
    const guest = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await guest.route('**/api/account', (route) => route.fulfill({ json: { email: null } }));
    await guest.goto(base + '/vi/journey');
    await guest.locator('.quick-trip .primary').click();
    await guest.waitForFunction(() => document.querySelector('[data-place-map]')?.dataset.route === 'false');
    assert.equal(await guest.locator('.editorial-stop-card').count(), 0);
    const guestMap = guest.locator('[data-place-map]');
    assert.equal(Number(await guestMap.getAttribute('data-place-count')), directory.length);
    await guest.getByRole('button', { name: 'Gợi ý AI', exact: true }).click();
    await guest.waitForURL('**/vi/auth/login?**');
    console.log('Journey flow OK:', directory.length, 'catalog entries;', mapped, 'GPS pins');
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
