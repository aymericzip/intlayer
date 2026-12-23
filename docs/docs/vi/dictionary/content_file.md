---
createdAt: 2025-02-07
updatedAt: 2026-12-22
priority: 8
title: "File khai báo nội dung (.content.ts)"
description: "Khai báo nội dung đa ngôn ngữ trong file .content cạnh component: định dạng hỗ trợ, phần mở rộng file và cách Intlayer tìm chúng."
keywords:
  - Tệp Nội Dung
  - Tài liệu
  - Intlayer
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Mô tả cú pháp `$` của các nút nội dung trong file JSON và YAML"
  - version: 9.9.0
    date: 2026-11-25
    changes: "Thêm liên kết đến hướng dẫn xác thực bằng schema"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Giới thiệu nội dung dựa trên lựa chọn"
  - version: 8.10.0
    date: 2026-05-19
    changes: "Thêm hỗ trợ cho các định dạng tệp YAML và Markdown"
  - version: 8.9.0
    date: 2026-05-12
    changes: "Thêm loại nút nội dung `plural`"
  - version: 8.0.0
    date: 2026-01-28
    changes: "Thêm kiểu nút nội dung `html`. Rename `live` import mode to `fetch` to better describe the underlying mechanism. Thêm tùy chọn từ điển `location` và `schema`"
  - version: 7.5.13
    date: 2026-01-10
    changes: "Thêm hỗ trợ cho các định dạng tệp JSON5 và JSONC"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Thêm hỗ trợ định dạng ICU và i18next"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Đổi tên `autoFill` thành `fill`"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Thêm tài liệu cho các trường"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Tệp Nội Dung

<iframe title="i18n, Markdown, JSON… một giải pháp duy nhất để quản lý tất cả | Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/1VHgSY_j9_I?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Tệp Nội Dung là gì?

Tệp nội dung trong Intlayer là một tệp chứa các định nghĩa từ điển.
Những tệp này khai báo nội dung văn bản, bản dịch và tài nguyên của ứng dụng của bạn.
Các tệp nội dung được Intlayer xử lý để tạo ra các từ điển.

Các từ điển sẽ là kết quả cuối cùng mà ứng dụng của bạn sẽ nhập khẩu bằng cách sử dụng hook `useIntlayer`.

### Các Khái Niệm Chính

#### Từ điển

Một từ điển là một tập hợp có cấu trúc của nội dung được tổ chức theo các khóa. Mỗi từ điển bao gồm:

- **Khóa**: Một định danh duy nhất cho từ điển
- **Nội dung**: Các giá trị nội dung thực tế (văn bản, số, đối tượng, v.v.)
- **Metadata**: Thông tin bổ sung như tiêu đề, mô tả, thẻ, v.v.

#### Tệp Nội Dung

