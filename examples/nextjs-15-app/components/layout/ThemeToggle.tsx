'use client';

import { useIntlayer } from 'next-intlayer';
import { type FC, useLayoutEffect } from 'react';
import { MoonIcon, SunIcon } from '../ui/icons';
import { useBrowserValue } from '../ui/useBrowserValue';

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'theme';

/** Theme set by the inline script of the layout before the first paint. */
const readTheme = (): Theme =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

/** Follows changes of `data-theme` on `<html>`. */
const subscribeToTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  return () => observer.disconnect();
};

/** The saved theme, else the one of the system. */
const readPreferredTheme = (): Theme => {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;

  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const applyTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_STORAGE_KEY, theme);
};

/** Switches the `data-theme` attribute of `<html>` and remembers it. */
export const ThemeToggle: FC = () => {
  const { header } = useIntlayer('showcase');
  // The pre-rendered HTML has no theme: the icon follows it after hydration
  const theme = useBrowserValue(readTheme, 'dark', subscribeToTheme);

  // A locale change renders a new root layout, whose `<html>` has no theme and
  // whose inline script does not run again: set the theme before the paint
  useLayoutEffect(() => {
    document.documentElement.dataset.theme ??= readPreferredTheme();
  }, []);

  return (
    <button
      type="button"
      aria-label={header.themeToggleLabel.value}
      title={header.themeToggleLabel.value}
      onClick={() => applyTheme(theme === 'dark' ? 'light' : 'dark')}
      className="grid size-8 cursor-pointer place-items-center rounded-full border border-border text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
};
