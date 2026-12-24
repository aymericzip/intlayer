'use client';

import type { FC, HTMLAttributes } from 'react';
import { KeyboardShortcut } from './KeyboardShortcut';

type ShortcutIconProps = HTMLAttributes<HTMLElement> & { shortcut: string };

/** Key hint of a button, hidden on touch screens. */
const ShortcutIcon: FC<ShortcutIconProps> = ({
  shortcut,
  // Sized for a square icon by `Button`
  className: _iconClassName,
  ...props
}) => (
  <span
    className="ms-3 inline-flex shrink-0 opacity-70 pointer-coarse:hidden [&_*]:text-current!"
    {...props}
  >
    <KeyboardShortcut
      shortcut={shortcut}
      size="sm"
      className="border-current/40 text-current"
    />
  </span>
);

/** Shown as the `IconRight` of the button Enter triggers. */
export const EnterShortcutIcon: FC<HTMLAttributes<HTMLElement>> = (props) => (
  <ShortcutIcon shortcut="Enter" {...props} />
);

/** Shown as the `IconRight` of the button Escape triggers. */
export const EscapeShortcutIcon: FC<HTMLAttributes<HTMLElement>> = (props) => (
  <ShortcutIcon shortcut="Escape" {...props} />
);
