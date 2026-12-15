import { currentEdition } from '@/lib/editions';
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const id = params.get('id'),
    lang = params.get('lang');
  const { places, detail, copy } = await currentEdition();
  if (params.has('intro'))
    return Response.json(
      Object.fromEntries(
        Object.entries(copy).filter(([k]) => k.endsWith('.pages') || k.endsWith('.welcome')),
      ),
    );
  if (!id) return Response.json(params.has('edition') ? { places, copy } : places);
  const p = detail(id, lang === 'en' || lang === 'zh' ? lang : 'vi');
  return p ? Response.json(p) : new Response(null, { status: 404 });
}
