import { z } from '@/lib/validation';
import { topics } from './journey';

export const placeId = z.string().regex(/^HCM-[A-Za-z0-9-]{2,24}$/);
const text = z.string().trim().min(1).max(250);
const source = z.union([z.literal(''), z.url({ protocol: /^https$/ })]);
const translation = z.object({
  summary: z.string().max(8000),
  story: z.string().max(20000),
  prompt: z.string().max(1600),
});
export const placeEdit = z.object({
  id: placeId,
  name: text,
  address: z.string().trim().min(1).max(600),
  area: text,
  topic: z.enum(topics),
  point: z
    .object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) })
    .nullable(),
  image: z
    .string()
    .regex(/^\/images\/[\w/-]+\.(jpg|jpeg|webp|png)$/i)
    .nullable(),
  source,
  photoSource: source.nullable(),
  author: z.string().max(600),
  license: z.string().max(800),
  verified: z.boolean(),
  hidden: z.boolean(),
  vi: translation,
  en: translation,
  zh: translation,
});
export type PlaceEdit = z.infer<typeof placeEdit>;
export type CopyEdits = Record<string, Record<string, string>>;
export const languages = ['vi', 'en', 'zh'] as const;
export const copyEdit = z.record(
  z.string().regex(/^[a-zA-Z0-9_.-]{1,80}$/),
  z.string().trim().min(1).max(12000),
);
export type CopySection = { id: string; title: string; fields: Record<string, string> };
