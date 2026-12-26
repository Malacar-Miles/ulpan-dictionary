import { useId, type ReactNode } from 'react';
import { rowFields } from '../helpers/dictionary';
import { useLocale } from '../localization/context';
import { grammarLabel } from '../localization/grammar';
import { createSearchRanker, highlightRanges } from '../search';
import type { DictionaryEntry, FormRow, Grammar, Tense } from '../types';
import { Highlight } from './Highlight';
import styles from './VerbGrid.module.css';

const labels = {
  en: ['Tense', 'Singular', 'Plural'],
  es: ['Tiempo', 'Singular', 'Plural'],
  ru: ['Время', 'Ед. число', 'Мн. число'],
};
const tenses = ['present', 'past'] as const;
const numbers = ['singular', 'plural'] as const;

const subject = ({ number, gender, person }: Grammar) => {
  const plural = number === 'plural';
  const first = plural ? 'אֲנַחְנוּ' : 'אֲנִי';
  const second = plural ? ['אַתֶּם', 'אַתֶּן'] : ['אַתָּה', 'אַתְּ'];
  const third = plural ? ['הֵם', 'הֵן'] : ['הוּא', 'הִיא'];
  const i = gender === 'feminine' ? 1 : 0;
  if (person === 1) return first;
  if (person === 2) return second[i];
  if (person === 3) return gender ? third[i] : third.join(' / ');
  return [first, second[i], third[i]].join(' / ');
};

type Props = {
  entry: DictionaryEntry;
  query: string;
  pointed: boolean;
  hebrew: (row: FormRow) => ReactNode;
  translate: (content: ReactNode) => ReactNode;
  tense?: Tense;
  choose: (tense: Tense) => void;
};

export const VerbGrid = ({ entry, query, pointed, hebrew, translate, tense, choose }: Props) => {
  const id = useId();
  const { locale } = useLocale();
  const [label, singular, plural] = labels[locale];
  const rows = entry.rows;
  const groups = {
    present: rows.filter((r) => r.grammar.kind === 'present'),
    past: rows.filter((r) => r.grammar.kind === 'past'),
  };
  const available = tenses.filter((t) => groups[t].length);
  const rank = createSearchRanker(query, locale);
  const score = (t: Tense) => {
    if (!rank) return Infinity;
    return Math.min(
      ...groups[t].map((row) => {
        const fields = rowFields(row);
        const exact = rank([fields]);
        if (Number.isFinite(exact)) return exact;
        // A multi-word query can also match across an entry's fields.
        return fields.some((f) => highlightRanges(f, query, locale).length)
          ? Number.MAX_SAFE_INTEGER
          : Infinity;
      }),
    );
  };
  const active =
    tense ?? (!groups.present.length || score('past') < score('present') ? 'past' : 'present');
  const reading = (row: FormRow) => (
    <span className={styles.reading}>
      <Highlight text={row.pronunciation} query={query} />
    </span>
  );
  const base = entry.defaultRow;
  return (
    <div className={styles.verb}>
      <div className={styles.heading}>
        <div>
          {translate(base.label)}
          {reading(base)}
        </div>
        <div>{hebrew(base)}</div>
      </div>
      <div role="tablist" aria-label={label} className={styles.tabs}>
        {tenses.map((t) => (
          <button
            type="button"
            key={t}
            role="tab"
            id={id + t}
            aria-selected={active === t}
            disabled={!groups[t].length}
            aria-controls={groups[t].length ? id + t + '-panel' : undefined}
            tabIndex={active === t ? 0 : -1}
            onClick={() => choose(t)}
            onKeyDown={(event) => {
              const key = event.key;
              if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(key)) return;
              event.preventDefault();
              const next =
                key === 'Home'
                  ? available[0]
                  : key === 'End'
                    ? available[available.length - 1]
                    : (available.find((other) => other !== t) ?? t);
              choose(next);
              document.getElementById(id + next)?.focus();
            }}
          >
            {grammarLabel({ kind: t }, locale)}
          </button>
        ))}
        <button type="button" role="tab" aria-selected={false} disabled>
          {grammarLabel({ kind: 'future' }, locale)}
        </button>
      </div>
      <div className={styles.columns}>
        <span>{singular}</span>
        <span>{plural}</span>
      </div>
      <div className={styles.stack}>
        {available.map((t) => (
          <div
            key={t}
            role="tabpanel"
            tabIndex={active === t ? 0 : -1}
            id={id + t + '-panel'}
            aria-labelledby={id + t}
            aria-hidden={active !== t}
            inert={active !== t}
            className={styles.panel}
            data-tense={t}
          >
            {numbers.map((number) => {
              const column = groups[t].filter((row) => row.grammar.number === number);
              // Variants with the same agreement share a cell.
              const cells = new Map<string, FormRow[]>();
              for (const row of column) {
                const key = subject(row.grammar);
                const cell = cells.get(key) ?? [];
                cell.push(row);
                cells.set(key, cell);
              }
              return (
                <div className={styles.column} key={number}>
                  {Array.from(cells, ([pronoun, forms]) => (
                    <div key={pronoun} className={styles.cell}>
                      {forms.map((row) => (
                        <div key={row.key}>
                          <div dir="rtl" className={styles.pair}>
                            <bdi lang="he">
                              {pointed ? pronoun : pronoun.replace(/\p{M}/gu, '')}
                            </bdi>
                            <div dir="ltr">{hebrew(row)}</div>
                          </div>
                          {reading(row)}
                          {row.usage &&
                            translate(grammarLabel({ kind: 'agreement' }, locale, row.usage))}
                          {row.gloss && translate(<Highlight text={row.gloss} query={query} />)}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
