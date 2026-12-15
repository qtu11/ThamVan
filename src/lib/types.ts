export type Locale = 'vi' | 'en' | 'zh';
export type Heritage = {
  id: string;
  slug: string;
  name: string;
  description: string;
  kind: string;
  latitude: number | null;
  longitude: number | null;
  image: string | null;
  image_source: string | null;
  image_author: string;
  image_license: string;
  region: string;
  translations: Record<Locale, { summary: string; story: string; detail: string }>;
  sources: { title: string; url: string }[];
};
