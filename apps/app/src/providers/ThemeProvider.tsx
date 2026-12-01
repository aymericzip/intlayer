import {
  ThemeProvider as DesignSystemThemeProvider,
  ThemeScript as DesignSystemThemeScript,
  useTheme,
} from '@intlayer/design-system/providers';
import type { FC, ReactNode } from 'react';

/** `localStorage` key holding the theme preference. */
const THEME_STORAGE_KEY = 'intlayer-theme';

export { useTheme };

/** Applies the persisted theme before the first paint. Render it in `<head>`. */
export const ThemeScript: FC = () => (
  <DesignSystemThemeScript storageKey={THEME_STORAGE_KEY} />
);

/** Theme state; the bootstrap is rendered in `<head>` by {@link ThemeScript}. */
export const ThemeProvider: FC<{ children: ReactNode }> = ({ children }) => (
  <DesignSystemThemeProvider
    storageKey={THEME_STORAGE_KEY}
    hasBootstrapScript={false}
  >
    {children}
  </DesignSystemThemeProvider>
);
