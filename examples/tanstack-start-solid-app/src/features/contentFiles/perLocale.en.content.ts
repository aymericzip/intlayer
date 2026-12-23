import type { Dictionary } from 'intlayer';

/** `en` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleEnContent = {
  key: 'per-locale-demo',
  locale: 'en',

  content: {
    title: 'Content declared in one file per locale',
    description:
      'Each translator owns a file. Intlayer merges the files of the per-locale-demo key into one dictionary.',
  },
} satisfies Dictionary;

export default perLocaleEnContent;
