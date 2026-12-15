const { readFileSync } = require('node:fs');
const net = require('node:net');
const env = Object.fromEntries(readFileSync('.env','utf8').split(/\r?\n/).filter(l=>l.includes('=')&&!l.trim().startsWith('#')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(),l.slice(i+1).trim()]}));
(async () => {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const res = await fetch(url + '/auth/v1/admin/users?page=1&per_page=200', { headers: { apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, Authorization: 'Bearer ' + env.SUPABASE_SECRET_KEY } });
  const body = await res.json();
  console.log('users status', res.status, 'count', body.users?.length, 'total', body.total ?? body.aud);
  const admin = (body.users||[]).find(u => (u.email||'').toLowerCase() === (env.ADMIN_EMAIL||'').toLowerCase());
  console.log('admin present', !!admin, 'confirmed', !!admin?.email_confirmed_at, 'tv_admin', admin?.app_metadata?.tv_admin, 'hasProfile', !!admin?.user_metadata?.thamvan);
  const host = 'db.' + new URL(url).host.split('.')[0] + '.supabase.co';
  for (const port of [5432, 6543]) {
    await new Promise(done => {
      const s = net.createConnection({ host, port, timeout: 6000 });
      s.on('connect', () => { console.log(port, 'open'); s.destroy(); done(); });
      s.on('timeout', () => { console.log(port, 'timeout'); s.destroy(); done(); });
      s.on('error', e => { console.log(port, e.code); done(); });
    });
  }
})();
