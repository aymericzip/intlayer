'use client';

import { Search } from '@components/Icons';
import { useDevice } from '@hooks/useDevice';
import { useSearchShortcut } from '@hooks/useSearchShortcut';
import { cn } from '@utils/cn';
import { type FC, useCallback, useRef } from 'react';
import { Input, type InputProps } from './Input';

export type SearchInputProps = InputProps & {
  /** Focus on Ctrl+F / Cmd+F and show the hint badge. Defaults to true. */
  shortcutEnabled?: boolean;
};

/** Search field with a leading icon and a Ctrl+F / Cmd+F focus shortcut. */
export const SearchInput: FC<SearchInputProps> = ({
  className,
  ref: forwardedRef,
  shortcutEnabled = true,
  ...props
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { isMac } = useDevice();
  useSearchShortcut(inputRef, shortcutEnabled);

  const setRef = useCallback(
    (element: HTMLInputElement | null) => {
      inputRef.current = element;
      if (typeof forwardedRef === 'function') forwardedRef(element);
      else if (forwardedRef) forwardedRef.current = element;
    },
    [forwardedRef]
  );

  return (
    <div className="relative flex w-full items-center gap-1">
      <Search className="absolute inset-s-2 size-4" />
      <Input
        {...props}
        ref={setRef}
        type="search"
        className={cn('ps-8', shortcutEnabled && 'pe-14', className)}
      />
      {shortcutEnabled && (
        <kbd
          aria-hidden
          className="pointer-events-none absolute inset-e-2 hidden items-center gap-0.5 rounded-md border px-1 font-sans text-xs text-neutral md:inline-flex rtl:flex-row-reverse"
          suppressHydrationWarning
        >
          <span>{isMac ? '⌘' : 'Ctrl'}</span>
          <span>F</span>
        </kbd>
      )}
    </div>
  );
};
