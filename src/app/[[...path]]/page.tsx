import { createClient } from '@/utils/supabase/server';
import { isAdmin, service } from '@/lib/staff';
import { profileSchema } from '@/lib/journey';
import { ensureProfile } from '@/lib/profiles';
import { readActivityState } from '@/lib/activity';
import { redirect } from 'next/navigation';
import { currentEdition } from '@/lib/editions';
import TravelApp from '@/components/TravelApp';
import LegalNav, { legalTitle } from '@/components/LegalNav';
import SiteFooter from '@/components/SiteFooter';
import Brand from '@/components/Brand';
import { notFound } from 'next/navigation';
import { brand } from '@/lib/locale-copy';
import { legal } from '@/data/legal';
import type { Locale } from '@/lib/types';
import { cookies } from 'next/headers';
import Link from 'next/link';
type Props = { params: Promise<{ path?: string[] }> };
async function route(props: Props) {
  const { path = [] } = await props.params;
  const lang = path[0] || (await cookies()).get('tv-locale')?.value || 'vi';
  if (!['vi', 'en', 'zh'].includes(lang)) notFound();
  return { lang: lang as Locale, path: path.slice(1).join('/') };
}
export async function generateMetadata(props: Props) {
  const { lang, path } = await route(props);
  const name = brand(lang);
  return {
    title: path === 'privacy' || path === 'terms' ? `${legalTitle(lang, path)} | ${name}` : name,
  };
}
export default async function Page(props: Props) {
  const page = await route(props);
  const { lang, path } = page;
  if (path === 'admin' || path === 'dashboard') {
    const supabase = await createClient(await cookies());
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email)
      redirect('/' + lang + '/auth/login?next=' + encodeURIComponent('/' + lang + '/' + path));
    const admin = isAdmin(user);
    if (path === 'admin' && !admin) redirect('/' + lang + '/dashboard');
    const parsed = profileSchema.safeParse(user.user_metadata?.thamvan);
    const adminDb = service();
    const stored =
      parsed.success && adminDb ? await ensureProfile(adminDb, user, parsed.data) : false;
    const activity = await readActivityState(adminDb ?? supabase, user.id);
    const hydrated = parsed.success
      ? {
          ...parsed.data,
          ...(activity.checkins?.length ? { done: activity.checkins } : {}),
          ...(activity.saved?.length ? { saved: activity.saved } : {}),
          ...(activity.quests?.length ? { quiz: activity.quests } : {}),
        }
      : undefined;
    return (
      <TravelApp
        initial={page}
        initialAccount={{
          id: user.id,
          email: user.email,
          admin,
          stored,
          orders: activity.orders,
          profile: hydrated,
        }}
      />
    );
  }
  if (path === 'privacy' || path === 'terms') {
    const edition = await currentEdition();
    const copy = edition.copy[lang + '.' + path];
    return (
      <>
        <header className="top">
          <div className="legal-header">
            <Link href={`/${lang}/explore`}>
              <Brand lang={lang} />
            </Link>
            <LegalNav lang={lang} current={path} />
          </div>
        </header>
        <main className="legal-document">
          <h1>{legalTitle(lang, path)}</h1>
          {legal[path][lang].map(({ title, body }, i) => (
            <section key={title}>
              <h2>{copy?.[i + '.title'] ?? title}</h2>
              <p>{copy?.[i + '.body'] ?? body}</p>
            </section>
          ))}
        </main>
        <SiteFooter tagline={edition.copy[lang + '.pages']?.footer} lang={lang} current={path} />
      </>
    );
  }
  return <TravelApp initial={page} />;
}
