export function slugify(input: string, fallback = 'item'): string {
  const base = input
    .normalize('NFKC')
    .toLowerCase()
    .trim()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || fallback;
}

export function uniqueSlug(base: string, existing: string[], suffix: string): string {
  const initial = slugify(base, 'item');
  if (!existing.includes(initial)) return initial;
  const withSuffix = `${initial}-${suffix}`;
  if (!existing.includes(withSuffix)) return withSuffix;
  let i = 2;
  while (existing.includes(`${withSuffix}-${i}`)) i += 1;
  return `${withSuffix}-${i}`;
}
