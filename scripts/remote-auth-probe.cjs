const { createClient } = require('@supabase/supabase-js');
const { readFileSync } = require('node:fs');
const env = Object.fromEntries(readFileSync('.env','utf8').split(/\r?\n/).filter(l=>l.includes('=')&&!l.trim().startsWith('#')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(),l.slice(i+1).trim()]}));
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
(async () => {
  const users = await db.auth.admin.listUsers({ page: 1, perPage: 5 });
  console.log('listUsers', users.error ? users.error.status + ' ' + users.error.message : users.data.users.length + ' users');
  const edits = await db.from('tv_edits').select('key', { count: 'exact', head: true });
  console.log('tv_edits', edits.error ? edits.error.code + ' ' + edits.error.message : edits.count);
  const signup = await db.auth.admin.createUser({ email: 'probe-' + Date.now() + '@example.invalid', password: 'ProbePass123!', email_confirm: true });
  console.log('createUser', signup.error ? signup.error.status + ' ' + signup.error.message : 'ok ' + signup.data.user.id);
  if (signup.data?.user) {
    const del = await db.auth.admin.deleteUser(signup.data.user.id);
    console.log('deleteUser', del.error ? del.error.message : 'ok');
  }
})();
