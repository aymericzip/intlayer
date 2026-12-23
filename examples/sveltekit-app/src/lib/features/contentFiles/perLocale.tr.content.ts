import type { Dictionary } from 'intlayer';

/** `tr` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleTrContent = {
  key: 'per-locale-demo',
  locale: 'tr',

  content: {
    title: 'Dil başına bir dosyada tanımlanan içerik',
    description:
      'Her çevirmenin kendi dosyası vardır. Intlayer, per-locale-demo anahtarının dosyalarını tek bir sözlükte birleştirir.',
  },
} satisfies Dictionary;

export default perLocaleTrContent;
