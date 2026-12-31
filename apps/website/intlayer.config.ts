import type { Locale } from '@intlayer/types/allLocales';
import type { CustomIntlayerConfig } from '@intlayer/types/config';
import * as Locales from '@intlayer/types/locales';
import { tanstackRouterRewrite } from 'intlayer/routing';

const isChina =
  process.env.IS_CHINA === 'true' ||
  process.env.VITE_DOMAIN === 'intlayer.cn' ||
  import.meta.env?.VITE_DOMAIN === 'intlayer.cn';

export const locales: Locale[] = isChina
  ? [Locales.CHINESE, Locales.ENGLISH]
  : [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.RUSSIAN,
      Locales.JAPANESE,
      Locales.KOREAN,
      Locales.CHINESE,
      Locales.SPANISH,
      Locales.GERMAN,
      Locales.ARABIC,
      Locales.ITALIAN,
      Locales.ENGLISH_UNITED_KINGDOM,
      Locales.PORTUGUESE,
      Locales.HINDI,
      Locales.TURKISH,
      Locales.POLISH,
      Locales.INDONESIAN,
      Locales.VIETNAMESE,
      Locales.UKRAINIAN,
      Locales.HEBREW_ISRAEL,
    ];

export const defaultLocale = isChina ? Locales.CHINESE : Locales.ENGLISH;

const config: CustomIntlayerConfig = {
  preset: '@utils/intlayer-config',

  internationalization: {
    locales,
    defaultLocale,
  },

  routing: {
    enableProxy: undefined, // keep auto
    rewrite: tanstackRouterRewrite({
      '/{-$locale}/doc/releases/v8': {
        'en-GB': '/{-$locale}/doc/releases/v8',
        fr: '/{-$locale}/doc/sorties/v8',
        es: '/{-$locale}/doc/lanzamientos/v8',
        de: '/{-$locale}/doc/veroeffentlichungen/v8',
        it: '/{-$locale}/doc/versioni/v8',
        ru: '/{-$locale}/doc/релизы/v8',
        ja: '/{-$locale}/doc/リリース/v8',
        ko: '/{-$locale}/doc/릴리즈/v8',
        zh: '/{-$locale}/doc/发布/v8',
        pt: '/{-$locale}/doc/lancamentos/v8',
        hi: '/{-$locale}/doc/रिलीज/v8',
        tr: '/{-$locale}/doc/surumler/v8',
        pl: '/{-$locale}/doc/wersje/v8',
        id: '/{-$locale}/doc/rilis/v8',
        vi: '/{-$locale}/doc/phat-hanh/v8',
        uk: '/{-$locale}/doc/релізи/v8',
        ar: '/{-$locale}/doc/إصدارات/v8',
      },
    }),
    // domains: {
    //   'en-GB': 'intlayer.org',
    //   fr: 'intlayer.org',
    //   es: 'intlayer.org',
    //   de: 'intlayer.org',
    //   it: 'intlayer.org',
    //   ru: 'intlayer.org',
    //   ja: 'intlayer.org',
    //   ko: 'intlayer.org',
    //   pt: 'intlayer.org',
    //   hi: 'intlayer.org',
    //   tr: 'intlayer.org',
    //   pl: 'intlayer.org',
    //   id: 'intlayer.org',
    //   vi: 'intlayer.org',
    //   uk: 'intlayer.org',
    //   ar: 'intlayer.org',
    //   zh: 'intlayer.cn',
    // },
  },
  auth: {
    applicationURL: [
      import.meta.env.VITE_WEBSITE_URL ?? '',
      // The Chinese website is a build of this app: same project, same reports
      'https://intlayer.cn',
    ],
    clientId: import.meta.env.INTLAYER_CLIENT_ID,
    clientSecret: import.meta.env.INTLAYER_CLIENT_SECRET,
    backendURL: import.meta.env.VITE_BACKEND_URL,
  },
  studio: {
    url: import.meta.env.VITE_STUDIO_URL,
  },
  editor: {
    enabled: true,
    url: import.meta.env.VITE_EDITOR_URL,
  },
  // ai: {
  //   provider: 'openai',
  //   model: 'gpt-5.6-terra',
  //   apiKey: import.meta.env.OPENAI_API_KEY,
  //   applicationContext: [
  //     'Intlayer is a developer-friendly internationalization (i18n) solution combined with a multilingual CMS.',
  //     'This application contains a landing page, documentation, and the CMS within the dashboard.',
  //     'It is intended for developers, so do not hesitate to use technical terms, and keep anglicisms in English. Example: "codebase" instead of "base de code" or "package" instead of "paquets".',
  //   ].join('\n'),
  // },
  analytics: {
    enabled: true,
    // Same visit from intlayer.org to studio.intlayer.org
    crossDomain: true,
    deviceSignature: true,
  },
};

export default config;
