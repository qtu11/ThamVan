import Link from "next/link";
import { translator } from "@/lib/locale-copy";
import type { Locale } from "@/lib/types";

export type LegalDocument = "privacy" | "terms";

function documents(lang: Locale) {
  const t = translator(lang);
  return {
    privacy: t("Chính sách bảo mật", "Privacy policy", "隐私政策"),
    terms: t("Điều khoản sử dụng", "Terms of use", "使用条款"),
  };
}

export function legalTitle(lang: Locale, document: LegalDocument) {
  return documents(lang)[document];
}

export default function LegalNav({
  lang,
  current,
}: {
  lang: Locale;
  current?: LegalDocument;
}) {
  const t = translator(lang);
  return (
    <nav
      className="legal-nav"
      aria-label={t("Thông tin pháp lý", "Legal information", "法律信息")}
    >
      {Object.entries(documents(lang)).map(([document, title]) => (
        <Link
          key={document}
          href={`/${lang}/${document}`}
          aria-current={current === document ? "page" : undefined}
        >
          {title}
        </Link>
      ))}
    </nav>
  );
}
