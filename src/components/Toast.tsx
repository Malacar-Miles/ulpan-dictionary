import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { CSSProperties, Ref } from 'react';
import { createPortal } from 'react-dom';
import styles from './Toast.module.css';

const duration = 3000;
const fadeDuration = 160;
const fadeStyle = { '--toast-fade-duration': `${fadeDuration}ms` } as CSSProperties;

type Notification = { id: number; message: string };
type ToastState = { current: Notification; leaving: boolean; replacement?: Notification };
export type ToastHandle = { show: (message: string) => void };

type ToastProps = {
  ref: Ref<ToastHandle>;
  container?: HTMLElement | null;
};

export const Toast = ({ ref, container }: ToastProps) => {
  const nextId = useRef(0);
  const [toast, setToast] = useState<ToastState>();
  const current = toast?.current;
  const leaving = toast?.leaving;

  useImperativeHandle(
    ref,
    () => ({
      show: (message) => {
        const notification = { id: ++nextId.current, message };
        setToast((active) =>
          active
            ? { ...active, leaving: true, replacement: notification }
            : { current: notification, leaving: false },
        );
      },
    }),
    [],
  );

  useEffect(() => {
    if (!current) return;
    const fade = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : fadeDuration;
    const timeout = window.setTimeout(
      () => {
        setToast((active) => {
          if (!active || active.current !== current || active.leaving !== leaving) return active;
          if (!leaving) return { ...active, leaving: true };
          return active.replacement ? { current: active.replacement, leaving: false } : undefined;
        });
      },
      leaving ? fade : duration - fade,
    );
    return () => window.clearTimeout(timeout);
  }, [current, leaving]);

  return createPortal(
    <div className={styles.toast} aria-live="polite" aria-atomic="true" style={fadeStyle}>
      {current && (
        <div key={current.id} className={styles.message} data-leaving={leaving || undefined}>
          {current.message}
        </div>
      )}
    </div>,
    container ?? document.body,
  );
};
