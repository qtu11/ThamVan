import { isAdmin, service } from '@/lib/staff';
import { database, failure, safeRequest, signedIn } from '@/lib/supabase';
import { profileSchema } from '@/lib/journey';
import { ensureProfile, storeProfile } from '@/lib/profiles';
import { readActivityState, type PassOrder } from '@/lib/activity';
import { authDestination, authLocale, authReturnCookie } from '@/lib/auth-return';
import {
  createGoogleAuthTransaction,
  googleCallbackPath,
  googleConfigured,
  googleOAuthCookie,
} from '@/lib/google-oauth';
import { cookies } from 'next/headers';
import { z } from '@/lib/validation';

async function rememberReturn(lang: unknown, next: unknown, maxAge: number) {
  const jar = await cookies();
  jar.set(authReturnCookie, authDestination(authLocale(lang), next), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  });
}
export async function GET(req: Request) {
  if (!req.headers.get('cookie')?.includes('sb-')) return Response.json({ email: null });
  const session = await signedIn();
  if (!session) return Response.json({ email: null });
  const { user } = session;
  const profile = profileSchema.safeParse(user.user_metadata.thamvan);
  let stored = false;
  let hydrated = profile.success ? profile.data : null;
  let orders: PassOrder[] = [];
  const admin = service();
  if (profile.success && admin) {
    stored = await ensureProfile(admin, user, profile.data);
  }
  const activity = await readActivityState(admin ?? session.db, user.id);
  orders = activity.orders;
  if (hydrated) {
    hydrated = {
      ...hydrated,
      ...(activity.checkins?.length ? { done: activity.checkins } : {}),
      ...(activity.saved?.length ? { saved: activity.saved } : {}),
      ...(activity.quests?.length ? { quiz: activity.quests } : {}),
    };
  }
  return Response.json({
    id: user.id,
    email: user.email,
    admin: isAdmin(user),
    stored,
    orders,
    profile: hydrated,
  });
}
export async function POST(req: Request) {
  if (!safeRequest(req)) return failure(403);
  const db = await database();
  if (!db) return failure(503, 'config');
  const x = await req.json().catch(() => null);
  if (!x) return failure(400);
  if (x.action === 'logout') {
    const { error } = await db.auth.signOut({ scope: 'local' });
    return error ? failure(502) : Response.json({ ok: true });
  }
  if (x.action === 'save') {
    const parsed = profileSchema.safeParse(x.profile);
    if (!parsed.success) return failure(400);
    const session = await signedIn();
    if (!session) return failure(401);
    const { error } = await db.auth.updateUser({ data: { thamvan: parsed.data } });
    if (error) return failure(401);
    const admin = service();
    const stored = admin ? await storeProfile(admin, session.user, parsed.data) : false;
    return Response.json({ ok: true, stored });
  }
  const origin = req.headers.get('origin')!;
  const callback = new URL('/api/auth/callback', origin).href;
  if (x.action === 'google') {
    if (!googleConfigured()) return failure(503, 'googleDisabled');
    if (!service()) return failure(503, 'config');
    const googleCallback = new URL(googleCallbackPath, origin).href;
    const tx = createGoogleAuthTransaction(googleCallback);
    if (!tx) return failure(503, 'googleDisabled');
    const jar = await cookies();
    jar.set(googleOAuthCookie, tx.cookieValue, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: tx.maxAge,
    });
    await rememberReturn(x.lang, x.next, 15 * 60);
    return Response.json({ url: tx.url });
  }
  const auth = z
    .object({
      email: z.string().email().max(254),
      password: z.string().min(6).max(128),
      action: z.enum(['login', 'register']),
    })
    .safeParse(x);
  if (!auth.success) return failure(400);
  const { email, password, action } = auth.data;
  const { data, error } =
    action === 'login'
      ? await db.auth.signInWithPassword({ email, password })
      : await db.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: callback },
        });
  if (error) return failure(error.status === 429 ? 429 : 400);
  if (action === 'register' && !data.session) {
    await rememberReturn(x.lang, x.next, 24 * 60 * 60);
  }
  return Response.json({
    confirm: !data.session,
    ...(data.user && isAdmin(data.user) ? { admin: true } : {}),
  });
}
