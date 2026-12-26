import { binyanName } from './binyan';
import { grammarLabel } from '../localization/grammar';
import { createSearchRanker, highlightRanges, matchesBinyan } from '../search';
import type {
  DictionaryData,
  DictionaryLocalization,
  DictionarySection,
  HebrewSpellings,
} from '../types';
import type { Locale } from '../localization/catalogs';

export const VERBS_TOPIC = 'verbs';
export const ALL_TOPICS = 'all';

export const formatHebrewWordList = (data: DictionaryData) => {
  const words = new Set<string>();
  for (const section of data.sections) {
    for (const entry of section.entries) {
      for (const { lexemeId, defaultFormId } of entry.items) {
        const form = data.lexemes[lexemeId].forms.find(({ id }) => id === defaultFormId)!;
        const word = form.variants[0].hebrew
          .normalize('NFD')
          .replace(/[\p{M}?]/gu, '')
          .trim();
        if (word) words.add(word);
      }
    }
  }
  return [...words].join('\n');
};

export const localizeSections = (
  data: DictionaryData,
  text: DictionaryLocalization,
  locale: Locale,
): DictionarySection[] =>
  data.sections.map((section) => ({
    id: section.id,
    ...text.sections[section.id],
    entries: section.entries.map((entry) => {
      const rows = entry.items.flatMap(({ lexemeId }) =>
        data.lexemes[lexemeId].forms.flatMap((form) =>
          form.variants.map((variant, i) => ({
            grammar: form.grammar,
            usage: variant.usage,
            key: [lexemeId, form.id, i].join('/'),
            hebrew: variant.hebrew,
            hebrewWithNiqqud: variant.hebrewWithNiqqud,
            pronunciation: text.lexemes[lexemeId].forms[form.id].pronunciations[i],
            label: grammarLabel(form.grammar, locale, variant.usage),
            gloss: text.lexemes[lexemeId].forms[form.id].gloss,
          })),
        ),
      );
      const first = entry.items[0];
      const defaultRow = rows.find(
        (row) => row.key === [first.lexemeId, first.defaultFormId, 0].join('/'),
      )!;
      return {
        binyan: entry.items.length === 1 ? data.lexemes[first.lexemeId].binyan : undefined,
        root: entry.items.length === 1 ? data.lexemes[first.lexemeId].root : undefined,
        id: entry.id,
        addedAt: entry.addedAt,
        meaning: text.entries[entry.id].meaning,
        rows,
        defaultRow,
      };
    }),
  }));

export const rowFields = (row: DictionarySection['entries'][number]['defaultRow']) => [
  row.hebrew,
  row.hebrewWithNiqqud ?? '',
  row.pronunciation,
  row.gloss ?? '',
];

export const filterSections = (
  sections: DictionarySection[],
  query: string,
  activeTopic: string,
  locale: Locale = 'ru',
  byDate = false,
): DictionarySection[] => {
  const scope = sections.filter(
    (section) => activeTopic === ALL_TOPICS || section.id === activeTopic,
  );
  const rank = createSearchRanker(query, locale);
  if (!rank) return byDate ? groupByDateAdded(scope, locale) : scope;

  const hits = scope
    .flatMap((section) =>
      section.entries.map((entry) => {
        const groups: string[][] = [[], [], [], [entry.meaning]];
        if (entry.binyan && matchesBinyan(entry.binyan, query))
          groups[0].push(entry.binyan, binyanName(entry.binyan, true));
        for (const row of entry.rows)
          rowFields(row).forEach((field, i) => {
            if (field) groups[i].push(field);
          });
        return { entry, section, score: rank(groups) };
      }),
    )
    .filter((hit) => Number.isFinite(hit.score));
  if (!hits.length) return [];

  // Stable sort preserves topic and card order for equal scores and dates.
  hits.sort(
    (a, b) => a.score - b.score || (byDate ? b.entry.addedAt.localeCompare(a.entry.addedAt) : 0),
  );
  const entries = hits.map((hit) => hit.entry);
  const first = hits[0];
  if (byDate && hits.every((hit) => hit.entry.addedAt === first.entry.addedAt))
    return groupByDateAdded([{ ...first.section, entries }], locale);
  if (!byDate && hits.every((hit) => hit.section === first.section))
    return [{ ...first.section, entries }];
  return [{ id: 'search-results', title: '', note: '', entries }];
};

export const groupByDateAdded = (
  sections: DictionarySection[],
  locale: Locale,
): DictionarySection[] => {
  const groups = new Map<string, DictionarySection>();
  for (const section of sections) {
    for (const entry of section.entries) {
      const date = entry.addedAt;
      let group = groups.get(date);
      if (!group) {
        group = { id: date, title: formatGroupDate(date, locale), note: '', entries: [] };
        groups.set(date, group);
      }
      group.entries.push(entry);
    }
  }
  return [...groups.values()].sort((a, b) => b.id.localeCompare(a.id));
};

export const countEntries = (items: DictionarySection[]) =>
  items.reduce((sum, section) => sum + section.entries.length, 0);

export const formatUpdatedDate = (date: string, locale: Locale = 'ru') => {
  if (locale === 'en') return date.replace(/-/g, '/');
  if (locale === 'ru') return date.split('-').reverse().join('.');
  return formatGroupDate(date, locale);
};

export const formatGroupDate = (date: string, locale: Locale = 'ru') =>
  new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : locale, {
    day: 'numeric',
    month: locale === 'es' ? 'numeric' : 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));

export const getEntrySpellings = (entry: HebrewSpellings, query: string, showNiqqud: boolean) => {
  const visible = showNiqqud && entry.hebrewWithNiqqud ? entry.hebrewWithNiqqud : entry.hebrew;
  const alternate = showNiqqud ? entry.hebrew : entry.hebrewWithNiqqud;
  const showAlternate =
    alternate &&
    highlightRanges(alternate, query).length > 0 &&
    highlightRanges(visible, query).length === 0;

  return { visible, alternate: showAlternate ? alternate : undefined };
};
