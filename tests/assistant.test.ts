import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import sharp from 'sharp';
import { POST as lens } from '@/app/api/lens/route';
import { POST as suggest } from '@/app/api/companion/route';
import { GET, POST as account } from '@/app/api/account/route';
import { centre, defaults, themeTopics, timetable, type ItineraryTheme } from '@/lib/journey';
import { catalog } from '@/lib/catalog';
const mocks = vi.hoisted(() => ({ update: vi.fn(), session: vi.fn(), provider: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabase', async (orig) => ({
  ...(await orig<typeof import('@/lib/supabase')>()),
  signedIn: mocks.session,
  database: async () => ({ auth: { updateUser: mocks.update } }),
}));
const request = (body: unknown) =>
  new Request('http://localhost/api/test', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'http://localhost', host: 'localhost' },
    body: JSON.stringify(body),
  });
const dragon = {
  id: 'HCM-0041',
  confidence: 0.97,
  object: 'Tượng rồng',
  description: 'Họa tiết vảy',
  evidence: 'Dinh Độc Lập',
};
function stream(value: unknown) {
  const content = JSON.stringify(value);
  return new Response(
    [content.slice(0, 15), content.slice(15)]
      .map((x) => 'data: ' + JSON.stringify({ choices: [{ delta: { content: x } }] }) + '\n\n')
      .join('') + 'data: [DONE]\n',
  );
}
async function sample() {
  return (
    'data:image/jpeg;base64,' +
    (
      await sharp({ create: { width: 20, height: 24, channels: 3, background: 'teal' } })
        .jpeg()
        .toBuffer()
    ).toString('base64')
  );
}
let user: {
  id: string;
  email_confirmed_at: string;
  email: string;
  user_metadata: Record<string, unknown>;
};
beforeEach(() => {
  user = {
    id: crypto.randomUUID(),
    email_confirmed_at: '2026-01-01',
    email: 'test@example.org',
    user_metadata: {},
  };
  vi.stubEnv('DEEPSEEK_API_KEY', 'test');
  vi.stubEnv('THEHIVE_API_KEY', 'test');
  mocks.session.mockResolvedValue({ user });
  vi.stubGlobal('fetch', mocks.provider);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});
