---
createdAt: 2025-03-13
updatedAt: 2026-12-20
priority: 8
title: "Auto Fill: tự động dịch nội dung còn thiếu"
description: "Dùng auto fill của Intlayer để tạo bản dịch còn thiếu từ locale nguồn và ghi vào đúng file nội dung."
keywords:
  - Tự Động Điền
  - Tự Động Hóa Nội Dung
  - Nội Dung Động
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Thay `dictionary.fill` bằng `fill` của content rules. Các file thông điệp (next-intl, i18next…) cũng được điền"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Đổi tên `autoFill` thành `fill` và cập nhật hành vi"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Thêm cấu hình toàn cục"
  - version: 6.0.0
    date: 2025-09-17
    changes: "Thêm biến `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Dịch Tệp Khai Báo Nội Dung Tự Động Điền

**Các tệp khai báo nội dung tự động điền** trong CI của bạn là một cách để tăng tốc quy trình phát triển.

## Hiểu về hành vi

Lệnh `fill` bao gồm hai chế độ:

- **Complete**: Tự động điền tất cả nội dung bị thiếu cho mỗi locale và chỉnh sửa tệp hiện tại hoặc tệp khác nếu được chỉ định. Nói cách khác, chế độ complete sẽ bỏ qua việc dịch nội dung hiện có nếu đã được dịch.
- **Review**: Tự động điền **tất cả** nội dung cho mỗi locale và tạo cho một tệp cụ thể hoặc tệp khác nếu được chỉ định.

Lệnh `fill` sẽ xử lý tất cả các tệp khai báo nội dung locale của bạn. Nói cách khác, nó sẽ không xử lý nội dung từ xa của bạn từ Studio. Studio bao gồm hệ thống quản lý bản dịch của riêng nó.
Các file thông điệp được đọc qua [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) cũng được điền, theo định dạng riêng của chúng.

Các tệp được tạo mới bao gồm một hướng dẫn `filled` như siêu dữ liệu từ điển. Hướng dẫn này sẽ được Intlayer sử dụng để biết liệu tệp đã được điền tự động hay không, và bỏ qua tệp này khỏi việc dịch lại nếu có.

Intlayer cũng sẽ xem xét hướng dẫn sau để điền tự động:

- Từ `.content.{ts|js|json}` của bạn → hướng dẫn `fill`
- Từ file cấu hình `intlayer.config.ts` của bạn → `fill` của content rule cho file đó
- Sẽ được đặt thành `true` theo mặc định nếu không có

Với file khai báo nội dung theo từng locale, mỗi locale khác được ghi cạnh nó: `example.en.content.ts` tạo ra `example.fr.content.json`, `example.es.content.json`…

## Hành Vi Mặc Định

Theo mặc định, `fill` được đặt là `true` toàn cục, có nghĩa là Intlayer sẽ tự động điền tất cả các tệp nội dung và chỉnh sửa chính tệp đó. Hành vi này có thể được tùy chỉnh theo nhiều cách:

### Tùy Chọn Cấu Hình Toàn Cục

1. **`fill: true` (mặc định)** - Tự động điền tất cả các locale và chỉnh sửa tệp hiện tại
2. **`fill: false`** - Vô hiệu hóa tự động điền cho tệp nội dung này
3. **`fill: "path/to/file"`** - Tạo/cập nhật tệp được chỉ định mà không chỉnh sửa tệp hiện tại
4. **`fill: { [key in Locales]?: string }`** - Tạo/cập nhật tệp được chỉ định cho từng locale

### Thay Đổi Hành Vi trong v7

Trong v7, hành vi của lệnh `fill` đã được cập nhật:

- **`fill: true`** - Viết lại tệp hiện tại với nội dung đã điền cho tất cả các locale
- **`fill: "path/to/file"`** - Điền vào tệp được chỉ định mà không sửa đổi tệp hiện tại
- **`fill: false`** - Vô hiệu hóa hoàn toàn tính năng tự động điền

Khi sử dụng tùy chọn đường dẫn để ghi vào một tệp khác, cơ chế điền hoạt động thông qua mối quan hệ _master-slave_ giữa các tệp khai báo nội dung. Tệp chính (master) đóng vai trò là nguồn dữ liệu chính xác, và khi nó được cập nhật, Intlayer sẽ tự động áp dụng những thay đổi đó cho các tệp khai báo dẫn xuất (đã điền) được chỉ định bởi đường dẫn.

### Tùy Chỉnh Theo Locale

