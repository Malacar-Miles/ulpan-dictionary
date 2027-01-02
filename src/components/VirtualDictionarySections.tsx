import styles from './VirtualDictionarySections.module.css';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { isPhoneSearch, useTouchScroller } from '../useSearchViewport';
import { useVirtualizer, useWindowVirtualizer } from '@tanstack/react-virtual';
import type { DictionaryEntry, DictionarySection } from '../types';
import { EntryGrid, SectionHeading, type SectionListProps } from './DictionarySection';

type Row =
  | { key: string; section: DictionarySection }
  | { key: string; entries: DictionaryEntry[]; last: boolean };

const buildRows = (sections: DictionarySection[], columns: number) => {
  const rows: Row[] = [];
  for (const section of sections) {
    rows.push({ key: 'heading-' + section.id, section });
    for (let i = 0; i < section.entries.length; i += columns) {
      const entries = section.entries.slice(i, i + columns);
      rows.push({
        key: 'cards-' + entries.map((entry) => entry.id).join('/'),
        entries,
        last: i + columns >= section.entries.length,
      });
    }
  }
  return rows;
};

export const VirtualDictionarySections = ({ sections, ...display }: SectionListProps) => {
  const touchScroller = useTouchScroller();
  const phoneSearch = isPhoneSearch(touchScroller, display.query);
  const [controlsHeight, setControlsHeight] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(3);
  const [scrollMargin, setScrollMargin] = useState(0);

  useLayoutEffect(() => {
    const element = list.current!;
    const main = element.closest('main')!;
    const scroller = element.closest<HTMLElement>('[data-dictionary-scroll]')!;
    const update = () => {
      setColumns(Number(getComputedStyle(element).getPropertyValue('--card-columns')) || 3);
      if (touchScroller)
        setControlsHeight(main.previousElementSibling!.getBoundingClientRect().height);
      const top = element.getBoundingClientRect().top;
      setScrollMargin(
        touchScroller
          ? top - scroller.getBoundingClientRect().top + scroller.scrollTop
          : top + window.scrollY,
      );
    };
    update();
    // Controls, fonts and the fallback notice can move the list without a window resize.
    const observer = new ResizeObserver(update);
    for (const sibling of [...main.parentElement!.children, ...main.children]) {
      observer.observe(sibling);
    }
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [sections, touchScroller]);

  const rows = useMemo(() => buildRows(sections, columns), [sections, columns]);
  const getItemKey = useCallback((index: number) => rows[index].key, [rows]);
  const options = {
    count: rows.length,
    getItemKey,
    estimateSize: (index: number) => ('section' in rows[index] ? 54 : 180),
    overscan: 4,
    scrollMargin,
  };
  const page = useWindowVirtualizer<HTMLDivElement>({ ...options, enabled: !touchScroller });
  // eslint-disable-next-line react-hooks/incompatible-library -- Read the mutable instance during render.
  const pane = useVirtualizer<HTMLElement, HTMLDivElement>({
    ...options,
    enabled: touchScroller,
    scrollPaddingStart: controlsHeight,
    getScrollElement: () => list.current?.closest<HTMLElement>('[data-dictionary-scroll]') ?? null,
  });
  const virtualizer = touchScroller ? pane : page;

  useLayoutEffect(() => {
    if (!phoneSearch) return;
    // Wait for the list margin and sticky controls to be measured after rendering.
    // Row zero is the section heading, row one contains the first card.
    const frame = requestAnimationFrame(() => pane.scrollToIndex(1, { align: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [phoneSearch, display.query, sections, pane]);

  return (
    <div
      className={styles['virtual-sections']}
      ref={list}
      style={{
        height: virtualizer.getTotalSize(),
        // Leave enough scroll range even for a single short result.
        minHeight: phoneSearch
          ? 'calc(var(--search-viewport-height) - var(--controls-height))'
          : undefined,
      }}
    >
      {virtualizer.getVirtualItems().map((item) => {
        const row = rows[item.index];
        const spacing =
          'section' in row
            ? ''
            : row.last
              ? ' ' + styles['virtual-section-end']
              : ' ' + styles['virtual-card-row'];
        return (
          <div
            key={item.key}
            data-index={item.index}
            ref={virtualizer.measureElement}
            className={styles['virtual-row'] + spacing}
            style={{ transform: `translateY(${item.start - scrollMargin}px)` }}
          >
            {'section' in row ? (
              <SectionHeading
                section={row.section}
                selectedIds={display.selectedIds}
                onToggleSection={display.onToggleSection}
              />
            ) : (
              <EntryGrid entries={row.entries} {...display} />
            )}
          </div>
        );
      })}
    </div>
  );
};
