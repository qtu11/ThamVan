import { z } from '@/lib/validation';
import { safeRequest, signedIn, failure } from '@/lib/supabase';
import { currentEdition } from '@/lib/editions';
const command = z.object({
  action: z.enum(['create', 'join', 'read', 'toggle', 'leave']),
  code: z
    .string()
    .regex(/^[a-f0-9]{32}$/)
    .optional(),
  id: z.string().max(32).optional(),
});
export async function POST(req: Request) {
  if (!safeRequest(req)) return failure(403);
  const ctx = await signedIn();
  if (!ctx) return failure(401);
  const parsed = command.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return failure(400);
  const { action, code, id } = parsed.data;
  if (
    (action !== 'create' && !code) ||
    (action === 'toggle' && !(await currentEdition()).places.some((p) => p.id === id))
  )
    return failure(400);
  const { data, error } = await ctx.db.rpc('tv_group', {
    action,
    token: code || null,
    selection: id || null,
  });
  if (error) return failure(error.code === 'PGRST202' ? 503 : 409);
  return Response.json(data);
}
