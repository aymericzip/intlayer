import type { LocalesValues } from 'intlayer';
import { type FC, type PropsWithChildren, StrictMode } from 'react';
import { IntlayerProvider } from 'react-intlayer';

/** Props the Astro page passes to every React island. */
export type IslandProps = {
  /**
   * Locale of the page, resolved from its URL by the `astro-intlayer`
   * middleware. Passed as a prop: an island is rendered once per locale page,
   * and hydrates with the same locale as its HTML.
   */
  locale: LocalesValues;
};

/**
 * Root of a React island. Each island is its own React tree, so each one
 * opens its own `IntlayerProvider` with the locale of the page.
 */
export const IntlayerIsland: FC<PropsWithChildren<IslandProps>> = ({
  locale,
  children,
}) => (
  <StrictMode>
    <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
  </StrictMode>
);
