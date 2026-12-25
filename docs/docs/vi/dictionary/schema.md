---
createdAt: 2026-11-25
updatedAt: 2026-12-25
priority: 8
title: "Xác thực từ điển bằng schema (Zod)"
description: "Khai báo schema Zod trong intlayer.config.ts và gắn chúng vào từ điển để xác thực mọi locale khi build và định kiểu nội dung ngay trong editor."
keywords:
  - Schema
  - Zod
  - Xác thực
  - Từ điển
  - Khai báo nội dung
  - An toàn kiểu
  - Intlayer
slugs:
  - doc
  - concept
  - content
  - schema
history:
  - version: 9.9.0
    date: 2026-11-25
    changes: "Khởi tạo tài liệu"
author: aymericzip
---

# Xác thực từ điển bằng schema

Schema mô tả cấu trúc mong đợi của nội dung một từ điển. Bạn khai báo nó một lần trong `intlayer.config.ts`, đặt cho nó một tên, rồi gắn tên đó vào bất kỳ từ điển nào thông qua trường `schema`.

Sau đó Intlayer sẽ:

- **Xác thực** từ điển cho mọi locale khi build các từ điển, và báo cáo từng lỗi kèm locale và đường dẫn trường.
- **Định kiểu** nội dung từ điển trong editor của bạn, để một trường bị thiếu hoặc sai kiểu được phát hiện trước khi build.

Dùng schema khi nhiều từ điển có chung cấu trúc (metadata SEO, thẻ sản phẩm, mục kiểu Studio), hoặc để áp đặt giới hạn mà TypeScript không diễn đạt được, như độ dài tối đa cho mọi bản dịch.

<AccordionGroup>
<Accordion header="Metadata Markdown">

Kiểm tra các trường frontmatter như `title`, `description`, `date` và `tags` trước khi render Markdown. Metadata sai định dạng được báo lúc build kèm locale và đường dẫn trường.

</Accordion>
<Accordion header="Metadata SEO của trang">

Xác thực tiêu đề trang, mô tả, URL canonical, ảnh mạng xã hội và chỉ thị lập chỉ mục. Ví dụ, yêu cầu tiêu đề từ 1 đến 60 ký tự, giới hạn mô tả ở 160 và kiểm tra URL. Nội dung locale không hợp lệ bị từ chối trước khi làm hỏng việc render trang.

</Accordion>
<Accordion header="Nội dung có cấu trúc dùng chung">

Gắn một schema cho các mục sản phẩm, mục điều hướng hoặc mẫu email. Thiếu trường hoặc sai kiểu làm từ điển không hợp lệ khi build, giữ nội dung không nhất quán ở ngoài ứng dụng.

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="Khai báo schema trong cấu hình">

Cài đặt [Zod](https://zod.dev):

```bash packageManager="npm"
npm install zod --save-dev
```

```bash packageManager="pnpm"
pnpm add zod --save-dev
```

```bash packageManager="yarn"
yarn add zod --dev
```

```bash packageManager="bun"
bun add zod --dev
```

Sau đó khai báo các schema dưới key `schemas`. Mỗi key là tên mà bạn sẽ tham chiếu từ các từ điển.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(10).max(60),
      description: z.string().min(50).max(160),
    }),
    "product-card": z.object({
      name: z.string(),
      price: z.number().positive(),
      tags: z.array(z.string()),
    }),
  },
};

export default config;
```

</Step>
<Step number={2} title="Gắn schema vào từ điển">

Đặt trường `schema` của từ điển thành một trong các tên đã khai báo trong cấu hình.

```typescript fileName="src/about/aboutMetadata.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const aboutMetadataContent = {
  key: "about-metadata",
  schema: "seo-metadata",
  content: {
    title: t({
      en: "About us | Our story",
      fr: "À propos | Notre histoire",
      es: "Sobre nosotros | Nuestra historia",
    }),
    description: t({
      en: "Discover the team, the mission and the values behind our product.",
      fr: "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
      es: "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
    }),
  },
} satisfies Dictionary<undefined, "seo-metadata">;

