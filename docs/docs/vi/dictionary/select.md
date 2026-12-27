---
createdAt: 2026-07-30
updatedAt: 2026-12-26
priority: 8
title: "Nội dung theo lựa chọn trong Intlayer"
description: "Chọn nội dung theo một giá trị chuỗi bất kỳ với node select của Intlayer, tương tự switch cho trạng thái, vai trò hoặc biến thể."
keywords:
  - Nội dung dựa trên lựa chọn
  - Select Content
  - Nội dung Switch
  - ICU select
  - Kết xuất động (Dynamic rendering)
  - Tài liệu
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - select
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Các ví dụ JSON dùng key `$select`, thay thế cho `nodeType`"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Giới thiệu nội dung dựa trên lựa chọn"
author: aymericzip
---

# Nội dung dựa trên lựa chọn (Select) / Intlayer

## Select hoạt động như thế nào

Hàm `select` ánh xạ các chuỗi bất kỳ tới nội dung, giống thông điệp ICU `{value, select, …}` hoặc câu lệnh `switch`.

Sử dụng `select` khi yếu tố phân biệt (discriminant) là một chuỗi dạng tự do: trạng thái (status), gói đăng ký (plan), nền tảng (platform) hoặc vai trò (role). Đối với các yếu tố phân biệt khác, Intlayer cung cấp các nút (nodes) chuyên dụng:

| Yếu tố phân biệt (Discriminant) | Nút (Node) |
| ------------------------------- | ---------- |
| Số lượng (Quantity)             | `enu()`    |
| Boolean                         | `cond()`   |
| Giới tính (Gender)              | `gender()` |
| Bất kỳ chuỗi nào khác           | `select()` |

## Thiết lập nội dung dựa trên lựa chọn

Khai báo các trường hợp trong tệp nội dung:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { select, type Dictionary } from "intlayer";

const myPostContent = {
  key: "my-key",
  content: {
    publishStatus: select({
      draft: "This post is a draft",
      published: "This post is live",
      scheduled: "This post is scheduled",
      fallback: "Unknown status", // tùy chọn (optional)
    }),
  },
} satisfies Dictionary;

export default myPostContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "publishStatus": {
      "$select": {
        "draft": "This post is a draft",
        "published": "This post is live",
        "scheduled": "This post is scheduled",
        "fallback": "Unknown status", // tùy chọn (optional)
      },
    },
  },
}
```

> Trong các file `.content.json` và `.content.yaml`, key `$select` khai báo một nút select, giống như `select()` trong TypeScript. Xem [Các nút nội dung trong JSON và YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md#cac-nut-noi-dung-trong-json-va-yaml).

> Nếu không có `fallback`, giá trị không khớp trả về trường hợp `other` nếu được khai báo, nếu không thì trường hợp khai báo cuối cùng. Giống như `cond()` và `gender()`.

### An toàn kiểu (Type Safety)

Tham số được chấp nhận được suy luận từ các trường hợp đã được khai báo:

- Nếu không có `fallback`, chỉ các trường hợp đã khai báo mới được chấp nhận: việc đánh máy sai sẽ tạo ra một lỗi kiểu (type error).
- Nếu có `fallback`, bất kỳ chuỗi nào cũng được chấp nhận (bởi vì fallback bao gồm các giá trị không khớp) trong khi các trường hợp đã khai báo vẫn cung cấp tính năng tự động hoàn thành (autocompletion).

## Tại sao không sử dụng một đối tượng thông thường?

Sẽ rất hấp dẫn nếu khai báo một đối tượng (object) thông thường và lập chỉ mục (index) vào đó bằng cách sử dụng một giá trị trong thời gian chạy (runtime value):

```tsx
// ❌ Đừng làm điều này
const { publishStatus } = useIntlayer("my-key");

return <p>{publishStatus[publishType]}</p>;
```

Trình biên dịch (compiler) Intlayer phân tích mã nguồn của bạn để loại bỏ nội dung không sử dụng và thu nhỏ (minify) các khóa còn lại. Việc truy cập được tính toán động (`obj[expr]`) không thể được giải quyết tĩnh (statically resolved), do đó toàn bộ nhánh sẽ được đánh dấu là mờ (opaque): nó sẽ được giữ lại trong gói (bundle) và các khóa của nó sẽ không được thu nhỏ.

Bằng cách sử dụng `select()`, việc giải quyết trường hợp (case resolution) diễn ra bên trong một lệnh gọi hàm thay vì là một truy cập thuộc tính (property access). Trình biên dịch coi nó là một truy cập trường tĩnh (static field access) đơn lẻ, và tối ưu hóa nút này một cách chính xác như những gì nó làm với `enu()`, `cond()`, hoặc `gender()`:

```tsx
// ✅ Hãy làm điều này
const { publishStatus } = useIntlayer("my-key");

