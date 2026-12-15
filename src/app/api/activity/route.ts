import { z } from '@/lib/validation';
import { defaults, profileSchema, toggle } from '@/lib/journey';
import { failure, safeRequest, signedIn } from '@/lib/supabase';
import { service } from '@/lib/staff';
import { storeProfile } from '@/lib/profiles';
import {
  createPassOrder,
  readActivityState,
  recordQuestCompletion,
  setCheckin,
  setSavedPlace,
} from '@/lib/activity';

const placeIdSchema = z.string().regex(/^(HCM|TNGO)-[A-Za-z0-9-]{2,24}$/);

const activityCommand = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('checkin'),
    place_id: placeIdSchema,
    visited: z.boolean(),
    source: z.enum(['map', 'journey', 'detail', 'quest']).default('map'),
  }),
  z.object({
    action: z.literal('save_place'),
    place_id: placeIdSchema,
    saved: z.boolean(),
  }),
  z.object({
    action: z.literal('quest'),
    quest_id: z.string().trim().min(1).max(32),
  }),
  z.object({
    action: z.literal('order_pass'),
    pass_code: z.enum(['wanderer', 'crew']),
  }),
]);

export async function GET() {
  const session = await signedIn().catch(() => null);
  if (!session) return failure(401);
  const writer = service() ?? session.db;
  const state = await readActivityState(writer, session.user.id);
  return Response.json(state);
}

export async function POST(req: Request) {
  if (!safeRequest(req)) return failure(403);
  const session = await signedIn().catch(() => null);
  if (!session) return failure(401);

  const parsed = activityCommand.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return failure(400);

  const writer = service() ?? session.db;
  const { user, db } = session;
  const current = profileSchema.safeParse(user.user_metadata?.thamvan);
  const profile = current.success ? current.data : defaults('vi');
  const cmd = parsed.data;

  if (cmd.action === 'checkin') {
    const ok = await setCheckin(writer, user.id, cmd.place_id, cmd.visited, cmd.source);
    const nextDone = cmd.visited
      ? profile.done.includes(cmd.place_id)
        ? profile.done
        : [...profile.done, cmd.place_id]
      : profile.done.filter((id) => id !== cmd.place_id);
    const nextProfile = { ...profile, done: nextDone.slice(0, 160) };
    await db.auth.updateUser({ data: { thamvan: nextProfile } }).catch(() => null);
    if (service()) await storeProfile(service()!, user, nextProfile);
    return Response.json({ ok: true, stored: ok, done: nextProfile.done });
  }

  if (cmd.action === 'save_place') {
    const ok = await setSavedPlace(writer, user.id, cmd.place_id, cmd.saved);
    const nextSaved = cmd.saved
      ? profile.saved.includes(cmd.place_id)
        ? profile.saved
        : [...profile.saved, cmd.place_id]
      : profile.saved.filter((id) => id !== cmd.place_id);
    const nextProfile = { ...profile, saved: nextSaved.slice(0, 160) };
    await db.auth.updateUser({ data: { thamvan: nextProfile } }).catch(() => null);
    if (service()) await storeProfile(service()!, user, nextProfile);
    return Response.json({ ok: true, stored: ok, saved: nextProfile.saved });
  }

  if (cmd.action === 'quest') {
    const ok = await recordQuestCompletion(writer, user.id, cmd.quest_id);
    const nextQuiz = profile.quiz.includes(cmd.quest_id)
      ? profile.quiz
      : toggle(profile.quiz, cmd.quest_id);
    const nextProfile = { ...profile, quiz: nextQuiz.slice(0, 30) };
    await db.auth.updateUser({ data: { thamvan: nextProfile } }).catch(() => null);
    if (service()) await storeProfile(service()!, user, nextProfile);
    return Response.json({ ok: true, stored: ok, quiz: nextProfile.quiz });
  }

  const order = await createPassOrder(writer, user.id, cmd.pass_code);
  if (!order) return failure(503, 'storage');
  return Response.json({ ok: true, order }, { status: 201 });
}
