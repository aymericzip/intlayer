import {
  ThemeProvider as DesignSystemThemeProvider,
  ThemeScript as DesignSystemThemeScript,
  useTheme,
} from '@intlayer/design-system/providers';
import type { FC, PropsWithChildren } from 'react';

/**
 * Nonce baked into the `Content-Security-Policy` header at build time. The
 * theme bootstrap is inlined during SSR, so it needs the nonce to survive
 * `script-src-elem`.
 */
const cspNonce = import.meta.env.VITE_CSP_NONCE;

export { useTheme };

/** Applies the persisted theme before the first paint. Render it in `<head>`. */
export const ThemeScript: FC = () => (
  <DesignSystemThemeScript nonce={cspNonce} />
);

/** Theme state; the bootstrap is rendered in `<head>` by {@link ThemeScript}. */
export const ThemeProvider: FC<PropsWithChildren> = ({ children }) => (
  <DesignSystemThemeProvider nonce={cspNonce} hasBootstrapScript={false}>
    {children}
  </DesignSystemThemeProvider>
);
