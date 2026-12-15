import decisions from '@/data/place-verification.json';
type Discovery = { id: string; name: string; kind: string; categoryGroup: string };
export function isDiscoveryPlace(p: Discovery) {
  const record = decisions[p.id as keyof typeof decisions];
  return (
    !!record &&
    record.status !== 'excluded_non_venue' &&
    !/^(bệnh viện|trường học|trường (tiểu học|thpt|thcs|đại học|cao đẳng|mầm non))\b/i.test(p.name)
  );
}
export function discoveryKind(p: Discovery) {
  if (/^(cà phê|café|cafe)(?:\s|$)|coffee|café carré/i.test(p.name)) return 'cafe';
  if (p.name.includes('khối cao ốc')) return 'architecture';
  if (p.categoryGroup.startsWith('Ẩm thực')) return 'food';
  if (p.categoryGroup.startsWith('Cà phê')) return 'cafe';
  return p.kind;
}
