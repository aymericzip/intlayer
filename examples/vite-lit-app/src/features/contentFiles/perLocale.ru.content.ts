import type { Dictionary } from 'intlayer';

/** `ru` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleRuContent = {
  key: 'per-locale-demo',
  locale: 'ru',

  content: {
    title: 'Контент в отдельном файле для каждого языка',
    description:
      'У каждого переводчика свой файл. Intlayer объединяет файлы ключа per-locale-demo в один словарь.',
  },
} satisfies Dictionary;

export default perLocaleRuContent;
