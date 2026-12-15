import type { Viewport } from 'next';
import { headers } from 'next/headers';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/500.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import '@fontsource/lora/600.css';
import '@fontsource/lora/700.css';
import '@fontsource/lora/600-italic.css';
import './style.css';
import './winter.css';
import './mobile.css';
import './field-guide.css';
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#faf7ed',
};
export const metadata = {
  title: 'Thám Văn',
  icons: { icon: '/icons/thamvan.png' },
};
export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={(await headers()).get('x-locale') || 'vi'}>
      <body>{children}</body>
    </html>
  );
}
