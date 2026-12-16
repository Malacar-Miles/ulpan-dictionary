import { binyanName } from '../helpers/binyan';
import { useCallback, useDeferredValue, useMemo, useState, type ChangeEvent } from 'react';
import { useDictionaryData } from './useDictionaryData';
import type { DictionarySection } from '../types';
import {
  ALL_TOPICS,
  VERBS_TOPIC,
  filterSections,
  countEntries,
  formatHebrewWordList,
  formatUpdatedDate,
} from '../helpers/dictionary';
import { useLocale } from '../localization/context';
import { useNiqqudPreference } from './useNiqqudPreference';

const emptySections: DictionarySection[] = [];

export const useDictionary = () => {
  const { locale, messages } = useLocale();
  const { snapshot, retry } = useDictionaryData(locale);
  const data = snapshot.status === 'ready' ? snapshot.data : undefined;
  const core = data?.core;
  const sections = data?.sections ?? emptySections;
  const hebrewWordList = useMemo(() => (core ? formatHebrewWordList(core) : ''), [core]);
  const { showNiqqud, setShowNiqqud } = useNiqqudPreference();
  const [query, setQuery] = useState('');
  const resultsQuery = useDeferredValue(query);
  const [selectedTopic, setSelectedTopic] = useState(ALL_TOPICS);
  const [byDate, setByDate] = useState(false);
  const activeTopic = byDate ? null : selectedTopic;
  const [binyan, setBinyan] = useState<string | null>(null);
  const binyanOptions = useMemo(() => {
    const verbs = sections.find((section) => section.id === VERBS_TOPIC);
    return [...new Set(verbs?.entries.flatMap((entry) => (entry.binyan ? [entry.binyan] : [])))];
  }, [sections]);
  const setActiveTopic = (topic: string | null) => {
    if (topic !== VERBS_TOPIC) setBinyan(null);
    setByDate(topic === null);
    if (topic !== null) setSelectedTopic(topic);
  };
  const { results, showFallbackNotice } = useMemo(() => {
    const scope = binyan
      ? sections
          .filter((section) => section.id === VERBS_TOPIC)
          .map((section) => ({
            ...section,
            entries: section.entries.filter((entry) => entry.binyan === binyan),
          }))
      : sections;
    const matches = filterSections(
      scope,
      resultsQuery,
      activeTopic ?? ALL_TOPICS,
      locale,
      activeTopic === null,
    );

    if (
      activeTopic === null ||
      matches.length ||
      activeTopic === ALL_TOPICS ||
      !resultsQuery.trim()
    ) {
      return { results: matches, showFallbackNotice: false };
    }
    const allMatches = filterSections(sections, resultsQuery, ALL_TOPICS, locale);
    return { results: allMatches, showFallbackNotice: allMatches.length > 0 };
  }, [sections, resultsQuery, activeTopic, locale, binyan]);
  const clearQuery = useCallback(() => setQuery(''), []);
  const changeQuery = (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value);
  const changeNiqqud = (event: ChangeEvent<HTMLInputElement>) =>
    setShowNiqqud(event.target.checked);

  return {
    loading: snapshot.status === 'loading',
    error: snapshot.status === 'error',
    retry,
    query,
    resultsQuery,
    activeTopic,
    selectedTopic,
    binyanFilter: { options: binyanOptions, value: binyan, onChange: setBinyan },
    filterKey: binyan ? `${activeTopic}/${binyan}` : activeTopic,
    showFallbackNotice,
    showNiqqud,
    results,
    sections,
    hebrewWordList,
    changeQuery,
    clearQuery,
    changeNiqqud,
    setActiveTopic,
    topics: [
      { id: ALL_TOPICS, title: messages.allTopics },
      ...sections.map(({ id, title }) => ({ id, title })),
    ],
    count: countEntries(results),
    total: countEntries(sections),
    updated: data ? formatUpdatedDate(data.core.updatedAt, locale) : '',
    intro: data?.localization.intro ?? '',
    resultsTitle:
      activeTopic === null
        ? messages.byDateAdded
        : showFallbackNotice || activeTopic === ALL_TOPICS
          ? messages.allWords
          : (sections.find((section) => section.id === activeTopic)?.title ?? messages.allWords) +
            (binyan ? ' · ' + binyanName(binyan, showNiqqud) : ''),
  };
};
