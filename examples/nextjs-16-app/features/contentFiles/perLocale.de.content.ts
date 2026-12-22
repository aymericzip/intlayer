import type { Dictionary } from 'intlayer';

/** `de` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleDeContent = {
  key: 'per-locale-demo',
  locale: 'de',

  content: {
    title: 'Content in einer Datei pro Sprache',
    description:
      'Jeder Übersetzer hat seine eigene Datei. Intlayer führt die Dateien des Schlüssels per-locale-demo zu einem Wörterbuch zusammen.',
  },
} satisfies Dictionary;

export default perLocaleDeContent;
