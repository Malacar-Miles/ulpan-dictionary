import { createTouchScrollHandlers } from './helpers/touchScroll';
import { useLayoutEffect, useSyncExternalStore } from 'react';

const touchScrollQuery = '(pointer: coarse)';
const usesTouchScroller = () => window.matchMedia(touchScrollQuery).matches;
// Screen dimensions stay stable when the keyboard shrinks the visual viewport.
export const isPhoneSearch = (touchScroller: boolean, query: string) =>
  touchScroller &&
  !!query.trim() &&
  window.screen.height <= 960 &&
  Math.min(window.screen.width, window.screen.height) < 600;

const subscribe = (notify: () => void) => {
  const media = window.matchMedia(touchScrollQuery);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};
export const useTouchScroller = () => useSyncExternalStore(subscribe, usesTouchScroller);

export const useSearchViewport = (touchScroller: boolean) => {
  useLayoutEffect(() => {
    if (!touchScroller) return;
    const root = document.documentElement;
    const viewport = window.visualViewport;

    // Only resize the container. Never compensate for offsetTop on scroll.
    const updateHeight = () => {
      if (viewport && Math.abs(viewport.scale - 1) > 0.01) return;
      root.style.setProperty(
        '--search-viewport-height',
        `${viewport?.height ?? window.innerHeight}px`,
      );
    };
    updateHeight();

    const { onTouchStart, onTouchMove } = createTouchScrollHandlers(viewport);

    viewport?.addEventListener('resize', updateHeight);
    window.addEventListener('resize', updateHeight);
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: false });

    return () => {
      viewport?.removeEventListener('resize', updateHeight);
      window.removeEventListener('resize', updateHeight);
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
      root.style.removeProperty('--search-viewport-height');
    };
  }, [touchScroller]);
};
