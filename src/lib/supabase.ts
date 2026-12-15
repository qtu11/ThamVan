import 'server-only';
import { createClient } from '@/utils/supabase/server';
export async function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(undefined, true);
}
export async function signedIn() {
  const db = await database();
  if (!db) return null;
  const {
    data: { user },
  } = await db.auth.getUser();
  return user ? { db, user } : null;
}
export function safeRequest(req: Request, max = 64000) {
  const origin = req.headers.get('origin');
  return (
    !!origin &&
    URL.canParse(origin) &&
    /^https?:/.test(origin) &&
    new URL(origin).host === req.headers.get('host') &&
    req.headers.get('content-type')?.startsWith('application/json') &&
    Number(req.headers.get('content-length') || 0) <= max
  );
}
export function failure(status: number, reason = 'error') {
  return Response.json({ error: reason }, { status });
}
