import { normalizeBinyanQuery } from './helpers/binyan';
import type { Locale } from './localization/catalogs';

/** Normalize text while retaining original character boundaries for highlighting. */
export const searchable = (
  text: string,
  locale: Locale = 'ru',
  doubledYods?: ReadonlySet<number>,
) => {
  let value = '';
  const ranges: Array<{ start: number; end: number }> = [];
  let offset = 0;
  for (const char of text.match(/\P{M}\p{M}*|\p{M}+/gu) ?? []) {
    const start = offset;
    offset += char.length;
    // Combining marks and ignored Russian hard signs belong to the preceding letter and share its highlight.
    if (/^\p{M}+$/u.test(char) || (locale === 'ru' && /^[ъЪ]/u.test(char))) {
      if (ranges.length && ranges[ranges.length - 1].end === start)
        ranges[ranges.length - 1].end = offset;
      continue;
    }
    if (!/[\p{L}\p{N}]/u.test(char)) continue;
    const lower = char.toLocaleLowerCase(locale);
    // Preserve ñ (including decomposed n + tilde), but ignore Spanish vowel accents.
    const normalized =
      locale !== 'ru'
        ? lower.normalize('NFC') === 'ñ'
          ? 'ñ'
          : lower.normalize('NFD').replace(/\p{M}/gu, '')
        : lower.replace(/[ёэ]/g, 'е').replace(/h/g, 'х').replace(/\p{M}/gu, '');
    for (const part of doubledYods?.has(start) ? 'יי' : normalized) {
      value += part;
      ranges.push({ start, end: offset });
    }
  }
  return { value, ranges };
};

const searchForms = (text: string, locale: Locale) => {
  const original = searchable(text, locale);
  if (!text.includes('\u05b7')) return [original];
  // Patah followed by yod with hiriq identifies the pointed -ayim ending.
  const yods = [...text.matchAll(/\u05b7\p{M}*י(?=\p{M}*\u05b4\p{M}*ם)/gu)].map(
    (match) => match.index + match[0].length - 1,
  );
  return yods.length ? [original, searchable(text, locale, new Set(yods))] : [original];
};

export const queryParts = (query: string, locale: Locale = 'ru') => {
  return query
    .trim()
    .split(/\s+/u)
    .map((word) => searchable(word, locale).value)
    .filter(Boolean);
};

// A substring would make פעל match נפעל and התפעל as well.
export const matchesBinyan = (binyan: string, query: string) => {
  const normalized = normalizeBinyanQuery(query);
  return queryParts(normalized).includes(binyan) || searchable(normalized).value === binyan;
};

const isWholeWord = ({ value, ranges }: ReturnType<typeof searchable>, needle: string) => {
  for (let i = value.indexOf(needle); i >= 0; i = value.indexOf(needle, i + 1)) {
    const end = i + needle.length;
    if (
      (i === 0 || ranges[i - 1].end < ranges[i].start) &&
      (end === ranges.length || ranges[end - 1].end < ranges[end].start)
    )
      return true;
  }
  return false;
};

// Rank full fields before whole words, then substrings. Field priority breaks ties.
export const createSearchRanker = (query: string, locale: Locale) => {
  const whole = searchable(query, locale).value;
  if (!whole) return null;
  const parts = queryParts(query, locale);
  return (groups: string[][]) => {
    const fields = groups.flatMap((group, priority) =>
      group.flatMap((text) => searchForms(text, locale).map((form) => ({ form, priority }))),
    );
    const exact = fields.find(({ form }) => form.value === whole);
    if (exact) return exact.priority - groups.length;
    const rank = (needle: string) => {
      let best = Infinity;
      for (const { form, priority } of fields) {
        if (!form.value.includes(needle)) continue;
        if (isWholeWord(form, needle)) return priority;
        best = Math.min(best, groups.length + priority);
      }
      return best;
    };
    const phrase = rank(whole);
    // When terms span fields, all must match. The weakest term sets the rank.
    return parts.length > 1 && phrase === Infinity ? Math.max(...parts.map(rank)) : phrase;
  };
};

export const matches = (fields: string[], query: string, locale: Locale = 'ru') =>
  createSearchRanker(query, locale)?.([fields]) !== Infinity;

export const highlightRanges = (text: string, query: string, locale: Locale = 'ru') => {
  const forms = searchForms(text, locale);
  const whole = searchable(query, locale).value;
  if (!whole) return [];
  // Prefer a full phrase; highlight individual words when matches span fields.
  const needles = forms.some(({ value }) => value.includes(whole))
    ? [whole]
    : queryParts(query, locale);
  const found: Array<{ start: number; end: number }> = [];
  for (const { value, ranges } of forms) {
    for (const needle of needles) {
      let from = 0;
      while (from < value.length) {
        const index = value.indexOf(needle, from);
        if (index < 0) break;
        found.push({ start: ranges[index].start, end: ranges[index + needle.length - 1].end });
        from = index + needle.length;
      }
    }
  }
  found.sort((a, b) => a.start - b.start || a.end - b.end);
  return found.reduce<typeof found>((merged, range) => {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
    return merged;
  }, []);
};
