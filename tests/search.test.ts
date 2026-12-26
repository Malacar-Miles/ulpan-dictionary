import { describe, expect, it } from 'vitest';
import { createSearchRanker, highlightRanges, matches, searchable } from '../src/search';
import { ALL_TOPICS, filterSections, getEntrySpellings } from '../src/helpers/dictionary';

describe('dictionary search', () => {
  it('ignores Russian hard signs without splitting words or highlights', () => {
    const word = 'лифъами́м';
    expect(highlightRanges(word, 'лифамим')).toEqual([{ start: 0, end: word.length }]);
    expect(matches(['лифамим'], 'ЛИФЪАМИМ')).toBe(true);
    expect(matches([word], 'лифамим', 'en')).toBe(false);
    const rank = createSearchRanker('амим', 'ru')!;
    expect(rank([[word]])).toBeGreaterThan(rank([['лиф амим']]));
  });
  it('matches English respelling without alternate transliteration aliases', () => {
    expect(matches(['shah-LOHM'], 'shahlohm', 'en')).toBe(true);
    expect(matches(['shah-LOHM'], 'shalom', 'en')).toBe(false);
    expect(matches(['shah-LOHM'], 'х', 'en')).toBe(false);
  });
  it('normalizes accents, niqqud, punctuation, case, spaces, and transcription variants', () => {
    expect(searchable(' H, ё Э! שָׁלוֹם ').value).toBe('хееשלום');
    expect(matches(['тода́'], 'ТОДА')).toBe(true);
    expect(matches(['hэ́'], 'хе')).toBe(true);
    expect(matches(['בית ספר'], 'ביתספר')).toBe(true);
    expect(matches(['שלום'], 'שָׁלוֹם')).toBe(true);
  });

  it('matches all query words across fields and accepts an empty query', () => {
    expect(matches(['שלום', 'привет'], 'שלום привет')).toBe(true);
    expect(matches(['שלום', 'привет'], 'שלום пока')).toBe(false);
    expect(matches(['שלום'], '?!')).toBe(true);
  });

  it('highlights original letters together with their combining marks', () => {
    expect(highlightRanges('שָׁלוֹם', 'שלום')).toEqual([{ start: 0, end: 7 }]);
    expect(highlightRanges('тода́', 'да')).toEqual([{ start: 2, end: 5 }]);
    expect(highlightRanges('ab ab', 'ab')).toEqual([
      { start: 0, end: 2 },
      { start: 3, end: 5 },
    ]);
    expect(highlightRanges('abc', '?!')).toEqual([]);
  });

  it('shows a hidden spelling only when it is the matching spelling', () => {
    const entry = { hebrew: 'אמא', hebrewWithNiqqud: 'אִמָּא', pronunciation: '', meaning: '' };
    expect(getEntrySpellings(entry, 'אמא', true).alternate).toBeUndefined();
    const differentSpelling = { ...entry, hebrew: 'אימא' };
    expect(getEntrySpellings(differentSpelling, 'אימא', true).alternate).toBe('אימא');
    expect(getEntrySpellings(differentSpelling, 'אמא', false).alternate).toBe('אִמָּא');
    expect(getEntrySpellings({ ...entry, hebrewWithNiqqud: undefined }, '', true).visible).toBe(
      'אמא',
    );
  });

  it('finds and highlights pointed -ayim endings with either one or two yods', () => {
    const entry = { hebrew: 'מוחרתיים', hebrewWithNiqqud: 'מָחֳרָתַיִם' };
    for (const query of ['מחרתים', 'מחרתיים']) {
      expect(matches(Object.values(entry), query)).toBe(true);
      expect(highlightRanges(entry.hebrewWithNiqqud, query)).toEqual([
        { start: 0, end: entry.hebrewWithNiqqud.length },
      ]);
      expect(getEntrySpellings(entry, query, false).alternate).toBe(entry.hebrewWithNiqqud);
    }
    expect(matches(['סְפָרִים'], 'ספריים')).toBe(false);
  });
});