Ví dụ về tệp nội dung:

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  insert,
  file,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string;
      numberContent: number;
      booleanContent: boolean;
      javaScriptContent: string;
    };
  };
  multilingualContent: string;
  quantityContent: string;
  pluralContent: string;
  conditionalContent: string;
  selectContent: string;
  genderContent: string;
  markdownContent: never;
  htmlContent: never;
  externalContent: string;
  insertionContent: string;
  nestedContent: string;
  fileContent: string;
  jsxContent: ReactNode;
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Xin chào Thế giới", // Nội dung chuỗi
        numberContent: 123, // Nội dung số
        booleanContent: true, // Nội dung boolean
        javaScriptContent: `${process.env.NODE_ENV}`, // Nội dung JavaScript
      },
    },
    multilingualContent: t({
      en: "Nội dung tiếng Anh",
      "en-GB": "Nội dung tiếng Anh (UK)",
      fr: "Nội dung tiếng Pháp",
      es: "Nội dung tiếng Tây Ban Nha",
    }),
    quantityContent: enu({
      "<-1": "Ít hơn âm một chiếc xe",
      "-1": "Âm một chiếc xe",
      "0": "Không có xe nào",
      "1": "Một chiếc xe",
      ">5": "Một vài chiếc xe",
      ">19": "Nhiều chiếc xe",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "Xác thực được bật",
      false: "Xác thực bị tắt",
    }),
    selectContent: select({
      draft: "Bài viết này là bản nháp",
      published: "Bài viết này đã được đăng",
      fallback: "Trạng thái không xác định",
    }),
    genderContent: gender({
      male: "Anh ấy là một nhà phát triển",
      female: "Cô ấy là một nhà phát triển",
      fallback: "Họ là một nhà phát triển",
    }),
    insertionContent: insert("Xin chào {{name}}!"),
    nestedContent: nest(
      "navbar", // Khóa của từ điển để lồng vào
      "login.button" // [Tùy chọn] Đường dẫn đến nội dung để lồng vào
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# Ví dụ Markdown"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * Chỉ có sẵn khi sử dụng `react-intlayer` hoặc `next-intlayer`
     */
    jsxContent: <h1>Tiêu đề của tôi</h1>,
  },
} satisfies Dictionary<Content>; // [tùy chọn] Dictionary là generic và cho phép bạn củng cố định dạng của từ điển
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "Xin chào Thế giới",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "en": "Nội dung tiếng Anh",
        "en-GB": "Nội dung tiếng Anh (UK)",
        "fr": "Nội dung tiếng Pháp",
        "es": "Nội dung tiếng Tây Ban Nha",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "Không có xe",
        "1": "Một chiếc xe",
        "<-1": "Ít hơn âm một chiếc xe",
        "-1": "Âm một chiếc xe",
        ">5": "Một vài chiếc xe",
        ">19": "Nhiều chiếc xe",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "Xác thực được bật",
        "false": "Xác thực bị tắt",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "Bài viết này là bản nháp",
        "published": "Bài viết này đã được đăng",
        "fallback": "Trạng thái không xác định",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "Anh ấy là một nhà phát triển",
        "female": "Cô ấy là một nhà phát triển",
        "fallback": "Họ là một nhà phát triển",
      },
    },
    "insertionContent": {
      "$insert": "Xin chào {{name}}!",
    },
    "nestedContent": {
      "$nest": "app",
    },
    "markdownContent": {
      "$md": "# Ví dụ Markdown",
    },
    "htmlContent": {
      "$html": "<p>Hello <strong>World</strong></p>",
    },
    "fileContent": {
      "$file": "./path/to/file.txt",
    },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["Tiêu đề của tôi"],
      },
    },
  },
}
```

#### Các nút nội dung

Các nút nội dung là các khối xây dựng của nội dung từ điển. Chúng có thể là:

- **Giá trị nguyên thủy**: chuỗi, số, boolean, null, undefined
- **Node kiểu**: Các loại nội dung đặc biệt như bản dịch, điều kiện, markdown, v.v.
- **Hàm**: Nội dung động có thể được đánh giá tại thời gian chạy [xem Function Fetching](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/function_fetching.md)
- **Nội dung số nhiều**: Xem Nội dung số nhiều [Xem Nội dung số nhiều](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md)
- **Nội dung lồng nhau**: Tham chiếu đến các từ điển khác

#### Các loại nội dung

Intlayer hỗ trợ nhiều loại nội dung thông qua các node kiểu:

- **Nội dung bản dịch**: Văn bản đa ngôn ngữ với các giá trị theo từng locale [xem Nội dung bản dịch](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/translation.md)
- **Nội dung Điều kiện**: Nội dung có điều kiện dựa trên các biểu thức boolean [xem Nội dung Điều kiện](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/condition.md)
- **Nội dung Liệt kê**: Nội dung thay đổi dựa trên các giá trị được liệt kê [xem Nội dung Liệt kê](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/enumeration.md)
- **Nội dung Chèn**: Nội dung có thể được chèn vào các nội dung khác [xem Nội dung Chèn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md)
- **Nội dung Markdown**: Nội dung văn bản phong phú ở định dạng Markdown [xem Nội dung Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md)
- **Nội dung HTML**: Nội dung HTML phong phú với các component tùy chỉnh tùy chọn [xem Nội dung HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/html.md)
- **Nội dung Lồng nhau**: Tham chiếu đến các từ điển khác [xem Nội dung Lồng nhau](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/nesting.md)
- **Nội dung Giới tính**: Nội dung thay đổi dựa trên giới tính [xem Nội dung Giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md)
- **Nội dung dựa trên lựa chọn**: Nội dung thay đổi dựa trên các giá trị chuỗi tùy ý [xem Nội dung dựa trên lựa chọn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/select.md)
- **Nội dung Tệp**: Tham chiếu đến các tệp bên ngoài [xem Nội dung Tệp](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/file.md)

## Cấu trúc Từ điển

Một từ điển trong Intlayer được định nghĩa bởi kiểu `Dictionary` và chứa một số thuộc tính điều khiển hành vi của nó:

### Thuộc tính Bắt buộc

#### `key` (string)

Định danh cho từ điển. Nếu nhiều từ điển có cùng một key, Intlayer sẽ tự động hợp nhất chúng.

> Sử dụng quy tắc đặt tên kebab-case (ví dụ: `"about-page-meta"`).

#### Content (string | number | boolean | object | array | function)

Thuộc tính `content` chứa dữ liệu thực tế của từ điển và hỗ trợ:

- **Giá trị nguyên thủy**: chuỗi, số, boolean, null, undefined
- **Typed nodes**: Các loại nội dung đặc biệt sử dụng các hàm trợ giúp của Intlayer
- **Đối tượng lồng nhau**: Cấu trúc dữ liệu phức tạp
- **Mảng**: Bộ sưu tập nội dung
- **Hàm**: Đánh giá nội dung động

### Thuộc tính tùy chọn

#### `title` (string)

Tiêu đề dễ đọc cho con người của từ điển giúp nhận diện nó trong các trình soạn thảo và hệ thống CMS. Điều này đặc biệt hữu ích khi quản lý số lượng lớn từ điển hoặc khi làm việc với các giao diện quản lý nội dung.

**Ví dụ:**

```typescript
{
  key: "about-page-meta",
  title: "Metadata Trang Giới Thiệu",
  content: { /* ... */ }
}
```

#### `description` (string)

Mô tả chi tiết giải thích mục đích của từ điển, hướng dẫn sử dụng và các lưu ý đặc biệt. Mô tả này cũng được sử dụng làm ngữ cảnh cho việc tạo bản dịch bằng AI, giúp duy trì chất lượng và sự nhất quán của bản dịch.

**Ví dụ:**

```typescript
{
  key: "about-page-meta",
  description: [
    "Từ điển này quản lý metadata của Trang Giới Thiệu",
    "Xem xét các thực hành tốt cho SEO:",
    "- Tiêu đề nên có độ dài từ 50 đến 60 ký tự",
    "- Mô tả nên có độ dài từ 150 đến 160 ký tự",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

Mảng các chuỗi dùng để phân loại và tổ chức các từ điển. Các thẻ cung cấp ngữ cảnh bổ sung và có thể được sử dụng để lọc, tìm kiếm hoặc tổ chức các từ điển trong các trình soạn thảo và hệ thống CMS.

**Ví dụ:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Chỉ định bộ định dạng để sử dụng cho nội dung từ điển. Điều này cho phép sử dụng các cú pháp định dạng thông báo khác nhau.

- `'intlayer'`: Bộ định dạng Intlayer mặc định.
- `'icu'`: Sử dụng định dạng thông báo ICU.
- `'i18next'`: Sử dụng định dạng thông báo i18next.

**Ví dụ:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

Chuyển đổi từ điển thành từ điển theo từng locale, trong đó mỗi trường được khai báo trong nội dung sẽ tự động được chuyển thành một nút dịch. Khi thuộc tính này được thiết lập:

- Từ điển được xử lý như một từ điển đơn ngữ
- Mỗi trường trở thành một nút dịch cho ngôn ngữ cụ thể đó
- Bạn KHÔNG nên sử dụng các nút dịch (`t()`) trong nội dung khi sử dụng thuộc tính này
- Nếu không có thuộc tính này, từ điển sẽ được xử lý như một từ điển đa ngôn ngữ

> Xem [Khai báo nội dung theo ngôn ngữ trong Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) để biết thêm thông tin.

- [Khai báo nội dung theo ngôn ngữ trong Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

**Ví dụ:**

```jsonc
// Từ điển theo ngôn ngữ
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // Đây trở thành nút dịch cho 'en'
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

Tên của một schema được khai báo trong trường `schemas` của cấu hình Intlayer. Nếu được đặt, nội dung sẽ được xác thực theo schema này cho mọi locale khi build, và được định kiểu theo schema đó trong editor của bạn. Xem [Xác thực từ điển bằng schema](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/schema.md).

**Ví dụ:**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('local' | 'remote' | 'hybrid' | string)

Chỉ ra vị trí của từ điển và kiểm soát cách nó đồng bộ với CMS:

- `'local'`: Từ điển được quản lý chỉ ở cục bộ. Nó sẽ không được đẩy lên CMS từ xa. Sử dụng điều này cho nội dung phải ở lại trong codebase của bạn.
- `'remote'`: Từ điển được quản lý chỉ từ xa. Sau khi đẩy lên CMS, nó sẽ bị tách khỏi tệp cục bộ. Tại thời điểm tải nội dung, từ điển từ xa sẽ được kéo từ CMS. Một tệp `.content` với vị trí `remote` sẽ bị bỏ qua sau lần đẩy ban đầu.
- `'hybrid'`: Từ điển được quản lý cả cục bộ và từ xa. Sau khi đẩy lên CMS, nó sẽ giữ đồng bộ, các thay đổi từ tệp cục bộ được đẩy lên CMS, và các thay đổi từ xa có thể được kéo về tệp cục bộ.
- `string` (vd. `'plugin'`): Từ điển được quản lý bởi một plugin hoặc nguồn tùy chỉnh. Khi bạn cố gắng đẩy nó, hệ thống sẽ hỏi bạn phải làm gì.

**Ví dụ:**

```typescript
{
  key: "about-page",
  location: "local", // Nội dung chỉ ở lại trong codebase của bạn
  content: {
    title: "About Us"
  }
}
```

#### `fill` (Fill)

Hướng dẫn tự động điền nội dung từ điển từ các nguồn bên ngoài. Điều này có thể được cấu hình toàn cục trong `intlayer.config.ts` hoặc theo từng từ điển. Hỗ trợ nhiều định dạng:

- **`true`**: Bật tính năng điền cho tất cả các ngôn ngữ
- **`false`**: Tắt tính năng điền cho tất cả các ngôn ngữ
- **`string`**: Đường dẫn tới một tệp đơn hoặc mẫu với các biến
- **`object`**: Đường dẫn tệp theo từng ngôn ngữ

**Ví dụ:**

```jsonc
// Tắt tính năng điền
{
  "fill": false
}
// Tệp đơn
{
  "fill": "./translations/aboutPage.content.json"
}
// Mẫu với các biến
{
  "fill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// Cấu hình chi tiết theo từng ngôn ngữ
{
  "fill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**Các biến có sẵn:**

- `{{locale}}` – Mã ngôn ngữ (ví dụ: `fr`, `es`)
- `{{fileName}}` – Tên tệp (ví dụ: `example`)
- `{{key}}` – Khóa từ điển (ví dụ: `example`)

> Xem thêm [Cấu hình Tự động điền trong Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/autoFill.md) để biết thêm thông tin.

- [Cấu hình Tự động điền trong Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/autoFill.md)

##### `priority` (number)

Chỉ định độ ưu tiên của từ điển để giải quyết xung đột. Khi có nhiều từ điển cùng chứa một khóa, từ điển có số ưu tiên cao nhất sẽ ghi đè lên các từ điển khác. Điều này hữu ích để quản lý thứ bậc nội dung và ghi đè.

**Ví dụ:**

```typescript
// Từ điển cơ sở
{
  key: "welcome-message",
  priority: 1,
  content: { message: "Welcome!" }
}

// Từ điển ghi đè
{
  key: "welcome-message",
  priority: 10,
  content: { message: "Chào mừng bạn đến với dịch vụ cao cấp của chúng tôi!" }
}
// Điều này sẽ ghi đè từ điển cơ sở
```

#### `item` (số)

Được sử dụng cùng với Bộ sưu tập (Collections), trường này xác định vị trí của mục trong bộ sưu tập. Nó cho phép bạn xây dựng các bộ sưu tập có thứ tự của các mục được địa phương hóa có thể chọn bằng chỉ mục tại thời gian chạy.

- [Bộ sưu tập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/collections.md)

**Ví dụ:**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

> Xem [Bộ sưu tập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/collections.md) để biết thêm thông tin.

- [Bộ sưu tập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/collections.md)

#### `variant` (chuỗi)

Được sử dụng cùng với Các biến thể (Variants), trường này xác định các giải pháp thay thế nội dung được đặt tên. Nó cho phép bạn chuyển đổi giữa các biến thể khác nhau của cùng một khóa từ điển tại thời gian chạy mà không cần thay đổi mã (ví dụ: đối với thử nghiệm A/B, biểu ngữ theo mùa). Nếu không được cung cấp, it được coi là biến thể mặc định.

- [Biến thể](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/variants.md)

**Ví dụ:**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

> Xem [Biến thể](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/variants.md) để biết thêm thông tin.

- [Biến thể](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/variants.md)

### Thuộc tính CMS

#### `version` (string)

Định danh phiên bản cho các từ điển từ xa. Giúp theo dõi phiên bản của từ điển đang được sử dụng, đặc biệt hữu ích khi làm việc với các hệ thống quản lý nội dung từ xa.

#### `importMode` ('static' | 'dynamic' | 'fetch')

Chế độ nhập khẩu xác định cách từ điển của bạn được nhập khẩu vào ứng dụng của bạn.

- `'static'`: Từ điển được nhập khẩu tĩnh tại thời điểm build. Đây là chế độ mặc định.
- `'dynamic'`: Từ điển được nhập khẩu động tại thời gian chạy bằng cách sử dụng API suspense.
- `'fetch'`: Từ điển được nhập khẩu động bằng cách sử dụng API Live Content.

Nếu được đặt, thuộc tính này sẽ ghi đè `importMode` toàn cục được định nghĩa trong `the `dictionary`property of`intlayer.config.ts``.

### Thuộc tính Hệ thống (Tự động tạo)

Các thuộc tính này được Intlayer tự động tạo và không nên chỉnh sửa thủ công:

#### `$schema` (string)

Schema JSON được sử dụng để xác thực cấu trúc của từ điển. Được Intlayer tự động thêm vào để đảm bảo tính toàn vẹn của từ điển.

#### `id` (string)

Đối với các từ điển từ xa, đây là định danh duy nhất của từ điển trên máy chủ từ xa. Được sử dụng để lấy và quản lý nội dung từ xa.

#### `projectIds` (string[])

Đối với các từ điển từ xa, mảng này chứa các ID của các dự án có thể sử dụng từ điển này. Một từ điển từ xa có thể được chia sẻ giữa nhiều dự án.

#### `localId` (LocalDictionaryId)

Định danh duy nhất cho các từ điển cục bộ. Được Intlayer tự động tạo để giúp xác định từ điển và xác định xem nó là cục bộ hay từ xa, cùng với vị trí của nó.

#### `localIds` (LocalDictionaryId[])

Đối với các từ điển được gộp, mảng này chứa các ID của tất cả các từ điển đã được gộp lại với nhau. Hữu ích để theo dõi nguồn gốc của nội dung được gộp.

#### `filePath` (string)

Đường dẫn tệp của từ điển cục bộ, chỉ ra tệp `.content` mà từ điển được tạo ra từ đó. Giúp trong việc gỡ lỗi và theo dõi nguồn.

#### `versions` (string[])

Đối với các từ điển từ xa, mảng này chứa tất cả các phiên bản có sẵn của từ điển. Giúp theo dõi các phiên bản có thể sử dụng.

#### `filled` (true)

Chỉ ra liệu từ điển đã được tự động điền từ các nguồn bên ngoài hay chưa. Trong trường hợp có xung đột, các từ điển cơ sở sẽ ghi đè lên các từ điển được tự động điền.

## Các loại nút nội dung

Intlayer cung cấp một số loại nút nội dung chuyên biệt mở rộng các giá trị nguyên thủy cơ bản:

### Nội dung dịch (`t`)

Nội dung đa ngôn ngữ thay đổi theo locale:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

> Xem [Nội dung dịch (`t`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/translation.md) để biết thêm thông tin.

- [Nội dung dịch (`t`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/translation.md)

### Nội dung điều kiện (`cond`)

Nội dung thay đổi dựa trên các điều kiện boolean:

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "Người dùng đã đăng nhập",
  false: "Vui lòng đăng nhập để tiếp tục",
});
```

> Xem [Nội dung điều kiện (`cond`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/condition.md) để biết thêm thông tin.

- [Nội dung điều kiện (`cond`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/condition.md)

### Nội dung liệt kê (`enu`)

Nội dung thay đổi dựa trên các giá trị liệt kê:

```typescript
import { enu } from "intlayer";

statusContent: enu({
  pending: "Yêu cầu của bạn đang chờ xử lý",
  approved: "Yêu cầu của bạn đã được phê duyệt",
  rejected: "Yêu cầu của bạn đã bị từ chối",
});
```

> Xem [Nội dung liệt kê (`enu`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/enumeration.md) để biết thêm thông tin.

- [Nội dung liệt kê (`enu`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/enumeration.md)

### Nội dung số nhiều (`plural`)

Nội dung thay đổi dựa trên các quy tắc số nhiều:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

> Xem [Nội dung số nhiều Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md) để biết thêm thông tin.

- [Nội dung số nhiều Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md)

### Nội dung chèn (`insert`)

Nội dung có thể được chèn vào các nội dung khác:

```typescript
import { insert } from "intlayer";

insertionContent: insert("Đoạn văn bản này có thể được chèn vào bất cứ đâu");
```

> Xem [Nội dung chèn (`insert`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md) để biết thêm thông tin.

- [Nội dung chèn (`insert`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md)

### Nội dung lồng nhau (`nest`)

Tham chiếu đến các từ điển khác:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

> Xem [Nội dung lồng nhau (`nest`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/nesting.md) để biết thêm thông tin.

- [Nội dung lồng nhau (`nest`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/nesting.md)

### Nội dung Markdown (`md`)

Nội dung văn bản phong phú ở định dạng Markdown:

```typescript
import { md } from "intlayer";

markdownContent: md(
  "# Chào mừng\n\nĐây là văn bản **in đậm** với các [liên kết](https://example.com)"
);
```

> Xem [Nội dung Markdown (`md`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md) để biết thêm thông tin.

- [Nội dung Markdown (`md`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md)

### Nội dung HTML (`html`)

Nội dung HTML phong phú có thể sử dụng thẻ chuẩn hoặc component tùy chỉnh:

```typescript
import { html, file, t } from "intlayer";

// HTML nội tuyến
htmlContent: html("<p>Hello <strong>World</strong></p>");

// HTML theo từng ngôn ngữ từ các tệp bên ngoài
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  vi: html(file("./content.vi.html")),
});
```

> Xem [Nội dung HTML (`html`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/html.md) để biết thêm thông tin.

- [Nội dung HTML (`html`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/html.md)

### Nội dung theo giới tính (`gender`)

Nội dung thay đổi dựa trên giới tính:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "Anh ấy là một nhà phát triển",
  female: "Cô ấy là một nhà phát triển",
  fallback: "Họ là một nhà phát triển",
});
```

> Xem [Nội dung theo giới tính (`gender`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md) để biết thêm thông tin.

- [Nội dung theo giới tính (`gender`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md)

### Nội dung dựa trên lựa chọn (`select`)

Nội dung thay đổi dựa trên các giá trị chuỗi tùy ý, tương đương với ICU `select`:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

Sử dụng `select` khi yếu tố phân biệt không phải là một số lượng (`enu`), không phải là một boolean (`cond`) và cũng không phải là giới tính (`gender`). Ưu tiên tính năng này hơn so với việc lập chỉ mục (indexing) một đối tượng (object) thông thường bằng một giá trị trong thời gian chạy (runtime value): trình biên dịch (compiler) Intlayer không thể giải quyết tĩnh (statically resolve) các truy cập được tính toán động (dynamically computed access) như vậy.

> Xem [Nội dung dựa trên lựa chọn (`select`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/select.md) để biết thêm thông tin.

- [Nội dung dựa trên lựa chọn (`select`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/select.md)

### Nội dung tệp tin (`file`)

Tham chiếu đến các tệp tin bên ngoài:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

> Xem [Nội dung tệp tin (`file`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/file.md) để biết thêm thông tin.

- [Nội dung tệp tin (`file`) Tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/file.md)

## Tạo các tệp nội dung

### Cấu trúc cơ bản của tệp nội dung

Một file nội dung xuất một đối tượng mặc định thỏa mãn kiểu `Dictionary`:

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "Nội dung Trang Chào mừng",
  description:
    "Nội dung cho trang chào mừng chính bao gồm phần hero và các tính năng",
  tags: ["page", "welcome", "homepage"],
  content: {
    hero: {
      title: t({
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          en: "Bắt đầu",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          en: "Đăng ký",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          en: "Dễ sử dụng",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          en: "Giao diện trực quan cho mọi trình độ kỹ năng",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### File Nội dung JSON

Bạn cũng có thể tạo các tệp nội dung ở định dạng JSON:

```json
{
  "key": "welcome-page",
  "title": "Nội dung Trang Chào mừng",
  "description": "Nội dung cho trang chào mừng chính",
  "tags": ["trang", "chào mừng"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en": "Welcome to Our Platform",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en": "Build amazing applications with ease",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### Các nút nội dung trong JSON và YAML

Trong các file `.content.json` và `.content.yaml`, một nút nội dung là một object chứa một key `$` duy nhất, đặt theo tên hàm bạn gọi trong TypeScript:

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **Mỗi object một key nút.** Các tùy chọn của một nút là các thuộc tính `$` đặt bên cạnh nó: `$variable` trên `$plural` và `$select`, `$path` trên `$nest`.
- **Các nút có thể lồng nhau.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` là một nội dung chèn được dịch.
- **Mọi key `$` bên trong `content` đều là cú pháp.** Một key `$` không xác định, một key nút đặt cạnh một trường thường, hai key nút trong cùng một object, hoặc một thuộc tính đặt sai nút đều là lỗi, kèm theo file và đường dẫn nội dung (`content.title.$t.en`).
- **Escape các trường bắt đầu bằng `$`.** Viết `"$$price"` để khai báo trường `$price`. `$schema` ở gốc file không bị ảnh hưởng.
- **Nội dung chèn vẫn phải khai báo rõ ràng.** Một chuỗi chứa `{{name}}` vẫn là chuỗi, trừ khi bạn bọc nó trong `$insert` hoặc bật `contentAutoTransformation`.

> Các file viết theo dạng v9, `{ "nodeType": "translation", "translation": { … } }`, được chuyển đổi bởi `npx intlayer upgrade`. Xem [ghi chú migration v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/releases/v10.md#content-node-dung-cu-phap-dollar).

### File Nội dung Markdown

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Welcome to Our Platform

## Build amazing applications with ease
```

### File Nội dung YAML

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### Tệp Nội dung Theo Ngôn ngữ

Đối với từ điển theo từng ngôn ngữ, hãy chỉ định thuộc tính `locale`:

```typescript
typescript;
// welcome-page.en.content.ts
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "Welcome to Our Platform",
      subtitle: "Build amazing applications with ease",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Bienvenue sur Notre Plateforme",
      subtitle: "Construisez des applications incroyables avec facilité",
    },
  },
} satisfies Dictionary;
```

## Phần Mở Rộng Tệp Nội Dung

Intlayer cho phép bạn tùy chỉnh phần mở rộng cho các tệp khai báo nội dung của bạn. Việc tùy chỉnh này mang lại sự linh hoạt trong quản lý các dự án quy mô lớn và giúp tránh xung đột với các module khác.

### Phần Mở Rộng Mặc Định

Theo mặc định, Intlayer theo dõi tất cả các tệp có phần mở rộng sau để khai báo nội dung:

- `.content.json`
- `.content.json5`
- `.content.jsonc`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.mjx`
- `.content.cjs`
- `.content.cjx`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

Các phần mở rộng mặc định này phù hợp với hầu hết các ứng dụng. Tuy nhiên, khi bạn có những nhu cầu cụ thể, bạn có thể định nghĩa các phần mở rộng tùy chỉnh để tối ưu hóa quá trình build và giảm thiểu rủi ro xung đột với các thành phần khác.

> Để tùy chỉnh các phần mở rộng tệp mà Intlayer sử dụng để nhận diện các tệp khai báo nội dung, bạn có thể chỉ định chúng trong tệp cấu hình Intlayer. Cách làm này rất hữu ích cho các dự án quy mô lớn, nơi việc giới hạn phạm vi theo dõi giúp cải thiện hiệu suất build.

## Các Khái Niệm Nâng Cao

### Hợp Nhất Dictionary

Khi nhiều dictionary có cùng một khóa, Intlayer sẽ tự động hợp nhất chúng. Hành vi hợp nhất phụ thuộc vào một số yếu tố sau:

- **Ưu tiên**: Các dictionary có giá trị `priority` cao hơn sẽ ghi đè lên các dictionary có giá trị thấp hơn
- **Tự động điền vs Cơ sở**: Các dictionary cơ sở sẽ ghi đè lên các dictionary được tự động điền
- **Vị trí**: Các dictionary cục bộ sẽ ghi đè lên các dictionary từ xa (khi ưu tiên bằng nhau)

### An toàn kiểu

Intlayer cung cấp hỗ trợ đầy đủ TypeScript cho các tệp nội dung:

```typescript
// Định nghĩa kiểu nội dung của bạn
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// Sử dụng nó trong dictionary của bạn
export default {
  key: "welcome-page",
  content: {
    // TypeScript sẽ cung cấp tính năng tự động hoàn thành và kiểm tra kiểu
    hero: {
      title: "Chào mừng",
      subtitle: "Xây dựng các ứng dụng tuyệt vời",
      cta: "Bắt đầu",
    },
  },
} satisfies Dictionary<WelcomePageContent>;
```

### Lồng nút (Node Imbrication)

Bạn có thể dễ dàng lồng các hàm vào nhau mà không gặp vấn đề gì.

Ví dụ:

```javascript fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` trả về `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // Nội dung tổng hợp lồng điều kiện, liệt kê và nội dung đa ngôn ngữ
    // `getIntlayer('page','en').advancedContent(true)(10) trả về 'Multiple items found'`
    advancedContent: cond({
      true: enu({
        "0": t({
          en: "No items found",
          fr: "Aucun article trouvé",
          es: "No se encontraron artículos",
        }),
        "1": t({
          en: "One item found",
          fr: "Un article trouvé",
          es: "Se encontró un artículo",
        }),
        ">1": t({
          en: "Multiple items found",
          fr: "Plusieurs articles trouvés",
          es: "Se encontraron múltiples artículos",
        }),
      }),
      false: t({
        en: "No valid data available",
        fr: "Aucune donnée valide disponible",
        es: "Không có dữ liệu hợp lệ",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          en: "Hi",
          fr: "Salut",
          es: "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        "true": {
          "$enu": {
            "0": {
              "$t": {
                en: "No items found",
                fr: "Aucun article trouvé",
                es: "No se encontraron artículos",
              },
            },
            "1": {
              "$t": {
                en: "One item found",
                fr: "Un article trouvé",
                es: "Se encontró un artículo",
              },
            },
            ">1": {
              "$t": {
                en: "Multiple items found",
                fr: "Plusieurs articles trouvés",
                es: "Se encontraron múltiples artículos",
              },
            },
          },
        },
        "false": {
          "$t": {
            en: "No valid data available",
            fr: "Aucune donnée valide disponible",
            es: "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
          },
        },
        " ",
        "John Doe",
      ],
    },
    "advancedContent": {
      "$cond": {
        "true": {
          "$enu": {
            "0": {
              "$t": {
                "en": "No items found",
                "fr": "Aucun article trouvé",
                "es": "No se encontraron artículos",
                "vi": "Không tìm thấy mục nào",
              },
            },
            "1": {
              "$t": {
                "en": "One item found",
                "fr": "Un article trouvé",
                "es": "Se encontró un artículo",
                "vi": "Tìm thấy một mục",
              },
            },
            ">1": {
              "$t": {
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en": "No valid data available",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
```

### Thực hành tốt nhất

1. **Quy ước đặt tên**:
   - Sử dụng kebab-case cho các khóa trong dictionary (`"about-page-meta"`)
   - Nhóm các nội dung liên quan dưới cùng một tiền tố khóa

2. **Tổ chức nội dung**:
   - Giữ nội dung liên quan cùng nhau trong cùng một từ điển
   - Sử dụng các đối tượng lồng nhau để tổ chức các cấu trúc nội dung phức tạp
   - Tận dụng các thẻ để phân loại
   - Sử dụng `fill` để tự động điền các bản dịch còn thiếu

3. **Hiệu suất**:
   - Điều chỉnh cấu hình nội dung để giới hạn phạm vi các tệp được theo dõi
   - Chỉ sử dụng từ điển trực tiếp khi cần cập nhật thời gian thực (ví dụ: thử nghiệm A/B, v.v.)
   - Đảm bảo plugin chuyển đổi build (`@intlayer/swc`, hoặc `@intlayer/babel`) được bật để tối ưu hóa từ điển trong quá trình build
