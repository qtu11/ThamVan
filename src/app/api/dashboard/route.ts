import { signedIn, failure } from '@/lib/supabase';
export async function GET() {
  const session = await signedIn();
  if (!session) return failure(401);
  const { data, error } = await session.db
    .from('tv_submissions')
    .select('id,place_id,body,created_at,status,reviewed_at,kind')
    .eq('author', session.user.id)
    .order('created_at', { ascending: false })
    .limit(100);
  return error ? failure(503) : Response.json(data);
}
