import { cookies } from 'next/headers';
import { database } from '@/lib/supabase';
import {
  authDestination,
  authLocale,
  authReturnCookie,
} from '@/lib/auth-return';

function redirect(location: string) {
  return new Response(null, {
    status: 303,
    headers: { location, 'Cache-Control': 'private, no-store' },
  });
}

export async function GET(req: Request) {
  const jar = await cookies();
  const pending = jar.get(authReturnCookie)?.value;
  const lang = authLocale(
    pending?.split('/')[1] ?? jar.get('tv-locale')?.value,
  );
  const next = authDestination(lang, pending);
  const params = new URL(req.url).searchParams;
  const code = params.get('code');
  const cancelled = params.get('error') === 'access_denied';
  if (pending) jar.delete(authReturnCookie);
  if (code && !params.has('error')) {
    const db = await database();
    if (db) {
      const { data, error } = await db.auth.exchangeCodeForSession(code);
      if (!error && data.session) return redirect(next);
    }
  }
  const query = new URLSearchParams({
    next,
    error: cancelled ? 'cancelled' : 'callback',
  });
  return redirect(`/${lang}/auth/login?${query}`);
}
