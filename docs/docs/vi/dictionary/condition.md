---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Nội dung có điều kiện trong Intlayer"
description: "Hiển thị nội dung khác nhau theo điều kiện boolean với node cond() của Intlayer, khai báo một lần và giải quyết khi render."
keywords:
  - Nội dung có điều kiện
  - Kết xuất động
  - Tài liệu
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - condition
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Các ví dụ JSON dùng key `$cond`, thay thế cho `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Nội dung có điều kiện / Điều kiện trong Intlayer

## Cách hoạt động của Điều kiện

Hàm `cond()` ánh xạ một điều kiện (thường là boolean) tới nội dung. Với React Intlayer hoặc Next Intlayer, giá trị bạn truyền lúc runtime sẽ chọn nội dung tương ứng.

## Thiết lập Nội dung Có điều kiện

Khai báo các điều kiện trong file nội dung:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "nội dung của tôi khi điều kiện đúng",
      false: "nội dung của tôi khi điều kiện sai",
      fallback: "nội dung của tôi khi điều kiện không thỏa mãn", // Tùy chọn
    }),
  },
} satisfies Dictionary;

export default myConditionalContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myCondition": {
      "$cond": {
        "true": "nội dung của tôi khi điều kiện đúng",
        "false": "nội dung của tôi khi điều kiện sai",
        "fallback": "nội dung của tôi khi điều kiện không thỏa mãn", // Tùy chọn
      },
    },
  },
}
```

> Trong các file `.content.json` và `.content.yaml`, key `$cond` khai báo một điều kiện, giống như `cond()` trong TypeScript. Xem [Các nút nội dung trong JSON và YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md#cac-nut-noi-dung-trong-json-va-yaml).

> Không có `fallback`, key khai báo cuối cùng được dùng khi điều kiện không khớp.

## Sử dụng Nội dung Có điều kiện với React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Gọi node do `useIntlayer` (từ `react-intlayer`) trả về với một điều kiện:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content when it's true */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* Output: my content when it's false */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition("")
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition(undefined)
        }
      </p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Trong Client Component, đọc nó bằng `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Đọc nó bằng `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myCondition } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myCondition(true) }}</p>
    <p>{{ myCondition(false) }}</p>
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
  <p>{$content.myCondition(true)}</p>
  <p>{$content.myCondition(false)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Đọc nó bằng `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Đọc nó bằng `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const ConditionalComponent: Component = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Đọc nó bằng `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-conditional",
  template: `
    <div>
      <p>{{ content().myCondition(true) }}</p>
      <p>{{ content().myCondition(false) }}</p>
    </div>
  `,
})
export class ConditionalComponent {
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
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// Initial render
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để dịch message theo điều kiện, như đã đăng nhập hay đã đăng xuất, trong React?">

Dùng `t()` trong mỗi nhánh của `cond()`, rồi truyền boolean từ component:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` trả về văn bản tương ứng theo locale hiện tại.

</Question>

<Question title="`cond()`, `enu()` và `select()` trong Intlayer khác nhau thế nào?">

Khác nhau ở giá trị bạn truyền vào. `cond()` nhận boolean, `enu()` nhận số và khớp giá trị chính xác hoặc khoảng, còn `select()` nhận chuỗi như trạng thái hoặc vai trò. Với biến thể nam và nữ còn có `gender()`. Xem [enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/enumeration.md) và [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/select.md).

</Question>

<Question title="Tôi có thể truyền object hoặc biến người dùng vào `cond()` không?">

`cond()` yêu cầu boolean, nên hãy chuyển đổi giá trị trước: `myCondition(Boolean(user))` hoặc `myCondition(items.length > 0)`. Cách này giữ phép kiểm tra trong code ứng dụng và hai đoạn văn bản trong tệp nội dung. Khi có hơn hai trạng thái, như đang tải, rỗng và sẵn sàng, `select()` phù hợp hơn các điều kiện lồng nhau.

</Question>

</FAQ>

## Tài Nguyên Bổ Sung

- [Tài liệu CLI của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Tài liệu React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)
- [Tài liệu Intlayer cho Next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md)
