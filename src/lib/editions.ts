import 'server-only';
import { service } from './staff';
import { catalog, describe, describeTngoStation } from './catalog';
import type { Detail, Place } from './journey';
import { getHcmPlaceBySlug } from '@/data/hcm-places';
import type { Locale } from './types';
import { placeEdit, copyEdit, type PlaceEdit, type CopyEdits } from './editorial';

function edition(edits: Map<string, PlaceEdit>, copy: CopyEdits) {
  const base = new Map(catalog.map((p) => [p.id, p]));
  for (const p of edits.values()) {
    if (p.hidden) base.delete(p.id);
    else {
      const { id, name, address, topic, point, area, verified, image } = p;
      base.set(p.id, { id, name, address, topic, point, area, verified, image });
    }
  }
  const places: Place[] = Array.from(base.values());
  function detail(id: string, lang: Locale): Detail | undefined {
    if (id.toUpperCase().startsWith('TNGO-')) return describeTngoStation(id, lang);
    const original = getHcmPlaceBySlug(id);
    const item = edits.get(original?.id ?? id);
    if (!item) return original ? describe(original, lang) : undefined;
    if (item.hidden) return;
    const baseDetail = original ? describe(original, lang) : undefined;
    const { source, photoSource, author, license } = item;
    const tr = item[lang].summary ? item[lang] : item.vi;
    return {
      ...baseDetail,
      ...base.get(item.id)!,
      source,
      photoSource,
      author,
      license,
      ...tr,
    };
  }
  return { places, detail, copy, edits };
}
const original = edition(new Map(), {});
async function load() {
  const db = service();
  if (!db) throw Error('config');
  const edits = new Map<string, PlaceEdit>(),
    copy: CopyEdits = {};
  for (let offset = 0; ; offset += 250) {
    const { data, error } = await db
      .from('tv_edits')
      .select('key,value')
      .order('key')
      .range(offset, offset + 249)
      .abortSignal(AbortSignal.timeout(2400));
    if (error) throw Error('storage');
    for (const { key, value } of data) {
      if (key.startsWith('place:')) {
        const parsed = placeEdit.parse(value);
        edits.set(parsed.id, parsed);
      } else if (key.startsWith('copy:')) copy[key.slice(5)] = copyEdit.parse(value);
    }
    if (data.length < 250) break;
  }
  return edition(edits, copy);
}
let snapshot: ReturnType<typeof load> | undefined;
let expires = 0;
let retryAfter = 0;
let last = original;
let hydrated = false;
export function invalidateEdition() {
  snapshot = undefined;
  expires = 0;
  retryAfter = 0;
  hydrated = false;
}
export async function currentEdition(strict = false) {
  // Failed editorial storage must not add its full network timeout to every
  // map/detail/route request. Strict admin reads still retry immediately.
  if (!strict && !snapshot && Date.now() < retryAfter) return last;
  const stale = !snapshot || Date.now() >= expires;
  if (stale) {
    expires = Date.now() + 30000;
    const nextLoad = load()
      .then((result) => {
        if (snapshot === nextLoad) {
          last = result;
          hydrated = true;
          retryAfter = 0;
          expires = Date.now() + 30000;
        }
        return result;
      })
      .catch((error) => {
        if (snapshot === nextLoad) {
          snapshot = undefined;
          expires = 0;
          retryAfter = Date.now() + 10000;
        }
        throw error;
      });
    snapshot = nextLoad;
  }
  // Once hydrated, serve cached edition immediately and refresh in background for non-strict reads.
  if (!strict && hydrated) {
    snapshot?.catch(() => null);
    return last;
  }
  try {
    return await snapshot!;
  } catch (error) {
    if (strict) throw error;
    return last;
  }
}
export function originalPlace(id: string): PlaceEdit | undefined {
  const p = getHcmPlaceBySlug(id);
  if (!p) return;
  function translation(lang: Locale) {
    const { summary, story, prompt } = describe(p!, lang);
    return { summary: summary || '', story: story || '', prompt: prompt || '' };
  }
  const d = describe(p, 'vi');
  return {
    ...d,
    source: d.source?.startsWith('https://') ? d.source : '',
    photoSource: d.photoSource?.startsWith('https://') ? d.photoSource : null,
    author: d.author || '',
    license: d.license || '',
    hidden: false,
    vi: translation('vi'),
    en: translation('en'),
    zh: translation('zh'),
  };
}