return <p>{publishStatus(publishType)}</p>;
```

## Sử dụng nội dung dựa trên lựa chọn

<Tabs group="framework">
  <Tab label="React" value="react">

Truyền giá trị vào node do `useIntlayer` trả về:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Đầu ra: This post is a draft */
          publishStatus("draft")
        }
      </p>
      <p>
        {
          /* Đầu ra: This post is live */
          publishStatus("published")
        }
      </p>
      <p>
        {
          /* Đầu ra: Unknown status */
          publishStatus("Archived")
        }
      </p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Truyền giá trị vào node do `useIntlayer` trả về:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Vue" value="vue">

Truyền giá trị vào node do `useIntlayer` trả về:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { publishStatus } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ publishStatus("draft") }}</p>
    <p>{{ publishStatus("published") }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Store được truy cập bằng `$`. Truyền giá trị vào node do `useIntlayer` trả về:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.publishStatus("draft")}</p>
  <p>{$content.publishStatus("published")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Truyền giá trị vào node do `useIntlayer` trả về:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Solid" value="solid">

Truyền giá trị vào node do `useIntlayer` trả về:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const PostStatus: Component = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Angular" value="angular">

Truyền giá trị vào node do `useIntlayer` trả về:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-post-status",
  template: `
    <div>
      <p>{{ content().publishStatus("draft") }}</p>
      <p>{{ content().publishStatus("published") }}</p>
    </div>
  `,
})
export class PostStatusComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Truyền giá trị vào node do `useIntlayer` trả về:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("status")!.textContent =
    newContent.publishStatus("draft");
});

// Lần hiển thị ban đầu (Initial render)
document.getElementById("status")!.textContent = content.publishStatus("draft");
```

  </Tab>
</Tabs>

## Kết hợp Select với các Nút (Nodes) khác

Bởi vì mỗi trường hợp (case) chứa một nút nội dung đầy đủ (full content node), `select` có thể được kết hợp với các nút như `t()`, `insert()`, `md()`, v.v.:

```typescript fileName="**/*.content.ts" codeFormat="typescript"
import { insert, select, t, type Dictionary } from "intlayer";

const myPostContent = {
  key: "my-key",
  content: {
    publishStatus: select({
      draft: insert(
        t({
          en: "{{name}} saved a draft",
          fr: "{{name}} a enregistré un brouillon",
          vi: "{{name}} đã lưu một bản nháp",
        })
      ),
      published: insert(
        t({
          en: "{{name}} published the post",
          fr: "{{name}} a publié l’article",
          vi: "{{name}} đã xuất bản bài viết",
        })
      ),
      fallback: insert(
        t({
          en: "{{name}} updated the post",
          fr: "{{name}} a mis à jour l’article",
          vi: "{{name}} đã cập nhật bài viết",
        })
      ),
    }),
  },
} satisfies Dictionary;

export default myPostContent;
```

```tsx
publishStatus("draft")({ name: "Alice" }); // Đầu ra: Alice đã lưu một bản nháp
```

## Chuyển đổi từ ICU `select`

Các thông báo sử dụng tham số `select` của ICU sẽ được nhập (imported) dưới dạng nút (node) `select`:

```text
{publishType, select, draft {draft} published {published} other {Unknown}}
```

Sẽ trở thành:

```typescript
select(
  {
    draft: "draft",
    published: "published",
    fallback: "Unknown",
  },
  "publishType"
);
```

Trường hợp `other` của ICU được đổi tên thành `fallback`, tên chuẩn (canonical name) trong Intlayer cho tất cả các trường hợp bao gồm (catch-all cases). Tham số thứ hai của `select()`, hoặc thuộc tính `$variable` trong file `.content.json`, lưu lại tên biến ICU để thông báo sẽ biến đổi trở lại thành đúng chuỗi ICU đó khi xuất (export):

```json
{
  "$select": {
    "draft": "draft",
    "published": "published",
    "fallback": "Unknown"
  },
  "$variable": "publishType"
}
```

> Xin lưu ý, thông báo ICU `select` nơi các trường hợp là các giá trị giới tính (`male` / `female` / `other`) thay vào đó sẽ được nhập dưới dạng nút [`gender`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md).

- [`gender`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để dịch giá trị status hoặc enum từ API trong React?">

Khai báo mỗi giá trị một trường hợp `select()`, bên trong dùng `t()`, rồi gọi node với giá trị nhận được, như `publishStatus(post.status)`. Nếu TypeScript gán cho giá trị đó kiểu `string` thuần, hãy thêm trường hợp `fallback`: khi đó node nhận mọi chuỗi và hiện văn bản dự phòng cho giá trị bạn chưa khai báo.

</Question>

<Question title="Tôi có thể chọn nội dung theo hai giá trị, như vai trò và trạng thái không?">

Có. Lồng một `select()` vào các trường hợp của `select()` khác, rồi gọi kết quả một lần cho mỗi giá trị, giá trị ngoài trước:

```ts
// content: select({ admin: select({ draft: "Publish" }), fallback: select({ draft: "Wait for review" }) })
action(role)(status);
```

Mỗi cấp có các trường hợp và `fallback` riêng.

</Question>

</FAQ>

## Tài nguyên Bổ sung

- [Tài liệu Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Tài liệu Intlayer React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)
- [Tài liệu Intlayer Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md)
