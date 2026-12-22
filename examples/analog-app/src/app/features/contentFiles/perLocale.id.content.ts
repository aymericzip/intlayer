import type { Dictionary } from 'intlayer';

/** `id` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleIdContent = {
  key: 'per-locale-demo',
  locale: 'id',

  content: {
    title: 'Konten yang dideklarasikan dalam satu file per bahasa',
    description:
      'Setiap penerjemah memegang satu file. Intlayer menggabungkan file-file kunci per-locale-demo menjadi satu kamus.',
  },
} satisfies Dictionary;

export default perLocaleIdContent;
