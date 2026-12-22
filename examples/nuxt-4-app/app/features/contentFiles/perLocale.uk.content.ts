import type { Dictionary } from 'intlayer';

/** `uk` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleUkContent = {
  key: 'per-locale-demo',
  locale: 'uk',

  content: {
    title: 'Контент в окремому файлі для кожної мови',
    description:
      'Кожен перекладач має свій файл. Intlayer об’єднує файли ключа per-locale-demo в один словник.',
  },
} satisfies Dictionary;

export default perLocaleUkContent;
