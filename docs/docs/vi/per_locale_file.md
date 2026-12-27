---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "File khai báo nội dung theo từng locale"
description: Tìm hiểu cách khai báo nội dung theo từng ngôn ngữ trong Intlayer. Theo dõi tài liệu để hiểu các định dạng và trường hợp sử dụng khác nhau.
keywords:
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Theo Ngôn Ngữ
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Khai báo nội dung `Theo Ngôn Ngữ` trong Intlayer

Intlayer hỗ trợ hai cách để khai báo nội dung đa ngôn ngữ:

- Một file duy nhất chứa tất cả các bản dịch
- Một file cho mỗi ngôn ngữ (định dạng theo ngôn ngữ)

Điều này cho phép:

- Dễ dàng di chuyển từ các công cụ i18n khác
- Hỗ trợ cho các quy trình dịch tự động
- Tổ chức rõ ràng các bản dịch thành các file riêng biệt theo từng ngôn ngữ

## Một File với Nhiều Bản Dịch

Dùng định dạng này khi:

- Lặp nhanh trong code.
- Tích hợp liền mạch với Studio.

Đặt trường `locale` để viết mỗi ngôn ngữ một tệp:

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// Nội dung helloWorld với các bản dịch đa ngôn ngữ
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.vi.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "vi", // Quan trọng
  "content": {
    "multilingualContent": "Tiêu đề của thành phần của tôi",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> Quan trọng: trường `locale` cho Intlayer biết tệp thuộc ngôn ngữ nào.

> Lưu ý: ở cả hai định dạng, tên tệp phải khớp `*.content.{ts,tsx,js,jsx,mjs,cjs,json}`. Hậu tố `.[locale]` chỉ là quy ước đặt tên tùy chọn.

### Cấu hình toàn cầu cho các tệp theo từng Locale

Đặt locale mặc định cho tệp theo ngôn ngữ trong `intlayer.config.ts`:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

Khi đó các tệp này mặc định là tiếng Anh, gồm cả tệp `.content` do lệnh `extract` và trình biên dịch tạo ra. (Xem [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md).)

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

## Định dạng theo từng locale

Phù hợp cho:

- Bạn muốn phiên bản hóa hoặc ghi đè các bản dịch một cách độc lập.
- Bạn đang tích hợp các quy trình dịch máy hoặc dịch thủ công.

Khuyến nghị cho hầu hết trường hợp: mọi bản dịch ở một chỗ.

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // Quan trọng
  content: { multilingualContent: "Title of my component" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // Quan trọng
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // Quan trọng
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Tốt nhất khi dùng trình chỉnh sửa trực quan của Intlayer hoặc quản lý bản dịch trong mã.

## Kết hợp các định dạng

Bạn có thể kết hợp hai định dạng cho cùng một khóa nội dung. Ví dụ:

- Khai báo nội dung cơ sở của bạn một cách tĩnh trong một file như index.content.ts.
- Thêm hoặc ghi đè các bản dịch cụ thể trong các file riêng biệt như index.fr.content.ts hoặc index.content.json.

Hữu ích khi:

- Bạn muốn định nghĩa cấu trúc nội dung ban đầu trong code.
- Bạn dự định bổ sung hoặc hoàn thiện các bản dịch sau này bằng cách sử dụng Studio hoặc các công cụ tự động.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### Ví dụ

Một tệp theo ngôn ngữ và một tệp đa ngôn ngữ dùng chung khóa:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "Tiêu đề của thành phần của tôi",
    projectName: "Dự án của tôi",
  },
} satisfies Dictionary;

// Xuất nội dung helloWorldContent mặc định
export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer tự động hợp nhất các file đa ngôn ngữ và theo từng locale.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // Ngôn ngữ mặc định là ENGLISH, nên nó sẽ trả về nội dung bằng tiếng ANH

console.log(JSON.stringify(intlayer, null, 2));
// Kết quả:
// {
//  "multilingualContent": "Tiêu đề của thành phần của tôi",
//  "projectName": "Dự án của tôi"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// Kết quả:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "Dự án của tôi"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// Kết quả:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "Dự án của tôi"
// }
```

### Tạo Dịch Tự Động

Dùng [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) để điền các bản dịch còn thiếu bằng dịch vụ bạn chọn.

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Điều gì xảy ra nếu một tệp ngôn ngữ thiếu bản dịch trong Intlayer?">

Trường thiếu được đọc từ `defaultLocale`. Với locale vùng như `fr-CA`, Intlayer thử `fr` trước. Để sinh giá trị còn thiếu thay vì dùng dự phòng, chạy `npx intlayer fill`. Xem [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md).

</Question>

<Question title="Tệp nào thắng khi hai tệp nội dung khai báo cùng khóa và trường?">

Intlayer gộp mọi từ điển dùng chung một khóa, nên các trường khác nhau được kết hợp. Với cùng một trường, từ điển có `priority` cao hơn thắng, và từ điển viết tay ghi đè từ điển được điền tự động. Mặc định, tệp cục bộ cũng ghi đè nội dung từ xa. Xem [gộp từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

</Question>

</FAQ>
