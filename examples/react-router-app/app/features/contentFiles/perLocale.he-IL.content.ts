import type { Dictionary } from 'intlayer';

/** `he-IL` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleHeILContent = {
  key: 'per-locale-demo',
  locale: 'he-IL',

  content: {
    title: 'תוכן שמוגדר בקובץ לכל שפה',
    description:
      'לכל מתרגם יש קובץ משלו. Intlayer ממזג את הקבצים של המפתח per-locale-demo למילון אחד.',
  },
} satisfies Dictionary;

export default perLocaleHeILContent;
