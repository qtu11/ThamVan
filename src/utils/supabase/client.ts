'use client';
import { createBrowserClient } from '@supabase/ssr';

// Public data only. Authenticated operations use the HttpOnly session through /api/*.
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Missing Supabase environment configuration');
  return createBrowserClient(url, key, {
    isSingleton: true,
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    cookieOptions: { name: 'tv-public-data' },
  });
}