describe('Lens and planner API with simulated provider', () => {
  it('requires confirmed sessions and real JPEG data', async () => {
    mocks.session.mockResolvedValueOnce(null);
    expect((await lens(request({}))).status).toBe(401);
    expect((await lens(request({ image: 'data:image/jpeg;base64,eA==' }))).status).toBe(400);
    expect(mocks.provider).not.toHaveBeenCalled();
  });
  it('accepts a streamed response, resolves a catalog story and rate limits Live', async () => {
    mocks.provider.mockResolvedValueOnce(stream(dragon));
    const body = { image: await sample(), live: crypto.randomUUID(), question: 'Tại đâu?' };
    const res = await lens(request(body));
    const data = await res.json();
    expect(data.id).toBe('HCM-0041');
    expect(data.history.length).toBeGreaterThan(20);
    expect(data.address).toBeTruthy();
    const [url, options] = mocks.provider.mock.calls[0];
    expect(url).toContain('api.deepseek.com');
    expect(JSON.parse(options.body).messages[1].content[0].image_url.url).toMatch(
      /^data:image\/jpeg/,
    );
    expect((await lens(request(body))).status).toBe(429);
    expect((await lens(request({ ...body, question: '' }))).status).toBe(429);
    const previous = [{ question: body.question, answer: data.description }];
    mocks.provider.mockResolvedValueOnce(stream(dragon));
    expect((await lens(request({ ...body, question: 'Từ năm nào?', previous }))).status).toBe(200);
    const sent = JSON.parse(mocks.provider.mock.calls[1][1].body).messages[1].content;
    expect(JSON.parse(sent[1].text).previous).toEqual(previous);
    expect((await lens(request({ ...body, previous: Array(4).fill(previous[0]) }))).status).toBe(
      400,
    );
  });
  it('does not map generic objects or unknown IDs to a site', async () => {
    vi.stubEnv('DEEPSEEK_API_KEY', '');
    for (const patch of [{ confidence: 0.5 }, { evidence: '' }, { id: 'HCM-FAKE' }]) {
      mocks.provider.mockResolvedValueOnce(stream({ ...dragon, ...patch }));
      const res = await lens(request({ image: await sample(), nearby: ['HCM-0041'] }));
      expect(await res.json()).toMatchObject({
        object: 'Tượng rồng',
        id: null,
        history: '',
        address: '',
      });
    }
    expect(mocks.provider.mock.calls[0][0]).toContain('thehive.ai');
  });
  it('deduplicates valid stops, omits free text and names, rejects unknown IDs', async () => {
    mocks.provider.mockResolvedValueOnce(stream({ ids: ['HCM-0041', 'HCM-FAKE', 'HCM-0041'] }));
    const res = await suggest(
      request({
        profile: { ...defaults('vi'), name: 'SecretName', answers: { a10: ['privateNote'] } },
      }),
    );
    const result = await res.json();
    expect(result.ids).toEqual(['HCM-0041']);
    expect(result.route).toContain('HCM-0041');
    expect(mocks.provider.mock.calls[0][1].body).not.toMatch(/SecretName|privateNote/);
  });
  it('uses the selected theme and recognized preferences, and returns a mapped feasible route', async () => {
    mocks.provider.mockResolvedValueOnce(stream({ ids: ['HCM-0041', 'HCM-0051', 'HCM-0061'] }));
    const res = await suggest(request({
      profile: {
        ...defaults('vi'), theme: 'footprints', topics: ['culture', 'architecture'],
        startMinute: 480, hours: 3, answers: { f02: ['f02-a'] },
      },
      origin: { lat: 10.773, lng: 106.698 },
    }));
    expect(res.status).toBe(200);
    const result = await res.json();
    expect(result.ids).not.toContain('HCM-0061');
    expect(result.route.length).toBeGreaterThan(0);
    expect(result.route.every((id: string) => catalog.some((p) =>
      p.id === id && p.point && ['culture', 'architecture'].includes(p.topic)))).toBe(true);
    const content = JSON.parse(JSON.parse(mocks.provider.mock.calls[0][1].body).messages[1].content);
    expect(content.primaryTopics).toEqual(['culture', 'architecture']);
    expect(content.preferences.length).toBeGreaterThan(0);
  });
  it('plans each supported discovery theme from eligible real catalog coordinates', async () => {
    for (const theme of ['footprints', 'taste', 'architecture', 'soul', 'thousand'] as ItineraryTheme[]) {
      const profile = { ...defaults('en'), theme, topics: [...themeTopics[theme]], hours: 3, startMinute: 540 };
      mocks.provider.mockImplementationOnce(async (_url, options) => {
        const content = JSON.parse(JSON.parse(options.body).messages[1].content);
        expect(content.primaryTopics).toEqual(themeTopics[theme]);
        return stream({ ids: content.preferred });
      });
      const response = await suggest(request({ profile, origin: centre }));
      expect(response.status, theme).toBe(200);
      const { route } = await response.json();
      const rows = route.map((id: string) => catalog.find((p) => p.id === id)!);
      expect(rows.length, theme).toBeGreaterThan(0);
      expect(themeTopics[theme]).toContain(rows[0].topic);
      expect(rows.every((p: typeof catalog[number]) => !!p.point)).toBe(true);
      const schedule = timetable(rows, profile, centre);
      expect(schedule.every((stop) => !stop.conflict)).toBe(true);
      expect(schedule.at(-1)!.finish).toBeLessThanOrEqual(profile.startMinute + profile.hours * 60);
    }
  });
  it('reports upstream errors without fake results', async () => {
    mocks.provider.mockResolvedValueOnce(new Response('', { status: 503 }));
    expect((await lens(request({ image: await sample() }))).status).toBe(502);
  });
});
describe('Account API with Supabase Auth fixture', () => {
  it('round-trips theme, times and wardrobe and blocks invalid saves', async () => {
    const profile = {
      ...defaults('vi'),
      theme: 'history',
      mapView: 'suggested',
      routeSource: 'ai',
      startMinute: 555,
      slots: { 'HCM-0041': [660, 720] },
      route: ['HCM-0041'],
      accessory: 7,
    };
    mocks.update.mockImplementation(async ({ data }) => {
      user.user_metadata = data;
      return { error: null };
    });
    expect((await account(request({ action: 'save', profile }))).status).toBe(200);
    const read = await GET(
      new Request('http://localhost/api/account', { headers: { cookie: 'sb-fixture=1' } }),
    );
    expect((await read.json()).profile).toEqual(profile);
    expect(
      (await account(request({ action: 'save', profile: { ...profile, startMinute: -60 } })))
        .status,
    ).toBe(400);
    expect(mocks.update).toHaveBeenCalledTimes(1);
  });
  it('rejects duplicate route stops before updating account metadata', async () => {
    const res = await account(request({ action: 'save', profile: {
      ...defaults('vi'), route: ['HCM-0041', 'HCM-0041'],
    } }));
    expect(res.status).toBe(400);
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it('surfaces a rejected Supabase write', async () => {
    mocks.update.mockResolvedValueOnce({ error: { status: 401 } });
    expect((await account(request({ action: 'save', profile: defaults('vi') }))).status).toBe(401);
  });
});
