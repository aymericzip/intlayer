'use client';

import { Eye, EyeOff } from '@components/Icons';
import { cn } from '@utils/cn';
import { type FC, useEffect, useMemo, useRef, useState } from 'react';

/**
 * Props for the HideShow component
 */
export interface HideShowProps {
  /**
   * Sensitive text to display masked. Copy is only allowed when revealed.
   */
  text: string;

  /** Wrapper classes */
  className?: string;

  /** Number of prefix characters to keep visible when masked. Default: 6 */
  visiblePrefixChars?: number;

  /** Character used to mask hidden portion. Default: '•' */
  maskChar?: string;

  /** Reveal duration in ms before auto-hiding. Default: 10000 (10s) */
  revealDurationMs?: number;

  /**
   * Keeps the text on one scrollable line, so revealing it never moves the
   * layout. Default: false
   */
  isSingleLine?: boolean;

  /** Copy error callback */
  onCopyError?: (error: Error) => void;
}

// Insert zero-width spaces every N chars so Safari can wrap long runs
const insertBreaks = (str: string, groupSize = 6) =>
  str.replace(new RegExp(`.{1,${groupSize}}`, 'g'), '$&\u200b');

export const HideShow: FC<HideShowProps> = ({
  text,
  className,
  visiblePrefixChars = 6,
  maskChar = '•',
  revealDurationMs = 10000,
  isSingleLine = false,
}) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const hideTimerRef = useRef<number | null>(null);

  const maskedText = useMemo(() => {
    if (!text) return '';
    if (visiblePrefixChars <= 0) return maskChar.repeat(text.length);
    const prefix = text.slice(0, visiblePrefixChars);
    const remaining = Math.max(0, text.length - visiblePrefixChars);
    return insertBreaks(`${prefix}${maskChar.repeat(remaining)}`);
  }, [text, visiblePrefixChars, maskChar]);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };
  }, []);

  const reveal = () => {
    if (isRevealed) return;
    setIsRevealed(true);
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    hideTimerRef.current = window.setTimeout(() => {
      setIsRevealed(false);
    }, revealDurationMs);
  };

  const hide = () => {
    setIsRevealed(false);

    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  const IconComponent = isRevealed ? EyeOff : Eye;

  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-2 rounded-md p-0.5 hover:cursor-pointer hover:bg-neutral/10',
        className
      )}
      onClick={isRevealed ? hide : reveal}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (isRevealed) hide();
          else reveal();
        }
      }}
      role="button"
      tabIndex={0}
    >
      <span
        className={cn(
          'min-w-0',
          isSingleLine
            ? '[scrollbar-width:none] overflow-x-auto text-ellipsis whitespace-nowrap'
            : 'break-all'
        )}
      >
        {isRevealed ? text : maskedText}
      </span>
      <IconComponent className="ms-1 ms-auto size-4 min-w-4 shrink-0" />
    </span>
  );
};
