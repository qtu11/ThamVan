const { readFileSync } = require('node:fs');
const env = Object.fromEntries(
  readFileSync('.env', 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);
const url = env.NEXT_PUBLIC_SUPABASE_URL;
async function probe(label, key) {
  if (!key) return console.log(label, 'missing');
  const headers = { apikey: key, Authorization: 'Bearer ' + key };
  for (const table of ['tv_edits', 'tv_submissions', 'tv_rooms', 'tv_votes']) {
    const res = await fetch(url + '/rest/v1/' + table + '?select=*&limit=1', { headers });
    console.log(label, table, res.status, res.status === 200 ? 'OK' : (await res.text()).slice(0, 120));
  }
  const users = await fetch(url + '/auth/v1/admin/users?per_page=1', { headers });
  const body = await users.text();
  console.log(label, 'admin users', users.status, users.status === 200 ? JSON.parse(body).users?.length + ' row' : body.slice(0, 100));
}
(async () => {
  console.log('project', env.SUPABASE_PROJECT_ID, new URL(url).host);
  await probe('SECRET', env.SUPABASE_SECRET_KEY);
  await probe('SERVICE', env.SUPABASE_SERVICE_ROLE_KEY);
})();
