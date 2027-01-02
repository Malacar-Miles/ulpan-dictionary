import type { Agreement, FormRow } from '../types';
export const verbLabels = {
  en: ['Tense', 'Singular', 'Plural'],
  es: ['Tiempo', 'Singular', 'Plural'],
  ru: ['Время', 'Ед. число', 'Мн. число'],
};
export const numbers = ['singular', 'plural'] as const;

const pronounFor = ({ number, gender, person }: Agreement) => {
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
    const key = pronounFor(row.grammar);
    const cell = cells.get(key) ?? [];
    cell.push(row);
    cells.set(key, cell);
  }
  return cells;
};

// The suffix agrees with the owner, complement or object, not the base noun.
export const suffixAgreement = ({ grammar }: FormRow) => {
  // Possession phrases such as יש לי carry the suffix on the preposition.
  if (grammar.kind !== 'suffix' && !(grammar.kind === 'phrase' && grammar.possessor)) return;
  const agreement = grammar.possessor ?? grammar.complement ?? grammar.object;
  if (agreement?.person && (agreement.number === 'singular' || agreement.number === 'plural'))
    return { ...agreement, person: agreement.person };
};

export const suffixColumns = (rows: FormRow[]) => {
  const columns = numbers.map((number) => ({
    number,
    cells: new Map<number, { pronoun: string; forms: FormRow[] }>(),
  }));
  const slots = new Set<number>();
  for (const row of rows) {
    const agreement = suffixAgreement(row);
    if (!agreement) continue;
    const column = columns[agreement.number === 'singular' ? 0 : 1];
    // Pair the same person across columns, masculine before feminine.
    const slot = agreement.person * 2 + (agreement.gender === 'feminine' ? 1 : 0);
    slots.add(slot);
    const cell = column.cells.get(slot);
    if (cell) cell.forms.push(row);
    else column.cells.set(slot, { pronoun: pronounFor(agreement), forms: [row] });
  }
  const order = [...slots].sort((a, b) => a - b);
  return columns
    .filter((column) => column.cells.size)
    .map(({ number, cells }) => ({
      number,
      cells: order.map((slot) => cells.get(slot)),
    }));
};
