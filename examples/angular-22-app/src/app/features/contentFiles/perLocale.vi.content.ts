import type { Dictionary } from 'intlayer';

/** `vi` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleViContent = {
  key: 'per-locale-demo',
  locale: 'vi',

  content: {
    title: 'Nội dung khai báo trong mỗi ngôn ngữ một file',
    description:
      'Mỗi người dịch giữ một file riêng. Intlayer gộp các file của khóa per-locale-demo thành một từ điển.',
  },
} satisfies Dictionary;

export default perLocaleViContent;
