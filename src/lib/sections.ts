import 'server-only';
import { themes, say } from '@/data/discovery';
import { legal } from '@/data/legal';
import { welcomeText, pageText } from './site-copy';
import { translator } from './locale-copy';
import { passItems, quizItems } from './offers';
import type { Locale } from './types';
import type { CopySection } from './editorial';
export function sections(lang: Locale) {
  const t = translator(lang);
  const result: CopySection[] = [];
  const add = (id: string, title: string) => {
    const fields: Record<string, string> = {};
    result.push({ id: lang + '.' + id, title, fields });
    return fields;
  };
  Object.assign(add('pages', 'Mở đầu, tiêu đề và chân trang'), pageText(t));
  const welcome = add('welcome', 'Lời chào của linh vật');
  const { headings, hints, bubbles } = welcomeText(t);
  headings.forEach((heading, i) => {
    welcome[i + '.title'] = heading;
    welcome[i + '.hint'] = hints[i];
    if (bubbles[i]) welcome[i + '.reply'] = bubbles[i];
  });
  const passes = add('passes', 'Thẻ khám phá');
  passItems(t).forEach(([title, price, description], i) => {
    passes[i + '.title'] = title;
    passes[i + '.price'] = price;
    passes[i + '.description'] = description;
  });
  const quiz = add('quiz', 'Câu hỏi thử thách');
  for (const [id, question, a, b, c, answer] of quizItems(t)) {
    quiz[id + '.question'] = question;
    [a, b, c].forEach((v, i) => (quiz[id + '.' + i] = v));
    quiz[id + '.correct'] = String([a, b, c].indexOf(answer) + 1);
  }
  for (const theme of themes) {
    const fields = add(theme.id, say(theme.name, lang));
    fields.name = say(theme.name, lang);
    for (const q of theme.questions) {
      fields[q.id + '.ask'] = say(q.ask, lang);
      if (q.hint) fields[q.id + '.hint'] = say(q.hint, lang);
      if (q.reply) fields[q.id + '.reply'] = say(q.reply, lang);
      for (const opt of q.options ?? []) {
        fields[opt.id + '.label'] = say(opt.label, lang);
        if (opt.reply) fields[opt.id + '.reply'] = say(opt.reply, lang);
      }
    }
  }
  for (const key of ['privacy', 'terms'] as const) {
    const fields = add(key, key === 'privacy' ? 'Chính sách bảo mật' : 'Điều khoản sử dụng');
    legal[key][lang].forEach(({ title, body }, i) => {
      fields[i + '.title'] = title;
      fields[i + '.body'] = body;
    });
  }
  return result;
}
export function validFields(section: CopySection, values: Record<string, string>) {
  return (
    Object.keys(section.fields).length === Object.keys(values).length &&
    Object.keys(section.fields).every(
      (k) =>
        Object.hasOwn(values, k) &&
        (!k.endsWith('.correct') || /^[123]$/.test(values[k])) &&
        (!k.endsWith('.price') || /^\d{1,6}(\.\d{1,2})?$/.test(values[k])),
    )
  );
}
