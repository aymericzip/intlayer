'use client';

import type { FC, HTMLAttributes } from 'react';
import { KeyboardShortcut } from './KeyboardShortcut';

/** Enter key hint, shown as the `IconRight` of the button Enter triggers. */
export const EnterShortcutIcon: FC<HTMLAttributes<HTMLElement>> = ({
  className: _iconClassName,
  ...props
}) => (
  <span className="ms-3 inline-flex shrink-0 opacity-70" {...props}>
    <KeyboardShortcut
      shortcut="Enter"
      size="sm"
      className="border-current/40 text-current"
    />
  </span>
);
