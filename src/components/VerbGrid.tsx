import {
  numbers,
  verbCells,
  verbLabels,
  suffixAgreement,
  suffixColumns,
} from '../helpers/verbForms';
import { useId, type ReactNode } from 'react';
import { rowFields } from '../helpers/dictionary';
import { useLocale } from '../localization/context';
import { grammarLabel } from '../localization/grammar';
import { createSearchRanker, highlightRanges } from '../search';
import type { DictionaryEntry, FormRow, Tense } from '../types';
import { Highlight } from './Highlight';
import styles from './VerbGrid.module.css';

const tenses = ['present', 'past'] as const;

type GridProps = {
  entry: DictionaryEntry;
  query: string;
  pointed: boolean;
  hebrew: (row: FormRow) => ReactNode;
  translate: (content: ReactNode) => ReactNode;
};

type Props = GridProps & {
  tense?: Tense;
  choose: (tense: Tense) => void;
};

const Reading = ({ row, query }: { row: FormRow; query: string }) => (
  <span className={styles.reading}>
    <Highlight text={row.pronunciation} query={query} />
  </span>
);

const Heading = ({ row, grid }: { row: FormRow; grid: GridProps }) => (
  <div className={styles.heading}>
    <div>
      {row.label}
      <Reading row={row} query={grid.query} />
      {row.gloss && grid.translate(<Highlight text={row.gloss} query={grid.query} />)}
    </div>
    <div>{grid.hebrew(row)}</div>
  </div>
);

const Cell = ({ forms, pronoun, grid }: { forms: FormRow[]; pronoun: string; grid: GridProps }) => {
  const { locale } = useLocale();
  const { pointed, query, hebrew, translate } = grid;
  return (
    <div className={styles.cell}>
      {forms.map((row) => (
        <div key={row.key}>
          <div dir="rtl" className={styles.pair}>
            <bdi lang="he">{pointed ? pronoun : pronoun.replace(/\p{M}/gu, '')}</bdi>
            <div dir="ltr">{hebrew(row)}</div>
          </div>
          <Reading row={row} query={query} />
          {row.usage && translate(grammarLabel({ kind: 'agreement' }, locale, row.usage))}
          {row.gloss && translate(<Highlight text={row.gloss} query={query} />)}
        </div>
      ))}
    </div>
  );
};

export const SuffixGrid = (grid: GridProps) => {
  const { locale } = useLocale();
  const { rows } = grid.entry;
  const columns = suffixColumns(rows);
  return (
    <div className={styles.verb}>
      {rows
        .filter((row) => !suffixAgreement(row))
        .map((row) => (
          <Heading key={row.key} row={row} grid={grid} />
        ))}
      <div className={styles.columns} data-single={columns.length === 1}>
        {columns.map(({ number }) => (
          <span key={number}>{verbLabels[locale][number === 'singular' ? 1 : 2]}</span>
        ))}
      </div>
      <div
        className={styles.panel}
        data-single={columns.length === 1}
        data-suffix-grid=""
        style={{ gridTemplateRows: 'repeat(' + columns[0].cells.length + ', auto)' }}
      >
        {columns.map(({ number, cells }) => (
          <div className={styles.column} key={number}>
            {cells.map((cell, index) =>
              cell ? (
                <Cell key={cell.pronoun} {...cell} grid={grid} />
              ) : (
                <div key={index} className={styles.cell} aria-hidden="true">
                  —
                </div>
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const VerbGrid = (grid: Props) => {
  const { entry, query, tense, choose } = grid;
  const id = useId();
  const { locale } = useLocale();
  const [label, singular, plural] = verbLabels[locale];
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
  const base = entry.defaultRow;
  return (
    <div className={styles.verb}>
      <Heading row={base} grid={grid} />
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
              const cells = verbCells(groups[t], number);
              return (
                <div className={styles.column} key={number}>
                  {Array.from(cells, ([pronoun, forms]) => (
                    <Cell key={pronoun} forms={forms} grid={grid} pronoun={pronoun} />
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
