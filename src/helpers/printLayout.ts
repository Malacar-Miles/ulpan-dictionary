import { suffixAgreement } from './verbForms';
import type { DictionaryEntry } from '../types';

export const usesPrintGrid = (entry: DictionaryEntry) =>
  !!entry.binyan || entry.rows.some(suffixAgreement);

export const printCardSpan = (entry: DictionaryEntry, expanded: boolean) =>
  expanded && (usesPrintGrid(entry) || entry.rows.length > 5) ? 2 : 1;

export const printFormColumns = (entry: DictionaryEntry, expanded: boolean) => {
  if (!expanded) return [[entry.defaultRow]];
  if (printCardSpan(entry, expanded) === 1) return [entry.rows];
  const middle = Math.ceil(entry.rows.length / 2);
  return [entry.rows.slice(0, middle), entry.rows.slice(middle)];
};

export const buildPrintRows = (entries: DictionaryEntry[], expanded: boolean) => {
  const verbs: DictionaryEntry[] = [];
  const suffixes: DictionaryEntry[] = [];
  const pending: DictionaryEntry[] = [];
  for (const entry of entries) {
    if (entry.binyan) verbs.push(entry);
    else if (expanded && usesPrintGrid(entry)) suffixes.push(entry);
    else pending.push(entry);
  }
  // Estimate ordinary card height from the number of forms per column.
  if (expanded)
    pending.sort(
      (a, b) =>
        Math.ceil(b.rows.length / printCardSpan(b, true)) -
        Math.ceil(a.rows.length / printCardSpan(a, true)),
    );
  const rows: DictionaryEntry[][] = [];
  // Expanded grid rows have four slots. Each verb occupies one half.
  // Compact cards keep the usual five slots, with verbs first.
  if (expanded && (verbs.length + suffixes.length) % 2 === 1) {
    // Prefer a full half over stranding a single beside the last grid.
    const wide = pending.findIndex((entry) => printCardSpan(entry, true) === 2);
    if (wide > 0) pending.unshift(...pending.splice(wide, 1));
  }
  pending.unshift(...verbs, ...suffixes);
  while (pending.length) {
    const row: DictionaryEntry[] = [];
    let remaining = expanded && usesPrintGrid(pending[0]) ? 4 : 5;
    while (remaining) {
      // Fill a final single slot from later in the list; never split a wide card.
      const next = pending.findIndex((entry) => printCardSpan(entry, expanded) <= remaining);
      if (next === -1) break;
      const [entry] = pending.splice(next, 1);
      row.push(entry);
      remaining -= printCardSpan(entry, expanded);
    }
    rows.push(row);
  }
  return rows;
};
