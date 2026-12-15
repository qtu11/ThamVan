import Link from 'next/link';
import { brand, translator } from '@/lib/locale-copy';
import type { Locale } from '@/lib/types';
import Brand from './Brand';
import LegalNav, { type LegalDocument } from './LegalNav';

export default function SiteFooter({
  lang,
  current,
  tagline,
}: {
  lang: Locale;
  tagline?: string;
  current?: LegalDocument;
}) {
  const t = translator(lang);
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-identity">
          <Link href={`/${lang}/explore`}>
            <Brand lang={lang} />
          </Link>
          <p>{tagline ?? t('Sổ tay thực địa Sài Gòn', 'Saigon field guide', '西贡探索指南')}</p>
        </div>
        <div>
          <h2>{t('Khám phá Sài Gòn', 'Discover Saigon', '探索西贡')}</h2>
          <nav
            className="footer-nav"
            aria-label={t('Khám phá Sài Gòn', 'Discover Saigon', '探索西贡')}
          >
            <Link href={`/${lang}/journey`}>{t('Hành trình', 'Journey', '行程')}</Link>
            <Link href={`/${lang}/explore`}>{t('Địa điểm', 'Places', '地点')}</Link>
            <Link href={`/${lang}/lens`}>{t('Ống kính AI', 'Lens AI', 'Lens AI')}</Link>
            <Link href={`/${lang}/quest`}>{t('Thử thách', 'Quests', '挑战')}</Link>
          </nav>
        </div>
        <div>
          <h2>{t('Thông tin pháp lý', 'Legal information', '法律信息')}</h2>
          <LegalNav lang={lang} current={current} />
        </div>
        <p className="footer-copyright">© {brand(lang)}</p>
      </div>
    </footer>
  );
}
