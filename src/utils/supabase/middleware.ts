import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// The caller must verify the user/claims before returning the latest response.
export function createClient(request: NextRequest, headers = new Headers(request.headers)) {
  let supabaseResponse = NextResponse.next({ request: { headers } });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookieOptions: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (items) => {
          const prevCookies = supabaseResponse.cookies.getAll();
          items.forEach(({ name, value }) => request.cookies.set(name, value));
          headers.set('cookie', request.headers.get('cookie') || '');
          supabaseResponse = NextResponse.next({ request: { headers } });
          prevCookies.forEach((cookie) => supabaseResponse.cookies.set(cookie));
          items.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  return { supabase, response: () => supabaseResponse };
}
