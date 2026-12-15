// Apply one SQL migration to the linked Supabase project over the direct
// Postgres connection. Usage: node scripts/apply-migration.cjs <file.sql>
const { readFileSync } = require('node:fs');
const { Client } = require('pg');

const env = Object.fromEntries(
  readFileSync('.env', 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.includes('=') && !line.trim().startsWith('#'))
    .map((line) => {
      const i = line.indexOf('=');
      const key = line.slice(0, i).trim();
      const raw = line.slice(i + 1).trim();
      const value =
        /^(['"]).*\1$/.test(raw) ? raw.slice(1, -1) : raw;
      return [key, value];
    }),
);

(async () => {
  const file = process.argv[2];
  if (!file) throw Error('Missing migration file');
  const ref = new URL(env.NEXT_PUBLIC_SUPABASE_URL).host.split('.')[0];
  const client = new Client({
    host: 'db.' + ref + '.supabase.co',
    port: 5432,
    user: 'postgres',
    password: env.SUPABASE_DB_PASSWORD,
    database: 'postgres',
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 15000,
  });
  await client.connect();
  try {
    await client.query(readFileSync(file, 'utf8'));
    const tables = await client.query(
      "select table_name from information_schema.tables where table_schema='public' and table_name like 'tv_%' order by 1",
    );
    console.log('Applied', file);
    console.log('Tables:', tables.rows.map((r) => r.table_name).join(', '));
  } finally {
    await client.end();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
