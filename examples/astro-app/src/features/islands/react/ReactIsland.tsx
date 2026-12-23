import type { LocalesValues } from 'intlayer';
import { type FC, useState } from 'react';
import { IntlayerProvider, useIntlayer } from 'react-intlayer';
import {
  ISLAND_BUTTON_CLASS_NAME,
  ISLAND_CLASS_NAME,
} from '../islandClassNames';

const Counter: FC = () => {
  const { counter, increment } = useIntlayer('islands-demo');
  const [count, setCount] = useState(0);

  return (
    <div className={ISLAND_CLASS_NAME}>
      <span>{counter({ count })}</span>
      <button
        type="button"
        className={ISLAND_BUTTON_CLASS_NAME}
        onClick={() => setCount((previousCount) => previousCount + 1)}
      >
        {increment}
      </button>
    </div>
  );
};

/** Root of the React island: its provider takes the locale of the page. */
export const ReactIsland: FC<{ locale: LocalesValues }> = ({ locale }) => (
  <IntlayerProvider locale={locale}>
    <Counter />
  </IntlayerProvider>
);
