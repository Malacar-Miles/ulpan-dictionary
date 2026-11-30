import { useState, type ComponentProps, type PointerEvent } from 'react';
import styles from './Button.module.css';

export const IconButton = ({ className, ...props }: ComponentProps<'button'>) => {
  const [pressed, setPressed] = useState(false);
  const release = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.isPrimary) setPressed(false);
  };

  return (
    <button
      type="button"
      {...props}
      className={className ? `${styles['icon-button']} ${className}` : styles['icon-button']}
      data-pressed={pressed || undefined}
      onPointerDown={(event) => {
        if (event.isPrimary && event.pointerType !== 'mouse') setPressed(true);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    />
  );
};
