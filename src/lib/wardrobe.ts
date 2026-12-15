import { z } from '@/lib/validation';

// Stable indices: the first four colours, hairstyles, cheek and accessory
// choices are also used by v2 guest profiles and Supabase user metadata.
export const cloth = [
  '#10534a',
  '#af4032',
  '#315d97',
  '#b67a20',
  '#57437e',
  '#ad536a',
  '#258685',
  '#8d543b',
  '#273b52',
  '#818142',
];
export const skin = [
  '#fff6ef',
  '#ffefcf',
  '#f2ccaa',
  '#e5ab63',
  '#c98b59',
  '#9d6344',
  '#734839',
  '#ffbfae',
  '#9cddd4',
  '#d1b6ea',
];
export const hairDye = ['#302526', '#593528', '#9c4931', '#c28a49', '#38405e', '#716176'];
export const cheeks = ['transparent', '#f27471', '#b7663a', '#ffad5b'];
export const wardrobe = {
  coat: cloth.length,
  hair: 11,
  accessory: 9,
  face: cheeks.length,
  skin: skin.length,
  dye: hairDye.length,
  hat: 6,
  outfit: 10,
  prop: 6,
} as const;
export type LookKey = keyof typeof wardrobe;
export const originalLook: Record<LookKey, number> = {
  coat: 0,
  hair: 0,
  accessory: 0,
  face: 0,
  skin: 0,
  dye: 0,
  hat: 0,
  outfit: 0,
  prop: 0,
};
const choice = (key: LookKey) => z.number().int().min(0).lt(wardrobe[key]);
export const appearance = {
  coat: choice('coat'),
  hair: choice('hair'),
  accessory: choice('accessory'),
  face: choice('face'),
  skin: choice('skin').default(0),
  dye: choice('dye').default(0),
  hat: choice('hat').default(0),
  outfit: choice('outfit').default(0),
  prop: choice('prop').default(0),
  motion: z.enum(['lively', 'soft', 'still', 'hidden']).default('lively'),
  size: z.enum(['small', 'medium', 'large']).default('medium'),
};
export function shuffleLook() {
  const next = { ...originalLook };
  for (const k of Object.keys(wardrobe) as LookKey[])
    next[k] = Math.floor(Math.random() * wardrobe[k]);
  return next;
}
