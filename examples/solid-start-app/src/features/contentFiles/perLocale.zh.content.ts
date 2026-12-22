import type { Dictionary } from 'intlayer';

/** `zh` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleZhContent = {
  key: 'per-locale-demo',
  locale: 'zh',

  content: {
    title: '每种语言一个文件声明的内容',
    description:
      '每位译者负责自己的文件。Intlayer 会把 per-locale-demo 键下的文件合并成一个字典。',
  },
} satisfies Dictionary;

export default perLocaleZhContent;
