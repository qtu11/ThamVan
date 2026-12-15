import { z } from '@/lib/validation';
import { failure, safeRequest, signedIn } from '@/lib/supabase';
import { isAdmin, owner, service } from '@/lib/staff';
import { currentEdition, invalidateEdition, originalPlace } from '@/lib/editions';
import { languages, placeEdit, placeId, copyEdit } from '@/lib/editorial';
import { sections, validFields } from '@/lib/sections';
import { defaults, fold, profileSchema } from '@/lib/journey';
import { storeProfile } from '@/lib/profiles';
import { catalog } from '@/lib/catalog';

const pageSize = 25;
const room = z.string().regex(/^[\da-f]{32}$/);
const command = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('user'),
    id: z.uuid(),
    profile: profileSchema,
    admin: z.boolean(),
    suspended: z.boolean(),
  }),
  z.object({
    action: z.literal('submission'),
    id: z.uuid(),
    body: z.string().trim().min(12).max(1600),
    status: z.enum(['pending', 'approved', 'rejected']),
    place_id: placeId,
    kind: z.number().int().min(1).max(5),
  }),
  z.object({ action: z.literal('room'), code: room, expires_at: z.iso.datetime({ offset: true }) }),
  z.object({
    action: z.literal('vote'),
    room,
    member: z.uuid(),
    choices: z.array(placeId).max(160),
  }),
  z.object({ action: z.literal('place'), value: placeEdit }),
  z.object({ action: z.literal('copy'), id: z.string(), fields: copyEdit }),
  z.object({
    action: z.literal('reset'),
    key: z.string().regex(/^(place:HCM-[\w-]+|copy:(vi|en|zh)\.[a-z]+)$/),
  }),
]);
const deny = () => failure(503, 'storage');
async function authorize() {
  const session = await signedIn().catch(() => null);
  if (!session) return failure(401);
  if (!isAdmin(session.user)) return failure(403);
  const db = service();
  return db ? { db, actor: session.user } : failure(503, 'config');
}
export async function GET(req: Request) {
  const access = await authorize();
  if (access instanceof Response) return access;
  const { db, actor } = access;
  const params = new URL(req.url).searchParams;
  const kind = params.get('section');
  const page =
    z.coerce
      .number()
      .int()
      .min(1)
      .max(100000)
      .safeParse(params.get('page') || 1).data ?? 1;
  const start = (page - 1) * pageSize;
  const end = start + pageSize - 1;
  const lang = z.enum(languages).safeParse(params.get('lang')).data ?? 'vi';
  const send = (rows: unknown[], total: number | null = rows.length) =>
    Response.json({ rows, total, owner: owner(actor), pageSize });
  try {
    if (kind === 'users') {
      const { data, error } = await db.auth.admin.listUsers({ page, perPage: pageSize });
      if (error) return deny();
      return send(
        data.users.map((u) => ({
          id: u.id,
          email: u.email,
          joined: u.created_at,
          confirmed: !!u.email_confirmed_at,
          profile: profileSchema.safeParse(u.user_metadata?.thamvan).data ?? defaults('vi'),
          admin: owner(u) || u.app_metadata?.tv_admin === true,
          suspended: !!u.banned_until && Date.parse(u.banned_until) > Date.now(),
          locked: owner(u) || actor.id === u.id || (!owner(actor) && !!u.app_metadata?.tv_admin),
        })),
        data.total,
      );
    }
    if (kind === 'profiles') {
      const q = (params.get('q') || '')
        .trim()
        .replace(/[%,()\\"*]/g, '')
        .slice(0, 80);
      let query = db
        .from('tv_profiles')
        .select('id,email,lang,name,country,answers,profile,updated_at', { count: 'exact' });
      if (q) query = query.or(`email.ilike.%${q}%,name.ilike.%${q}%`);
      const { data, error, count } = await query
        .order('updated_at', { ascending: false })
        .range(start, end);
      if (error) return deny();
      // Join auth state per row so edits from the survey tab stay bounded to the
      // page size and never silently demote an admin or unban a suspended account.
      const people = await Promise.all(
        data.map((row) => db.auth.admin.getUserById(row.id).catch(() => null)),
      );
      const auth = new Map(
        people.flatMap((res) => (res?.data?.user ? [[res.data.user.id, res.data.user] as const] : [])),
      );
      return send(
        data.map((row) => {
          const parsed = profileSchema.safeParse(row.profile);
          const user = auth.get(row.id);
          return {
            id: row.id,
            email: user?.email ?? row.email,
            profile: parsed.success ? parsed.data : defaults('vi'),
            admin: user ? isAdmin(user) : false,
            suspended: !!user?.banned_until && Date.parse(user.banned_until) > Date.now(),
            confirmed: !!user?.email_confirmed_at,
            locked: user
              ? owner(user) || actor.id === user.id || (!owner(actor) && !!user.app_metadata?.tv_admin)
              : false,
            answers: Object.keys(row.answers ?? {}).length,
            updated_at: row.updated_at,
          };
        }),
        count,
      );
    }
    if (kind === 'submissions') {
      const photo = params.get('photo');
      if (photo) {
        if (!z.uuid().safeParse(photo).success) return failure(400);
        const { data, error } = await db
          .from('tv_submissions')
          .select('photo_jpeg')
          .eq('id', photo)
          .single();
        return error ? deny() : Response.json({ photo: data.photo_jpeg });
      }
      const { data, error, count } = await db
        .from('tv_submissions')
        .select('id,author,body,place_id,status,kind,created_at,reviewed_at', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(start, end);
      return error ? deny() : send(data, count);
    }
    if (kind === 'rooms') {
      const { data, error, count } = await db
        .from('tv_rooms')
        .select('code,creator,created_at,expires_at,tv_votes(member,choices)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(start, end);
      return error ? deny() : send(data, count);
    }
    if (kind === 'overview') {
      const [users, profiles, submissions, rooms, edits] = await Promise.all([
        db.auth.admin.listUsers({ page: 1, perPage: 1 }),
        db.from('tv_profiles').select('id', { count: 'exact', head: true }),
        db
          .from('tv_submissions')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending'),
        db
          .from('tv_rooms')
          .select('code', { count: 'exact', head: true })
          .gt('expires_at', new Date().toISOString()),
        currentEdition(true).catch(() => null),
      ]);
      return Response.json({
        users: users.error ? null : users.data.total,
        profiles: profiles.error ? null : profiles.count,
        submissions: submissions.count,
        rooms: rooms.count,
        content: edits ? Object.keys(edits.copy).length : null,
        places: edits?.places.length ?? null,
      });
    }
    if (kind !== 'places' && kind !== 'content') return failure(400);
    const { edits, copy } = await currentEdition(true);
    if (kind === 'content')
      return send(
        sections(lang).map((item) => ({
          ...item,
          fields: { ...item.fields, ...copy[item.id] },
          changed: !!copy[item.id],
        })),
      );
    const search = fold(params.get('q') || '');
    const ids = new Set([...edits.keys(), ...catalog.map((p) => p.id)]);
    const byId = new Map(catalog.map((p) => [p.id, p]));
    const matches = [...ids].filter((id) => {
      const item = edits.get(id) || byId.get(id)!;
      return fold([id, item.name, item.area, item.address].join(' ')).includes(search);
    });
    return send(
      matches
        .slice(start, end + 1)
        .map((id) => ({ value: edits.get(id) || originalPlace(id), changed: edits.has(id) })),
      matches.length,
    );
  } catch {
    return deny();
  }
}
export async function POST(req: Request) {
  if (!safeRequest(req, 400000)) return failure(403);
  const access = await authorize();
  if (access instanceof Response) return access;
  const { db, actor } = access;
  const parsed = command.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return failure(400, 'invalid');
  const x = parsed.data;
  const success = () => Response.json({ ok: true });
  try {
    if (x.action === 'user') {
      const { data, error } = await db.auth.admin.getUserById(x.id);
      if (error || !data.user) return failure(404);
      const u = data.user;
      if (owner(u) || u.id === actor.id || (!owner(actor) && (u.app_metadata?.tv_admin || x.admin)))
        return failure(403);
      if (x.admin && !u.email_confirmed_at) return failure(400, 'unconfirmed');
      const suspended = !!u.banned_until && Date.parse(u.banned_until) > Date.now();
      const result = await db.auth.admin.updateUserById(x.id, {
        user_metadata: { thamvan: x.profile },
        ...(owner(actor) ? { app_metadata: { tv_admin: x.admin } } : {}),
        ...(x.suspended !== suspended ? { ban_duration: x.suspended ? '87600h' : 'none' } : {}),
      });
      if (result.error) return deny();
      // Keep the queryable profile row in step with auth metadata.
      await storeProfile(db, u, x.profile);
      return success();
    }
    if (x.action === 'submission') {
      const { error } = await db
        .from('tv_submissions')
        .update({
          body: x.body,
          kind: x.kind,
          place_id: x.place_id,
          status: x.status,
          reviewed_at: x.status === 'pending' ? null : new Date().toISOString(),
        })
        .eq('id', x.id)
        .select('id')
        .single();
      return error ? deny() : success();
    }
    if (x.action === 'room') {
      const { error } = await db
        .from('tv_rooms')
        .update({ expires_at: x.expires_at })
        .eq('code', x.code)
        .select('code')
        .single();
      return error ? deny() : success();
    }
    if (x.action === 'vote') {
      const { error } = await db
        .from('tv_votes')
        .update({ choices: [...new Set(x.choices)] })
        .eq('room', x.room)
        .eq('member', x.member)
        .select('member')
        .single();
      return error ? deny() : success();
    }
    if (x.action === 'reset') {
      const { error } = await db.from('tv_edits').delete().eq('key', x.key);
      if (error) return deny();
    } else {
      if (x.action === 'copy') {
        const lang = z.enum(languages).safeParse(x.id.split('.')[0]).data;
        const section = lang && sections(lang).find((s) => s.id === x.id);
        if (!section || !validFields(section, x.fields)) return failure(400, 'invalid');
      }
      const row =
        x.action === 'place'
          ? { key: 'place:' + x.value.id, value: x.value }
          : { key: 'copy:' + x.id, value: x.fields };
      const { error } = await db
        .from('tv_edits')
        .upsert({ ...row, editor: actor.id, updated_at: new Date().toISOString() });
      if (error) return deny();
    }
    invalidateEdition();
    return success();
  } catch {
    return deny();
  }
}
