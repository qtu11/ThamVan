import { failure, safeRequest, signedIn } from '@/lib/supabase';
import { currentEdition } from '@/lib/editions';
import { z } from '@/lib/validation';
import { jpeg } from '@/lib/hive';
import { createHash } from 'node:crypto';
const form = z.object({
  mode: z.number().int().min(1).max(5),
  text: z.string().trim().min(12).max(1600),
  place: z.string().max(32),
  photo: z.string().max(2000000).nullable(),
  consent: z.literal(true),
});
export async function POST(req: Request) {
  if (!safeRequest(req, 2100000)) return failure(403);
  const session = await signedIn();
  if (!session) return failure(401);
  const v = form.safeParse(await req.json().catch(() => null));
  if (!v.success || !(await currentEdition()).places.some((p) => p.id === v.data.place))
    return failure(400);
  const { mode, text, place, photo } = v.data;
  const bytes = photo ? await jpeg(photo).catch(() => null) : null;
  if ((mode === 1 || photo) && !bytes) return failure(400);
  const digest = createHash('sha256')
    .update([place, mode, text.toLowerCase().replace(/\s+/g, ' '), bytes].join('|'))
    .digest('hex');
  const { error } = await session.db.from('tv_submissions').insert({
    author: session.user.id,
    place_id: place,
    kind: mode,
    body: text,
    photo_jpeg: bytes,
    consent: true,
    digest,
  });
  if (error) return failure(error.code === '23505' ? 409 : 503);
  return Response.json({ pending: true });
}
