import 'server-only';
import { isAdmin, service } from '@/lib/staff';
import { cookies } from 'next/headers';
import { database } from '@/lib/supabase';
import { authDestination, authLocale, authReturnCookie } from '@/lib/auth-return';
import {
  exchangeGoogleCode,
  googleOAuthCookie,
  parseGoogleAuthTransaction,
} from '@/lib/google-oauth';
import type { User } from '@supabase/supabase-js';

function redirect(location: string) {
  return new Response(null, {
    status: 303,
    headers: { location, 'Cache-Control': 'private, no-store' },
  });
}

function loginFailure(
  lang: string,
  next: string,
  error: 'cancelled' | 'callback' | 'config',
  reason?: string,
) {
  if (reason) console.error('[auth/callback]', error, reason);
  const query = new URLSearchParams({ next, error });
  return redirect(`/${lang}/auth/login?${query}`);
}

function postLoginTarget(user: User, lang: string, next: string) {
  return isAdmin(user) && next === '/' + lang + '/dashboard' ? '/' + lang + '/admin' : next;
}

export async function GET(req: Request) {
  const jar = await cookies();
  const pending = jar.get(authReturnCookie)?.value;
  const googleTxCookie = jar.get(googleOAuthCookie)?.value;
  const lang = authLocale(pending?.split('/')[1] ?? jar.get('tv-locale')?.value);
  const next = authDestination(lang, pending);
  const params = new URL(req.url).searchParams;
  const code = params.get('code');
  const state = params.get('state');
  const cancelled = params.get('error') === 'access_denied';

  if (pending) jar.delete(authReturnCookie);
  if (googleTxCookie !== undefined) jar.delete(googleOAuthCookie);

  if (googleTxCookie !== undefined || params.has('state')) {
    if (cancelled) return loginFailure(lang, next, 'cancelled');
    const tx = parseGoogleAuthTransaction(googleTxCookie, state);
    if (!tx || !code || params.has('error')) {
      return loginFailure(
        lang,
        next,
        'callback',
        !googleTxCookie ? 'missing_tx_cookie' : !tx ? 'invalid_or_mismatched_state' : 'missing_code_or_oauth_error',
      );
    }

    const identity = await exchangeGoogleCode(code, tx).catch((err) => {
      console.error('[auth/callback] exchange_threw:', err instanceof Error ? err.message : err);
      return null;
    });
    if (!identity) return loginFailure(lang, next, 'callback', 'google_exchange_failed');

    const admin = service();
    const db = await database();
    if (!admin || !db) return loginFailure(lang, next, 'config', 'supabase_config_missing');

    const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
      type: 'magiclink',
      email: identity.email,
    });
    if (linkError || !linkData?.user || !linkData.properties?.hashed_token) {
      return loginFailure(lang, next, 'callback', `generate_link_failed:${linkError?.message || 'empty'}`);
    }

    const user = linkData.user;
    if (user.banned_until && Date.parse(user.banned_until) > Date.now()) {
      return loginFailure(lang, next, 'callback', 'user_banned');
    }

    const existingMeta = user.user_metadata ?? {};
    const profilePatch: Record<string, unknown> = {};
    if (identity.name && !existingMeta.full_name) profilePatch.full_name = identity.name;
    if (identity.picture && !existingMeta.avatar_url) profilePatch.avatar_url = identity.picture;

    const metaUpdate =
      Object.keys(profilePatch).length > 0
        ? admin.auth.admin
            .updateUserById(user.id, { user_metadata: { ...existingMeta, ...profilePatch } })
            .catch(() => null)
        : Promise.resolve(null);

    const [{ data, error }] = await Promise.all([
      db.auth.verifyOtp({
        token_hash: linkData.properties.hashed_token,
        type: 'magiclink',
      }),
      metaUpdate,
    ]);

    if (!error && data.session) {
      return redirect(postLoginTarget(data.session.user, lang, next));
    }
    return loginFailure(lang, next, 'callback', `verify_otp_failed:${error?.message || 'no_session'}`);
  }

  if (code && !params.has('error')) {
    const db = await database();
    if (db) {
      const { data, error } = await db.auth.exchangeCodeForSession(code);
      if (!error && data.session) {
        return redirect(postLoginTarget(data.session.user, lang, next));
      }
      if (error) console.error('[auth/callback] pkce_exchange_failed:', error.message);
    }
  }

  return loginFailure(lang, next, cancelled ? 'cancelled' : 'callback');
}
