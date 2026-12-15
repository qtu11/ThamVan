import 'server-only';
import { createClient, type User } from '@supabase/supabase-js';

type Identity = Pick<User, 'id' | 'email' | 'email_confirmed_at' | 'app_metadata' | 'banned_until'>;

export function owner(user: Identity) {
  const uid = process.env.ADMIN_USER_ID?.trim();
  if (uid) return uid === user.id;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return !!email && user.email?.toLowerCase() === email;
}

export function isAdmin(user: Identity) {
  return (
    !!user.email_confirmed_at &&
    !(user.banned_until && Date.parse(user.banned_until) > Date.now()) &&
    (owner(user) || user.app_metadata?.tv_admin === true)
  );
}

// Never mix the service key with an SSR client or request cookies.
export function service() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || !url) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