it('normalizes Spanish accents without conflating ñ/n or h/ch', () => {
  expect(matches(['canción'], 'cancion', 'es')).toBe(true);
  expect(matches(['cancio\u0301n'], 'CANCIÓN', 'es')).toBe(true);
  expect(matches(['año'], 'ano', 'es')).toBe(false);
  expect(matches(['an\u0303o'], 'año', 'es')).toBe(true);
  expect(matches(['año'], 'an\u0303o', 'es')).toBe(true);
  expect(matches(['holéch'], 'holech', 'es')).toBe(true);
  expect(matches(['h'], 'ch', 'es')).toBe(false);
  expect(matches(['h'], 'х', 'es')).toBe(false);
  expect(highlightRanges('canción', 'cancion', 'es')).toEqual([{ start: 0, end: 7 }]);
  expect(highlightRanges('cancio\u0301n', 'cancion', 'es')).toEqual([{ start: 0, end: 8 }]);
  expect(highlightRanges('an\u0303o', 'año', 'es')).toEqual([{ start: 0, end: 4 }]);
  expect(highlightRanges('שָׁלוֹם', 'שלום', 'es')).toEqual([{ start: 0, end: 7 }]);
});

describe('ranked dictionary results', () => {
  const card = (
    id: string,
    addedAt: string,
    hebrew: string,
    hebrewWithNiqqud = '',
    pronunciation = '',
    meaning = '',
  ) => {
    const row = {
      grammar: { kind: 'fixed' },
      key: id,
      label: '',
      hebrew,
      hebrewWithNiqqud,
      pronunciation,
    };
    return { id, addedAt, meaning, rows: [row], defaultRow: row };
  };
  const old = '2026-01-01',
    recent = '2026-02-01';
  const sections = [
    {
      id: 'a',
      title: 'A',
      note: '',
      entries: [
        card('partial', recent, 'שלום'),
        card('meaning', recent, 'א', '', '', 'один, שם!'),
        card('old', old, 'שם'),
      ],
    },
    {
      id: 'b',
      title: 'B',
      note: '',
      entries: [
        card('pointed', recent, 'ב', 'שֵׁם'),
        card('new', recent, 'שם'),
        card('phrase', recent, 'שם טוב'),
        card('substring', recent, 'משם'),
      ],
    },
  ];
  it('sorts across topics and uses the selected grouping only for ties', () => {
    const results = (byDate: boolean) => filterSections(sections, 'שם', ALL_TOPICS, 'ru', byDate);
    expect(results(false).map((section) => section.title)).toEqual(['']);
    expect(results(false)[0].entries.map((e) => e.id)).toEqual([
      'old',
      'new',
      'pointed',
      'phrase',
      'meaning',
      'substring',
    ]);
    expect(results(true)[0].entries.map((e) => e.id)).toEqual([
      'new',
      'old',
      'pointed',
      'phrase',
      'meaning',
      'substring',
    ]);
    expect(filterSections(sections, 'שם', 'a')[0].title).toBe('A');
    expect(filterSections(sections, '?!', ALL_TOPICS)).toEqual(sections);
  });
  it.each([
    ['ru', 'коль', 'коль', 'коль йом'],
    ['es', 'si', 'sí', 'sí claro'],
    ['en', 'every day', 'Every day', 'every day here'],
  ] as const)('prefers a complete field in %s', (locale, query, exact, phrase) => {
    const rank = createSearchRanker(query, locale)!;
    expect(rank([[], [exact]])).toBeLessThan(rank([[phrase], []]));
  });
  it('prioritizes complete words, including later occurrences, then transcription', () => {
    const rank = createSearchRanker('si', 'es')!;
    expect(rank([[], [], ['sí'], []])).toBeLessThan(rank([[], [], [], ['silla, sí']]));
    expect(rank([[], [], [], ['silla, sí']])).toBeLessThan(rank([[], [], ['silla'], []]));
  });
});
