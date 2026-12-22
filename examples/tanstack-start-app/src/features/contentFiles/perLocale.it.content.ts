import type { Dictionary } from 'intlayer';

/** `it` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleItContent = {
  key: 'per-locale-demo',
  locale: 'it',

  content: {
    title: 'Contenuto dichiarato in un file per lingua',
    description:
      'Ogni traduttore ha il suo file. Intlayer unisce i file della chiave per-locale-demo in un solo dizionario.',
  },
} satisfies Dictionary;

export default perLocaleItContent;
