---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Nội dung theo giới tính trong Intlayer"
description: "Điều chỉnh thông điệp theo giới tính người đọc với node gender() của Intlayer: biến thể nam, nữ và mặc định khai báo cùng một chỗ."
keywords:
  - Nội dung dựa trên giới tính
  - Hiển thị động
  - Tài liệu
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Các ví dụ JSON dùng key `$gender`, thay thế cho `nodeType`"
  - version: 5.7.2
    date: 2025-07-27
    changes: "Giới thiệu nội dung dựa trên giới tính"
author: aymericzip
---

# Nội dung dựa trên giới tính / Giới tính trong Intlayer

## Cách hoạt động của giới tính

Hàm `gender()` ánh xạ các giá trị giới tính (`male`, `female`) tới nội dung. Với React Intlayer hoặc Next Intlayer, giới tính bạn truyền lúc runtime sẽ chọn nội dung tương ứng.

## Thiết lập Nội dung Dựa trên Giới tính

Khai báo các biến thể giới tính trong file nội dung:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "nội dung của tôi dành cho người dùng nam",
      female: "nội dung của tôi dành cho người dùng nữ",
      fallback: "nội dung của tôi khi giới tính không được chỉ định", // Tùy chọn
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "nội dung của tôi dành cho người dùng nam",
        "female": "nội dung của tôi dành cho người dùng nữ",
        "fallback": "nội dung của tôi khi giới tính không được chỉ định", // Tùy chọn
      },
    },
  },
}
```

> Trong các file `.content.json` và `.content.yaml`, key `$gender` khai báo một nút giới tính, giống như `gender()` trong TypeScript. Xem [Các nút nội dung trong JSON và YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md#cac-nut-noi-dung-trong-json-va-yaml).

> Không có `fallback`, key khai báo cuối cùng được dùng khi giới tính bị thiếu hoặc không xác định.

## Sử dụng Nội dung Dựa trên Giới tính với React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Gọi node do `useIntlayer` (từ `react-intlayer`) trả về với một giới tính:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content for male users */
          myGender("male")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("female")
        }
      </p>
      <p>
        {
          /* Output: my content for male users */
          myGender("m")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("f")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender("")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Trong Client Component, đọc nó bằng `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Đọc nó bằng `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Đọc nó bằng `useIntlayer`, và truy cập store bằng `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Đọc nó bằng `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Đọc nó bằng `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Đọc nó bằng `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Với `vanilla-intlayer`, đọc nó bằng `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// Initial render
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để xử lý giới tính phi nhị phân hoặc không xác định trong Intlayer?">

Node `gender()` biết `male`, `female` và `fallback`. Viết một câu trung tính về giới trong `fallback`, câu này được dùng khi giới tính bị thiếu hoặc không xác định. Nếu sản phẩm lưu nhiều giá trị hơn và mỗi giá trị cần văn bản riêng, hãy dùng [node `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/select.md), node này chấp nhận mọi trường hợp chuỗi.

</Question>

<Question title="Làm thế nào để dịch message theo giới tính sang tiếng Pháp, tiếng Tây Ban Nha và các ngôn ngữ khác?">

Đặt `t()` bên trong mỗi trường hợp giới tính. Ngôn ngữ không biến đổi câu theo giới thì lặp lại cùng văn bản:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="Tôi có thể kết hợp giới tính với một biến như tên người dùng không?">

Có. Khai báo mỗi trường hợp bằng [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md), ví dụ `female: insert("{{name}} updated her profile")`. Trong component, chọn giới tính trước rồi truyền giá trị: `profileUpdate("female")({ name: "Alice" })`. Bạn cũng có thể bọc `t()` bên trong `insert()` để dịch từng trường hợp.

</Question>

</FAQ>

## Tài Nguyên Bổ Sung

- [Tài liệu CLI của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Tài liệu React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)
- [Tài liệu Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md)
