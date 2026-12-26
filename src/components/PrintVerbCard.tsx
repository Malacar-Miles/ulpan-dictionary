import { binyanName } from '../helpers/binyan';
import { numbers, verbCells, verbLabels } from '../helpers/verbForms';
import { useLocale } from '../localization/context';
import { grammarLabel } from '../localization/grammar';
import type { DictionaryEntry, FormRow } from '../types';

type Props = {
  entry: DictionaryEntry;
  pointed: boolean;
  hebrew: (row: FormRow) => string;
};

export const PrintVerbCard = ({ entry, pointed, hebrew }: Props) => {
  const { locale, messages } = useLocale();
  const [, singular, plural] = verbLabels[locale];
  const form = (row: FormRow) => (
    <div className="print-verb-form" key={row.key}>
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
      className="print-card print-verb"
      data-print-card={entry.id}
      data-columns="2"
      data-expanded="true"
    >
      <div className="print-verb-head">
        <div>
          <strong>{entry.meaning}</strong>
          <div className="print-card-root">
            {entry.root ? (
              <bdi lang="he" dir="rtl">
                {entry.root}
              </bdi>
            ) : (
              messages.rootUnlisted
            )}
            {' · '}
            <bdi lang="he" dir="rtl">
              {binyanName(entry.binyan!, pointed)}
            </bdi>
          </div>
        </div>
        {entry.rows.filter((row) => row.grammar.kind === 'infinitive').map(form)}
      </div>
      {['present', 'past', 'future'].map((kind) => {
        const rows = entry.rows.filter((row) => row.grammar.kind === kind);
        if (!rows.length) return null;
        const columns = numbers.map((number) => verbCells(rows, number));
        return (
          <div key={kind} data-print-tense={kind}>
            <div className="print-verb-title">
              <strong>{grammarLabel({ kind }, locale)}</strong>
              <span>{columns[0].size > 0 && singular}</span>
              <span>{columns[1].size > 0 && plural}</span>
            </div>
            <div className="print-verb-columns">
              {columns.map((cells, i) => (
                <div key={numbers[i]} className="print-verb-column">
                  {Array.from(cells, ([subject, forms]) => {
                    const { gender, person } = forms[0].grammar;
                    const shared = i === 1 && person && person > 1 && !gender;
                    return (
                      <div key={subject} className="print-verb-cell" data-shared={!!shared}>
                        {kind === 'present' ? (
                          <span>{grammarLabel({ kind: 'agreement', gender }, locale)}</span>
                        ) : (
                          <bdi lang="he" dir="rtl">
                            {pointed ? subject : subject.replace(/\p{M}/gu, '')}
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
        );
      })}
    </article>
  );
};
