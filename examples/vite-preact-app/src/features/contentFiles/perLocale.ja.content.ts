import type { Dictionary } from 'intlayer';

/** `ja` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleJaContent = {
  key: 'per-locale-demo',
  locale: 'ja',

  content: {
    title: 'ロケールごとのファイルで宣言したコンテンツ',
    description:
      '翻訳者はそれぞれ自分のファイルを担当します。Intlayer は per-locale-demo キーのファイルを 1 つの辞書にまとめます。',
  },
} satisfies Dictionary;

export default perLocaleJaContent;
