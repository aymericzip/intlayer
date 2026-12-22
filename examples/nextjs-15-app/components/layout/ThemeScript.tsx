'use client';

import type { FC } from 'react';

/** Applies the saved theme, else the system one, before the first paint. */
const THEME_SCRIPT = `try {
  const savedTheme = localStorage.getItem('theme');
  document.documentElement.dataset.theme =
    savedTheme === 'light' || savedTheme === 'dark'
      ? savedTheme
      : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
} catch {}`;

/**
 * Inline script of the theme, run while the browser parses the HTML. A locale
 * change renders it again in the browser, where React never runs scripts: it is
 * then plain text, and `ThemeToggle` sets the theme.
 */
export const ThemeScript: FC = () => (
  <script
    type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
    suppressHydrationWarning
    // oxlint-disable-next-line react/no-danger -- constant script, no user input
    dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
  />
);
