import type { Dictionary } from 'intlayer';

/** `en-GB` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleEnGBContent = {
  key: 'per-locale-demo',
  locale: 'en-GB',

  content: {
    title: 'Content declared in one file per locale',
    description:
      'Each translator owns a file. Intlayer merges the files of the per-locale-demo key into one dictionary.',
  },
} satisfies Dictionary;

export default perLocaleEnGBContent;
