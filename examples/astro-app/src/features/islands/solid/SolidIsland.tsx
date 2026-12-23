/** @jsxImportSource solid-js */
import type { LocalesValues } from 'intlayer';
import { IntlayerProvider, useIntlayer } from 'solid-intlayer';
import { type Component, createSignal } from 'solid-js';
import {
  ISLAND_BUTTON_CLASS_NAME,
  ISLAND_CLASS_NAME,
} from '../islandClassNames';

const Counter: Component = () => {
  const content = useIntlayer('islands-demo');
  const [count, setCount] = createSignal(0);

  return (
    <div class={ISLAND_CLASS_NAME}>
      <span>{content.counter({ count: count() })}</span>
      <button
        type="button"
        class={ISLAND_BUTTON_CLASS_NAME}
        onClick={() => setCount((previousCount) => previousCount + 1)}
      >
        {content.increment}
      </button>
    </div>
  );
};

/** Root of the Solid island: its provider takes the locale of the page. */
export const SolidIsland: Component<{ locale: LocalesValues }> = (props) => (
  <IntlayerProvider locale={props.locale}>
    <Counter />
  </IntlayerProvider>
);
