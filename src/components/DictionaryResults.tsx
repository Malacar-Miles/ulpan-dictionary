import styles from './DictionaryResults.module.css';
import type { PrintSelectionProps } from '../hooks/usePrintSelection';
import { memo, useCallback, useState } from 'react';
import { VIRTUALIZE_RESULTS } from '../config';
import { useLocale } from '../localization/context';
import { copyWithClipboardEvent } from '../helpers/clipboard';
import type { DictionarySection as Section } from '../types';
import { VirtualDictionarySections } from './VirtualDictionarySections';
import { DictionarySections } from './DictionarySection';
import { EmptyResults } from './EmptyResults';
import { IconButton } from './IconButton';
type DictionaryResultsProps = {
  showFallbackNotice: boolean;
  total: number;
  updated: string;
  hebrewWordList: string;
  onToast: (message: string) => void;
  title: string;
  count: number;
  sections: Section[];
  query: string;
  activeTopic: string | null;
  showNiqqud: boolean;
  onReset: () => void;
} & PrintSelectionProps;
export const DictionaryResults = memo(
  ({
    showFallbackNotice,
    total,
    updated,
    hebrewWordList,
    onToast,
    title,
    count,
    sections,
    query,
    activeTopic,
    showNiqqud,
    onReset,
    selectedIds,
    onToggleCard,
    onToggleSection,
  }: DictionaryResultsProps) => {
    const Sections = VIRTUALIZE_RESULTS ? VirtualDictionarySections : DictionarySections;
    const { messages } = useLocale();
    const [copying, setCopying] = useState(false);
    const copyWords = async () => {
      if (copying) return;
      setCopying(true);
      let copied = true;
      try {
        await navigator.clipboard.writeText(hebrewWordList);
      } catch {
        copied = copyWithClipboardEvent(hebrewWordList);
      }
      setCopying(false);
      onToast(copied ? messages.hebrewWordsCopied : messages.hebrewWordsCopyUnconfirmed);
    };
    const [expansion, setExpansion] = useState(() => ({
      query,
      activeTopic,
      choices: new Map<string, boolean>(),
    }));
    // Keep choices above virtual rows, but discard them on search or tab changes.
    if (expansion.query !== query || expansion.activeTopic !== activeTopic) {
      setExpansion({ query, activeTopic, choices: new Map() });
    }
    const onCardExpandedChange = useCallback((id: string, expanded: boolean) => {
      setExpansion((current) => ({
        ...current,
        choices: new Map(current.choices).set(id, expanded),
      }));
    }, []);
    return (
      <>
        {showFallbackNotice && (
          <p className={styles['search-fallback-notice']} role="status">
            {messages.searchFallbackNotice}
          </p>
        )}
        <div className={styles['results-meta']}>
          <p className={styles['eyebrow']}>
            <span></span> {messages.dictionary}
          </p>
          <span className={styles['records-caption']}>{messages.records(total, updated)}</span>
          <IconButton
            className={styles['copy-button']}
            disabled={!hebrewWordList}
            aria-label={messages.copyHebrewWords}
            aria-disabled={copying || undefined}
            title={messages.copyHebrewWords}
            onClick={copyWords}
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="8" y="8" width="12" height="13" rx="2" />
              <path d="M6 16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" />
            </svg>
          </IconButton>
        </div>
        <div className={styles['results-head']}>
          <h2>{title}</h2>
          <p aria-live="polite">
            {messages.found} <strong>{count}</strong>
          </p>
        </div>
        {sections.length ? (
          <Sections
            sections={sections}
            selectedIds={selectedIds}
            onToggleCard={onToggleCard}
            onToggleSection={onToggleSection}
            query={query}
            showNiqqud={showNiqqud}
            cardChoices={expansion.choices}
            onCardExpandedChange={onCardExpandedChange}
          />
        ) : (
          <EmptyResults onReset={onReset} />
        )}
      </>
    );
  },
);
