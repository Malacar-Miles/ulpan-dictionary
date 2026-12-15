import displayControlsStyles from './DisplayControls.module.css';
import { useLocale } from '../localization/context';
import type { ChangeEventHandler } from 'react';

type HandwritingToggleProps = {
  checked: boolean;
  onChange: ChangeEventHandler<HTMLInputElement>;
};

export const HandwritingToggle = ({ checked, onChange }: HandwritingToggleProps) => {
  const { messages } = useLocale();
  return (
    <label data-preserve-search-focus className={displayControlsStyles['handwriting-toggle']}>
      <input
        type="checkbox"
        aria-label={messages.handwriting}
        checked={checked}
        onChange={onChange}
      />
      <span className={displayControlsStyles['full-label']}>{messages.handwriting}</span>
      {messages.handwritingShort && (
        <span className={displayControlsStyles['short-label']}>{messages.handwritingShort}</span>
      )}
    </label>
  );
};
