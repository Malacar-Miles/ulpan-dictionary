import layoutStyles from '../Layout.module.css';
import styles from './DictionaryControls.module.css';
import { PrintSelectionBar } from './PrintSelectionBar';
import { DisplayControls } from './DisplayControls';
import type { Topic, BinyanFilter } from '../types';
import type { ChangeEventHandler, PointerEventHandler, RefObject } from 'react';
import { SearchField } from './SearchField';
import { TopicFilters } from './TopicFilters';
import { ALL_TOPICS } from '../helpers/dictionary';

type DictionaryControlsProps = {
  disabled: boolean;
  printCount: number;
  onPrint: () => void;
  onClearSelection: () => void;
  controlsRef: RefObject<HTMLDivElement | null>;
  onPointerDownCapture: PointerEventHandler<HTMLDivElement>;
  query: string;
  onQueryChange: ChangeEventHandler<HTMLInputElement>;
  onQueryClear: () => void;
  handwriting: boolean;
  onHandwritingChange: ChangeEventHandler<HTMLInputElement>;
  showTranslation: boolean;
  onTranslationChange: ChangeEventHandler<HTMLInputElement>;
  showNiqqud: boolean;
  onNiqqudChange: ChangeEventHandler<HTMLInputElement>;
  binyanFilter: BinyanFilter;
  topics: Topic[];
  activeTopic: string | null;
  selectedTopic: string;
  onTopicSelect: (topic: string | null) => void;
};
export const DictionaryControls = ({
  disabled,
  printCount,
  onPrint,
  onClearSelection,
  controlsRef,
  onPointerDownCapture,
  query,
  onQueryChange,
  onQueryClear,
  handwriting,
  onHandwritingChange,
  showTranslation,
  onTranslationChange,
  showNiqqud,
  onNiqqudChange,
  binyanFilter,
  topics,
  activeTopic,
  selectedTopic,
  onTopicSelect,
}: DictionaryControlsProps) => {
  return (
    <div
      className={styles['sticky-controls']}
      ref={controlsRef}
      onPointerDownCapture={onPointerDownCapture}
    >
      <fieldset
        className={layoutStyles['wrap'] + ' ' + styles['controls-fieldset']}
        disabled={disabled}
      >
        <SearchField query={query} onChange={onQueryChange} onClear={onQueryClear} />
        <DisplayControls
          showTranslation={showTranslation}
          onTranslationChange={onTranslationChange}
          showNiqqud={showNiqqud}
          onNiqqudChange={onNiqqudChange}
          handwriting={handwriting}
          onHandwritingChange={onHandwritingChange}
        />
        <TopicFilters
          showNiqqud={showNiqqud}
          binyanFilter={binyanFilter}
          topics={topics}
          activeTopic={activeTopic}
          selectedTopic={selectedTopic}
          emphasizeActiveTopic={
            query.trim().length > 0 && activeTopic !== null && activeTopic !== ALL_TOPICS
          }
          onSelect={onTopicSelect}
        />
        <PrintSelectionBar count={printCount} onPrint={onPrint} onClear={onClearSelection} />
      </fieldset>
    </div>
  );
};
