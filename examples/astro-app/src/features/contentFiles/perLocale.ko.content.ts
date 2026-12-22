import type { Dictionary } from 'intlayer';

/** `ko` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleKoContent = {
  key: 'per-locale-demo',
  locale: 'ko',

  content: {
    title: '로케일마다 파일 하나로 선언한 콘텐츠',
    description:
      '번역가마다 자기 파일을 맡습니다. Intlayer는 per-locale-demo 키의 파일들을 하나의 사전으로 합칩니다.',
  },
} satisfies Dictionary;

export default perLocaleKoContent;