Bạn cũng có thể tùy chỉnh hành vi cho từng locale bằng cách sử dụng một đối tượng:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Khuyến nghị để tránh lỗi Property 'pl' is missing in type '{ en: string; xxx }' trong hàm t của bạn nếu
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // Điền và chỉnh sửa tệp hiện tại cho tiếng Anh
      fr: "./translations/fr.json", // Tạo tệp riêng cho tiếng Pháp
      pl: false, // Tắt fill cho tiếng Ba Lan
    },
  },
};
```

Điều này cho phép bạn có các hành vi điền khác nhau cho các locale khác nhau trong cùng một dự án.

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "Đây là một ví dụ về nội dung",
  },
} satisfies Dictionary;

export default exampleContent;
```

Dưới đây là một [tệp khai báo nội dung theo từng locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) sử dụng chỉ dẫn `fill`.

- [tệp khai báo nội dung theo từng locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

Sau đó, khi bạn chạy lệnh sau:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer sẽ tự động tạo tệp khai báo dẫn xuất tại `src/components/example/example.content.json`, điền vào tất cả các locale chưa được khai báo trong tệp chính.

```json5 fileName="src/components/example/example.content.json"
{
  "key": "example",
  "content": {
    "contentExample": {
      "nodeType": "translation",
      "translation": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
}
```

Sau đó, cả hai tệp khai báo sẽ được hợp nhất thành một từ điển duy nhất, có thể truy cập bằng cách sử dụng hook tiêu chuẩn `useIntlayer("example")` (react) / composable (vue).

## Cấu hình toàn cục

Nơi bản dịch được ghi được đặt bằng trường `fill` của [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trong `intlayer.config.ts`. `fill: true` là mặc định, và `fill: false` tắt fill.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // Tất cả file .content: bản dịch được ghi vào file khác
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // File thông điệp của một thư viện: một file cho mỗi locale
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // Nguồn chỉ đọc, bản dịch ở thư mục khác
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // Không có tiếng Tây Ban Nha
      },
    },
  ],
};

export default config;
```

Bản dịch được ghi, theo thứ tự này, vào `fill` của file nội dung, `fill` của rule của nó, `content` của rule nếu nó phụ thuộc vào `{{locale}}`, nếu không thì vào cùng file.

## Định dạng tệp tự động điền

Định dạng được khuyến nghị cho các tệp khai báo tự động điền là **JSON**, giúp tránh các ràng buộc về định dạng. Tuy nhiên, Intlayer cũng hỗ trợ các định dạng `.ts`, `.js`, `.mjs`, `.cjs` và các định dạng khác.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // Nội dung của bạn
  },
};
```

Điều này sẽ tạo tệp tại:

```
src/components/example/example.filled.content.ts
```

> Việc tạo các tệp `.js`, `.ts` và các tệp tương tự hoạt động như sau:
>
> - Nếu tệp đã tồn tại, Intlayer sẽ phân tích nó bằng cách sử dụng AST (Cây cú pháp trừu tượng) để xác định từng trường và chèn các bản dịch còn thiếu.
> - Nếu tệp không tồn tại, Intlayer sẽ tạo tệp đó bằng cách sử dụng mẫu tệp khai báo nội dung mặc định.

## Đường dẫn tuyệt đối

Trường `fill` cũng hỗ trợ các đường dẫn tuyệt đối.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // Nội dung của bạn
  },
};
```

Điều này sẽ tạo tệp tại:

```
/messages/example.content.json
```

## Tự động tạo tệp khai báo nội dung theo từng locale

Trường `fill` cũng hỗ trợ tạo các tệp khai báo nội dung **theo từng locale**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // Nội dung của bạn
  },
};
```

Điều này sẽ tạo hai tệp riêng biệt:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> Trong trường hợp này, nếu đối tượng không chứa tất cả các locale, Intlayer sẽ bỏ qua việc tạo các locale còn lại.

## Lọc tự động điền cho locale cụ thể

Sử dụng một đối tượng cho trường `fill` cho phép bạn áp dụng bộ lọc và chỉ tạo các tệp locale cụ thể.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Nội dung của bạn
  },
};
```

Điều này chỉ tạo tệp dịch tiếng Pháp.

## Biến đường dẫn

Bạn có thể sử dụng các biến bên trong đường dẫn `fill` để giải quyết động các đường dẫn đích cho các tệp được tạo ra.

**Các biến có sẵn:**

- `{{locale}}` – Mã locale (ví dụ: `fr`, `es`)
- `{{fileName}}` – Tên tệp (ví dụ: `index`)
- `{{key}}` – Khóa từ điển (ví dụ: `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // Nội dung của bạn
  },
};
```

Điều này sẽ tạo ra:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.content.json",
  content: {
    // Nội dung của bạn
  },
};
```

Điều này sẽ tạo ra:

- `./index.content.json`
- `./index.content.json`
