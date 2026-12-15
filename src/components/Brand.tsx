import { brand } from '@/lib/locale-copy';
import type { Locale } from '@/lib/types';

export default function Brand({ lang }: { lang: Locale }) {
  return (
    <span className="brand">
      <img src="/images/logo.png" alt="" />
      {brand(lang)}
    </span>
  );
}
