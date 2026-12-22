import type { Dictionary } from 'intlayer';

/** `pl` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocalePlContent = {
  key: 'per-locale-demo',
  locale: 'pl',

  content: {
    title: 'Treść zadeklarowana w jednym pliku na język',
    description:
      'Każdy tłumacz ma własny plik. Intlayer łączy pliki klucza per-locale-demo w jeden słownik.',
  },
} satisfies Dictionary;

export default perLocalePlContent;
