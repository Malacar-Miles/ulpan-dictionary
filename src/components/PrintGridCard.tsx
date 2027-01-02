import { binyanName } from '../helpers/binyan';
import {
  numbers,
  verbCells,
  verbLabels,
  suffixAgreement,
  suffixColumns,
} from '../helpers/verbForms';
import { useLocale } from '../localization/context';
import { grammarLabel } from '../localization/grammar';
import type { DictionaryEntry, FormRow } from '../types';

type Props = {
  entry: DictionaryEntry;
  pointed: boolean;
  hebrew: (row: FormRow) => string;
};

export const PrintGridCard = ({ entry, pointed, hebrew }: Props) => {
  const { locale, messages } = useLocale();
  const [, singular, plural] = verbLabels[locale];
  const headings = entry.rows.filter((row) =>
    entry.binyan ? row.grammar.kind === 'infinitive' : !suffixAgreement(row),
  );
  const sections = entry.binyan
    ? ['present', 'past', 'future'].flatMap((kind) => {
        const rows = entry.rows.filter((row) => row.grammar.kind === kind);
        if (!rows.length) return [];
        return [
          {
            kind,
            columns: numbers.map((number) => ({
              number,
              cells: Array.from(verbCells(rows, number), ([pronoun, forms]) => ({
                pronoun,
                forms,
              })),
            })),
          },
        ];
      })
    : [{ kind: null, columns: suffixColumns(entry.rows) }];
  const form = (row: FormRow) => (
    <div className="print-grid-form" key={row.key}>
      <div className="print-card-hebrew" lang="he" dir="rtl">
        {hebrew(row)}
      </div>
      <div>{row.pronunciation}</div>
      {row.usage && <div>{grammarLabel({ kind: 'agreement' }, locale, row.usage)}</div>}
      {row.gloss && <div>{row.gloss}</div>}
    </div>
  );
  return (
    <article
      className={'print-card print-grid ' + (entry.binyan ? 'print-verb' : 'print-suffix')}
      data-print-card={entry.id}
      data-columns="2"
      data-expanded="true"
    >
      <div className="print-grid-head">
        <div>
          <strong>{entry.meaning}</strong>
          {(entry.root || entry.binyan) && (
            <div className="print-card-root">
              {entry.root ? (
                <bdi lang="he" dir="rtl">
                  {entry.root}
                </bdi>
              ) : (
                messages.rootUnlisted
              )}
              {entry.binyan && (
                <>
                  {' '}
                  ·{' '}
                  <bdi lang="he" dir="rtl">
                    {binyanName(entry.binyan, pointed)}
                  </bdi>
                </>
              )}
            </div>
          )}
        </div>
        {headings.length > 0 && <div className="print-grid-base">{headings.map(form)}</div>}
      </div>
      {sections.map(({ kind, columns }) => (
        <div key={kind ?? 'suffix'} data-print-tense={kind} data-single={columns.length === 1}>
          <div className="print-grid-title">
            {kind && <strong>{grammarLabel({ kind }, locale)}</strong>}
            {columns.map(({ number, cells }) => (
              <span key={number}>
                {cells.length > 0 && (number === 'singular' ? singular : plural)}
              </span>
            ))}
          </div>
          <div
            className="print-grid-columns"
            style={
              kind
                ? undefined
                : { gridTemplateRows: 'repeat(' + columns[0].cells.length + ', auto)' }
            }
          >
            {columns.map(({ number, cells }) => (
              <div key={number} className="print-grid-column">
                {cells.map((cell, index) => {
                  if (!cell)
                    return (
                      <div className="print-grid-cell" key={index}>
                        —
                      </div>
                    );
                  const { pronoun, forms } = cell;
                  const { gender, person } = forms[0].grammar;
                  const shared = kind && number === 'plural' && person && person > 1 && !gender;
                  return (
                    <div className="print-grid-cell" key={pronoun} data-shared={!!shared}>
                      {kind === 'present' ? (
                        <span>{grammarLabel({ kind: 'agreement', gender }, locale)}</span>
                      ) : (
                        <bdi lang="he" dir="rtl">
                          {pointed ? pronoun : pronoun.replace(/\p{M}/gu, '')}
                        </bdi>
                      )}
                      <div>{forms.map(form)}</div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ))}
    </article>
  );
};
