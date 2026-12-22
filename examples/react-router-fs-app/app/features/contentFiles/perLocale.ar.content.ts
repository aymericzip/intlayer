import type { Dictionary } from 'intlayer';

/** `ar` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleArContent = {
  key: 'per-locale-demo',
  locale: 'ar',

  content: {
    title: 'محتوى معرَّف في ملف لكل لغة',
    description:
      'لكل مترجم ملفه الخاص. يدمج Intlayer ملفات المفتاح per-locale-demo في قاموس واحد.',
  },
} satisfies Dictionary;

export default perLocaleArContent;
