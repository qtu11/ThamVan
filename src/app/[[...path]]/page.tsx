import TravelApp from "@/components/TravelApp";
import { legalTitle } from "@/components/LegalNav";
import SiteFooter from "@/components/SiteFooter";
import Brand from "@/components/Brand";
import { notFound } from "next/navigation";
import { brand } from "@/lib/locale-copy";
import { legal } from "@/data/legal";
import type { Locale } from "@/lib/types";
import { cookies } from "next/headers";
import Link from "next/link";
type Props = { params: Promise<{ path?: string[] }> };
async function route(props: Props) {
  const { path = [] } = await props.params;
  const lang = path[0] || (await cookies()).get("tv-locale")?.value || "vi";
  if (!["vi", "en", "zh"].includes(lang)) notFound();
  return { lang: lang as Locale, path: path.slice(1).join("/") };
}
export async function generateMetadata(props: Props) {
  const { lang, path } = await route(props);
  const name = brand(lang);
  return {
    title:
      path === "privacy" || path === "terms"
        ? `${legalTitle(lang, path)} | ${name}`
        : name,
  };
}
export default async function Page(props: Props) {
  const page = await route(props);
  const { lang, path } = page;
  if (path === "privacy" || path === "terms")
    return (
      <>
        <header className="top">
          <div className="legal-header">
            <Link href={`/${lang}/explore`}>
              <Brand lang={lang} />
            </Link>
          </div>
        </header>
        <main className="legal-document">
          <h1>{legalTitle(lang, path)}</h1>
          {legal[path][lang].map(({ title, body }) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{body}</p>
            </section>
          ))}
        </main>
        <SiteFooter lang={lang} current={path} />
      </>
    );
  return <TravelApp initial={page} />;
}
