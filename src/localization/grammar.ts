import type { Agreement, Grammar } from '../types';
import type { Locale } from './catalogs';

const labels: Record<string, [string, string, string]> = {
  abbreviation: ['Сокращение', 'Abreviatura', 'Abbreviation'],
  fixed: ['Устойчивое выражение / слово', 'Expresión o palabra fija', 'Fixed expression or word'],
  noun: ['Сущ.', 'Sust.', 'Noun'],
  present: ['Наст. вр.', 'Presente', 'Present'],
  past: ['Прош. вр.', 'Pasado', 'Past'],
  future: ['Буд. вр.', 'Futuro', 'Future'],
  imperative: ['Повелит.', 'Imperativo', 'Imperative'],
  infinitive: ['Инфинитив', 'Infinitivo', 'Infinitive'],
  passiveParticiple: ['Страд. причастие', 'Participio pasivo', 'Passive participle'],
  construct: ['Сопряжённая форма', 'Estado constructo', 'Construct'],
  absolute: ['Самостоятельная форма', 'Forma independiente', 'Absolute'],
  question: ['Вопрос', 'Pregunta', 'Question'],
  suffix: ['С местоименным суффиксом', 'Con sufijo pronominal', 'With pronominal suffix'],
  phrase: ['Выражение', 'Expresión', 'Phrase'],
  agreement: ['', '', ''],
  pronoun: ['Местоимение', 'Pronombre', 'Pronoun'],
  preposition: ['Предлог', 'Preposición', 'Preposition'],
  conjunction: ['Союз', 'Conjunción', 'Conjunction'],
  adverb: ['Наречие', 'Adverbio', 'Adverb'],
  masculine: ['м. р.', 'masc.', 'masc.'],
  feminine: ['ж. р.', 'fem.', 'fem.'],
  singular: ['ед. ч.', 'sing.', 'sing.'],
  plural: ['мн. ч.', 'pl.', 'pl.'],
  dual: ['дв. ч.', 'dual', 'dual'],
  possessor: ['владелец', 'poseedor', 'possessor'],
  complement: ['дополнение', 'complemento', 'complement'],
  addressee: ['адресат', 'destinatario', 'addressee'],
  object: ['объект', 'objeto', 'object'],
  colloquial: ['разг.', 'coloquial', 'informal'],
};
export const grammarLabel = (grammar: Grammar, locale: Locale, usage?: string) => {
  const label = (key?: string) =>
    key ? labels[key][locale === 'ru' ? 0 : locale === 'es' ? 1 : 2] : '';
  const agreement = (a: Agreement) =>
    [
      a.person &&
        (locale === 'ru'
          ? a.person + '-е л.'
          : locale === 'es'
            ? a.person + '.ª pers.'
            : ['', '1st', '2nd', '3rd'][Number(a.person)] + ' person'),
      label(a.gender),
      label(a.number),
    ]
      .filter(Boolean)
      .join(' ');
  const parts = [label(grammar.kind), agreement(grammar), label(grammar.state)];
  for (const role of ['possessor', 'complement', 'addressee', 'object'] as const) {
    const participant = grammar[role];
    if (participant) parts.push(label(role) + ' · ' + agreement(participant));
  }
  return [...parts, label(usage)].filter(Boolean).join(' · ');
};