export default aboutMetadataContent;
```

```json5 fileName="src/about/aboutMetadata.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "about-metadata",
  "schema": "seo-metadata",
  "content": {
    "title": {
      "$t": {
        "en": "About us | Our story",
        "fr": "À propos | Notre histoire",
        "es": "Sobre nosotros | Nuestra historia",
      },
    },
    "description": {
      "$t": {
        "en": "Discover the team, the mission and the values behind our product.",
        "fr": "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
        "es": "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
      },
    },
  },
}
```

Một schema có thể được gắn vào bao nhiêu từ điển tùy ý.

</Step>
<Step number={3} title="Build và đọc báo cáo">

Việc xác thực chạy mỗi khi Intlayer build từ điển: bằng `npx intlayer build`, hoặc qua plugin bundler ở chế độ dev và build. Bản dịch vi phạm được ghi log kèm locale, đường dẫn trường và thông báo Zod:

```bash
[intlayer] Local dictionary about-metadata has invalid content according to schema seo-metadata for locale French (fr) - src/about/aboutMetadata.content.ts
[intlayer] ✗ Error: about-metadata - French (fr) - title: Too big: expected string to have <=60 characters
```

Một lần chạy riêng lẻ của lệnh `intlayer build` sẽ thất bại nếu tên schema không tồn tại hoặc nội dung không hợp lệ. Ở chế độ theo dõi, Intlayer bỏ qua từ điển không hợp lệ cho đến khi nội dung được sửa.

</Step>
</Steps>

## Định kiểu nội dung từ schema

Các tham số generic của `Dictionary` quyết định mức độ nghiêm ngặt khi TypeScript kiểm tra một từ điển:

| Khai báo                                                | Trường `schema`                         | Trường `content`                         |
| ------------------------------------------------------- | --------------------------------------- | ---------------------------------------- |
| `satisfies Dictionary`                                  | Tự động gợi ý, tên không tồn tại là lỗi | Không được TypeScript kiểm tra           |
| `satisfies Dictionary<undefined, "seo-metadata">`       | Phải là `"seo-metadata"`                | Được định kiểu từ schema                 |
| `satisfies Dictionary<{ cta: string }, "seo-metadata">` | Phải là `"seo-metadata"`                | Được định kiểu từ schema và kiểu của bạn |

Với schema đã định kiểu, mỗi trường chấp nhận một giá trị thường hoặc một node nội dung tạo ra giá trị đó, vì vậy `t()` vẫn được phép dùng:

```typescript fileName="src/product/productCard.content.ts"
import { t, type Dictionary } from "intlayer";

const productCardContent = {
  key: "product-card",
  schema: "product-card",
  content: {
    name: t({ en: "Running shoes", fr: "Chaussures de course" }),
    price: "89", // ❌ Type 'string' is not assignable to type 'number'
    tags: ["sport", "outdoor"],
  },
} satisfies Dictionary<undefined, "product-card">;

export default productCardContent;
```

> Intlayer sinh các kiểu này từ schema Zod của bạn vào `.intlayer/types` mỗi khi build các từ điển. Chỉ cấu trúc được định kiểu: các ràng buộc như `.min()`, `.max()` hay `.regex()` được kiểm tra khi build.

## Những gì được xác thực

Intlayer phân giải nội dung cho từng locale trong `internationalization.locales` rồi mới xác thực. Vì vậy schema mô tả giá trị cuối của trường (`title: string`), không phải node `t()`.

- **Bản dịch bị thiếu**: với `strictMode` mặc định, bản dịch bị thiếu sẽ dùng locale mặc định thay thế trước khi xác thực. Với `strictMode: "strict"`, bản dịch bị thiếu khiến trường bắt buộc bị lỗi.
- **Các node nội dung khác**: `enu()`, `plural()`, `cond()`, `gender()`, `select()` và `insert()` được phân giải thành hàm, còn `md()` hoặc `html()` thành node. Hãy khai báo các trường này bằng `z.any()`, và giữ ràng buộc trên các trường được phân giải thành giá trị thường.
- **Không được xác thực**: nội dung được cung cấp bởi một hàm hoặc một Promise ([function fetching](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/function_fetching.md)), và các từ điển được lấy từ [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md).

## Dùng thư viện xác thực khác

Bất kỳ object nào có phương thức `safeParse(data)` tương thích Zod đều dùng được, nếu trả về `{ success: true }` hoặc `{ success: false, error: { issues } }`, mỗi issue có mảng `path` và `message`. Kiểu chỉ được sinh từ Zod: với thư viện khác, nội dung có kiểu `any`.

## Câu hỏi thường gặp

<FAQ>

<Question title="Lỗi schema có làm dừng build của tôi không?">

Lệnh `intlayer build` chạy một lần sẽ thất bại. Ở chế độ watch, Intlayer ghi log lỗi và loại từ điển ra cho đến khi bạn sửa và lưu.

</Question>
<Question title="Nhiều từ điển có thể dùng chung một schema không?">

Có. Schema được tham chiếu theo tên, nên một schema có thể áp cùng cấu trúc cho mọi metadata trang, mục sản phẩm hay mẫu email.

</Question>
<Question title="Điều gì xảy ra nếu tên schema không tồn tại?">

TypeScript báo lỗi ngay khi có ít nhất một schema được khai báo, vì trường `schema` chỉ chấp nhận các tên đã khai báo. Với tệp JSON, Intlayer báo tên schema không tồn tại trong quá trình build và từ chối từ điển.

</Question>
<Question title="Mọi locale đều được xác thực, hay chỉ locale mặc định?">

Mọi locale trong `internationalization.locales`. Báo cáo nêu locale bị lỗi, nên dễ phát hiện bản dịch chỉ quá dài trong tiếng Đức.

</Question>

</FAQ>

## Liên quan

- [File khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)
- [Cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)
- [Dịch thuật](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/translation.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
