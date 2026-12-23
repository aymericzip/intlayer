/** @jsxImportSource preact */
import type { LocalesValues } from 'intlayer';
import type { FunctionComponent } from 'preact';
import { IntlayerProvider, useIntlayer } from 'preact-intlayer';
import { Suspense } from 'preact/compat';
import { useState } from 'preact/hooks';
import {
  ISLAND_BUTTON_CLASS_NAME,
  ISLAND_CLASS_NAME,
} from '../islandClassNames';

const Counter: FunctionComponent = () => {
  const { counter, increment } = useIntlayer('islands-demo');
  const [count, setCount] = useState(0);

  return (
    <div class={ISLAND_CLASS_NAME}>
      <span>{counter({ count })}</span>
      <button
        type="button"
        class={ISLAND_BUTTON_CLASS_NAME}
        onClick={() => setCount((previousCount) => previousCount + 1)}
      >
        {increment}
      </button>
    </div>
  );
};

/**
 * Root of the Preact island: its provider takes the locale of the page.
 * `Suspense` waits for the dictionary of the new locale after a client-side
 * navigation, where nothing preloaded it.
 */
export const PreactIsland: FunctionComponent<{ locale: LocalesValues }> = ({
  locale,
}) => (
  <IntlayerProvider locale={locale}>
    <Suspense fallback={null}>
      <Counter />
    </Suspense>
  </IntlayerProvider>
);
