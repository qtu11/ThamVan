// Isolated PostgreSQL engine, no remote project or existing credentials.
const { PGlite } = require('../asset/build-tools/node_modules/@electric-sql/pglite');
const { readFileSync, readdirSync } = require('node:fs');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
async function check() {
  const db = new PGlite();
  try {
    await db.exec(`create schema auth;create role service_role bypassrls;create role anon;create role authenticated;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.actor',true),'')::uuid $$;
 grant usage on schema auth to authenticated;`);
    const users = Array.from({ length: 6 }, () => randomUUID());
    for (const id of users) await db.query('insert into auth.users(id) values($1)', [id]);
    for (const file of readdirSync('supabase/migrations')
      .filter((f) => f.endsWith('.sql'))
      .sort())
      await db.exec(readFileSync('supabase/migrations/' + file, 'utf8'));
    const actor = (index) => db.query("select set_config('test.actor',$1,false)", [users[index]]);
    const cmd = async (action, token = null, id = null) =>
      (await db.query('select public.tv_group($1,$2,$3) as info', [action, token, id])).rows[0]
        .info;
    await db.exec('set role anon');
    await assert.rejects(cmd('create'), /permission denied/);
    await db.exec('reset role; set role authenticated');
    await actor(0);
    const { code } = await cmd('create');
    await cmd('toggle', code, 'HCM-OPEN-66ae14d3576cf229');
    for (let i = 1; i < 5; i++) {
      await actor(i);
      const view = await cmd('join', code);
      assert.equal(view.votes.length, i + 1);
    }
    await actor(5);
    await assert.rejects(cmd('read', code), /not_member/);
    await assert.rejects(cmd('join', code), /full_room/);
    await actor(2);
    const group = await cmd('toggle', code, 'HCM-0049');
    assert.equal(group.votes.filter((x) => x.self).length, 1);
    assert.equal(group.votes[0].ids[0], 'HCM-OPEN-66ae14d3576cf229');
    await cmd('leave', code);
    await actor(5);
    assert.equal((await cmd('join', code)).votes.length, 5);
    const submit = (id) =>
      db.query(
        "insert into public.tv_submissions(author,place_id,kind,body,consent,digest) values($1,'HCM-0049',2,'Observation for testing',true,repeat('a',64))",
        [id],
      );
    await assert.rejects(submit(users[0]), /row-level security/);
    await submit(users[5]);
    await assert.rejects(submit(users[5]), /duplicate key/);
    await assert.rejects(
      db.query("update public.tv_submissions set status='approved'"),
      /permission denied/,
    );
    assert.equal((await db.query('select id from public.tv_submissions')).rows.length, 1);
    await actor(0);
    assert.equal((await db.query('select id from public.tv_submissions')).rows.length, 0);
    await assert.rejects(db.query('select * from public.tv_edits'), /permission denied/);
    await db.exec('reset role;set role service_role');
    await db.query("insert into public.tv_edits(key,value) values('copy:vi.quiz','{}')");
    await db.query(
      "insert into public.tv_profiles(id,email,lang,name,country,answers,profile) values($1,'traveler@example.invalid','vi','Mây','VN','{\"taste-01\":[\"taste-01-b\"]}','{\"lang\":\"vi\"}')",
      [users[0]],
    );
    await assert.rejects(
      db.query(
        "insert into public.tv_profiles(id,profile) values($1,'{}')",
        [users[0]],
      ),
      /duplicate key/,
    );
    await db.exec('reset role;set role authenticated');
    await actor(0);
    assert.equal((await db.query('select id from public.tv_profiles')).rows.length, 1);
    await actor(1);
    assert.equal((await db.query('select id from public.tv_profiles')).rows.length, 0);
    await assert.rejects(
      db.query("insert into public.tv_profiles(id,profile) values($1,'{}')", [users[1]]),
      /permission denied/,
    );
    console.log(
      'Local PostgreSQL OK: group creation, member isolation, vote, capacity, leave, private submissions, duplicate prevention, moderation access, private survey profiles.',
    );
  } finally {
    await db.close();
  }
}
check().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
