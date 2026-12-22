import { ScriptOnce } from '@tanstack/react-router';
import type { FC } from 'react';

/** Applies the saved theme, else the system one, before the first paint. */
const THEME_SCRIPT = `try {
  const savedTheme = localStorage.getItem('theme');
  document.documentElement.dataset.theme =
    savedTheme === 'light' || savedTheme === 'dark'
      ? savedTheme
      : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
} catch {}`;

/** Inline script of the theme, run while the browser parses the HTML. */
export const ThemeScript: FC = () => <ScriptOnce>{THEME_SCRIPT}</ScriptOnce>;
