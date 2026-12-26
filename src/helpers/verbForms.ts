import type { FormRow, Grammar } from '../types';
export const verbLabels = {
  en: ['Tense', 'Singular', 'Plural'],
  es: ['Tiempo', 'Singular', 'Plural'],
  ru: ['Время', 'Ед. число', 'Мн. число'],
};
export const numbers = ['singular', 'plural'] as const;

const subject = ({ number, gender, person }: Grammar) => {
  const plural = number === 'plural';
  const first = plural ? 'אֲנַחְנוּ' : 'אֲנִי';
  const second = plural ? ['אַתֶּם', 'אַתֶּן'] : ['אַתָּה', 'אַתְּ'];
  const third = plural ? ['הֵם', 'הֵן'] : ['הוּא', 'הִיא'];
  const i = gender === 'feminine' ? 1 : 0;
  if (person === 1) return first;
  if (person === 2) return gender ? second[i] : second.join(' / ');
  if (person === 3) return gender ? third[i] : third.join(' / ');
  return [first, second[i], third[i]].join(' / ');
};

export const verbCells = (rows: FormRow[], number: string) => {
  const column = rows.filter((row) => row.grammar.number === number);
  // Variants with the same agreement share a cell.
  const cells = new Map<string, FormRow[]>();
  for (const row of column) {
    const key = subject(row.grammar);
    const cell = cells.get(key) ?? [];
    cell.push(row);
    cells.set(key, cell);
  }
  return cells;
};
