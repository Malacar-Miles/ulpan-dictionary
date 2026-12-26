import type { Locale } from './localization/catalogs';

export type HebrewSpellings = { hebrew: string; hebrewWithNiqqud?: string };
export type Agreement = { person?: number; number?: string; gender?: string };
export type Grammar = Agreement & {
  kind: string;
  state?: string;
  possessor?: Agreement;
  complement?: Agreement;
  addressee?: Agreement;
  object?: Agreement;
};
export type Tense = 'present' | 'past';
export type CardChoice = { expanded: boolean; tense?: Tense };
export type FormRow = HebrewSpellings & {
  grammar: Grammar;
  key: string;
  pronunciation: string;
  usage?: string;
  label: string;
  gloss?: string;
};
export type DictionaryEntry = {
  id: string;
  addedAt: string;
  meaning: string;
  binyan?: string;
  root?: string | null;
  rows: FormRow[];
  defaultRow: FormRow;
};
export type DictionarySection = {
  id: string;
  title: string;
  note: string;
  entries: DictionaryEntry[];
};
export type DictionaryData = {
  schemaVersion: number;
  updatedAt: string;
  lexemes: Record<
    string,
    {
      lemma: string;
      partOfSpeech: string;
      root?: string | null;
      binyan?: string;
      forms: {
        id: string;
        grammar: Grammar;
        variants: (HebrewSpellings & { usage?: string })[];
      }[];
    }
  >;
  sections: {
    id: string;
    entries: {
      id: string;
      addedAt: string;
      items: { lexemeId: string; defaultFormId: string }[];
    }[];
  }[];
};
export type BinyanFilter = {
  options: string[];
  value: string | null;
  onChange: (value: string | null) => void;
};
export type Topic = { id: string; title: string };

export type DictionaryLocalization = {
  schemaVersion: number;
  locale: Locale;
  intro: string;
  sections: Record<string, { title: string; note: string }>;
  entries: Record<string, { meaning: string }>;
  lexemes: Record<string, { forms: Record<string, { pronunciations: string[]; gloss?: string }> }>;
};
export type LoadedDictionary = {
  core: DictionaryData;
  localization: DictionaryLocalization;
  sections: DictionarySection[];
};
