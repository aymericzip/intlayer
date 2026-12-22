import type { Dictionary } from 'intlayer';

/** `hi` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleHiContent = {
  key: 'per-locale-demo',
  locale: 'hi',

  content: {
    title: 'हर भाषा की अलग फ़ाइल में घोषित कंटेंट',
    description:
      'हर अनुवादक की अपनी फ़ाइल होती है। Intlayer per-locale-demo कुंजी की फ़ाइलों को एक डिक्शनरी में मिला देता है।',
  },
} satisfies Dictionary;

export default perLocaleHiContent;
