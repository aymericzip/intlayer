---
createdAt: 2025-03-13
updatedAt: 2026-12-26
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
    changes: "Thêm cấu hình toàn cục. Thêm biến `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Dịch Tệp Khai Báo Nội Dung Tự Động Điền

Tự động điền các file khai báo nội dung trong CI để phát triển nhanh hơn.

![Lệnh npx intlayer fill dịch một tiêu đề sang tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## Hiểu về hành vi

Lệnh `fill` có hai chế độ, đặt bằng `--mode`:

- **Complete** (mặc định): chỉ điền nội dung còn thiếu của mỗi locale, vào file hiện tại hoặc file bạn chỉ định. Các bản dịch đã có được bỏ qua.
- **Review**: điền **toàn bộ** nội dung của mỗi locale, vào file hiện tại hoặc file bạn chỉ định.

Lệnh `fill` xử lý các file khai báo nội dung cục bộ của bạn, không xử lý nội dung từ xa của Studio, vì Studio tự quản lý bản dịch.
Các file thông điệp được đọc qua [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) cũng được điền, theo định dạng riêng của chúng.

Các file được tạo cạnh một khai báo nội dung mang `filled` trong siêu dữ liệu từ điển. Intlayer không dịch lại file như vậy.

Intlayer đọc chỉ dẫn autofill theo thứ tự này:

- Từ `.content.{ts|js|json}` của bạn → hướng dẫn `fill`
- Từ file cấu hình `intlayer.config.ts` của bạn → `fill` của content rule cho file đó
- Sẽ được đặt thành `true` theo mặc định nếu không có

Với file khai báo nội dung theo từng locale, mỗi locale khác được ghi cạnh nó: `example.en.content.ts` tạo ra `example.fr.content.json`, `example.es.content.json`…

## Hành Vi Mặc Định

Mặc định `fill` là `true`: `intlayer fill` ghi bản dịch vào chính file nội dung, trừ khi content rule của file gửi chúng đi nơi khác. Bạn có thể thay đổi:

### Tùy Chọn Cấu Hình Toàn Cục

1. **`fill: true` (mặc định)** - Tự động điền tất cả các locale và chỉnh sửa tệp hiện tại
2. **`fill: false`** - Vô hiệu hóa tự động điền cho tệp nội dung này
3. **`fill: "./relative/path/to/file"`** - Ghi vào file này, đường dẫn tính từ file hiện tại, file này được giữ nguyên
4. **`fill: "/absolute/path/to/file"`** - Ghi vào file này, đường dẫn tính từ thư mục gốc của dự án (`baseDir` trong `intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - Ghi vào đường dẫn tuyệt đối này của hệ điều hành, bên trong dự án
6. **`fill: { [key in Locales]?: string }`** - Tạo/cập nhật tệp được chỉ định cho từng locale

### Thay Đổi Hành Vi trong v7

Trong v7, `autoFill` được đổi tên thành `fill` và hành vi đã thay đổi:

- **`fill: true`** - Viết lại tệp hiện tại với nội dung đã điền cho tất cả các locale
- **`fill: "path/to/file"`** - Điền vào tệp được chỉ định mà không sửa đổi tệp hiện tại
- **`fill: false`** - Vô hiệu hóa hoàn toàn tính năng tự động điền

Khi dùng đường dẫn, các file khai báo nội dung tạo thành quan hệ _master-slave_: file chính (master) là nguồn dữ liệu chính xác. Sau khi cập nhật nó, hãy chạy `intlayer fill` để áp dụng thay đổi cho các file dẫn xuất (đã điền).

### Tùy Chỉnh Theo Locale

Bạn cũng có thể tùy chỉnh hành vi cho từng locale bằng cách sử dụng một đối tượng:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Khuyến nghị: tránh lỗi kiểu "Property 'pl' is missing" ở t()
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

export default config;
```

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

File ở trên là một [file khai báo nội dung theo từng locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) dùng chỉ dẫn `fill`.

- [tệp khai báo nội dung theo từng locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

Chạy:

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
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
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

Trường `fill` cũng hỗ trợ đường dẫn tuyệt đối, tính từ thư mục gốc của dự án (`baseDir`).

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
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // Nội dung của bạn
  },
};
```

Điều này sẽ tạo ra:

- `./index.fr.content.json`
- `./index.es.content.json`

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Intlayer có thể tự động dịch tệp JSON của next-intl hoặc i18next bằng AI không?">

Có. Khai báo các tệp bằng một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md), rồi chạy `npx intlayer fill`. Lệnh ghi các bản dịch còn thiếu theo đúng định dạng của thư viện và giữ nguyên các bản đã có.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="intlayer fill có ghi đè các bản dịch hiện có của tôi không?">

Mặc định thì không. Chế độ `complete` chỉ điền những gì còn thiếu ở mỗi locale và bỏ qua các bản dịch đã có. Truyền `--mode review` khi bạn muốn AI duyệt lại toàn bộ nội dung của từng locale. Để bảo vệ hoàn toàn một tệp, hãy đặt `fill: false` trong khai báo nội dung của nó, hoặc đặt trong content rule bao phủ tệp đó.

</Question>

<Question title="Tại sao intlayer fill bỏ qua một tệp nội dung của tôi?">

Kiểm tra ba điều. Tệp đó, hoặc content rule của nó, có thể đặt `fill: false`. Tệp được tạo ra từ lượt chạy trước mang `filled: true` trong metadata và Intlayer không dịch lại, nên hãy sửa tệp nguồn. Cuối cùng, lệnh chỉ đọc các tệp khai báo cục bộ: nội dung quản lý trong Studio có quy trình dịch riêng.

</Question>

</FAQ>
