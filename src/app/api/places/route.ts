import { catalog, describe } from '@/lib/catalog';
import { getHcmPlaceBySlug } from '@/data/hcm-places';
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const id = params.get('id'),
    lang = params.get('lang');
  if (!id) return Response.json(catalog);
  const p = getHcmPlaceBySlug(id);
  return p
    ? Response.json(describe(p, lang === 'en' || lang === 'zh' ? lang : 'vi'))
    : new Response(null, { status: 404 });
}
