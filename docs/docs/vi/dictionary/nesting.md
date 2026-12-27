---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Lồng ghép: tái sử dụng nội dung giữa các từ điển"
description: "Tham chiếu một từ điển từ từ điển khác với node nest() của Intlayer để tái sử dụng nội dung chung mà không lặp lại bản dịch."
keywords:
  - Lồng nội dung
  - Tái sử dụng nội dung
  - Tài liệu
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - nesting
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Các ví dụ JSON dùng key `$nest`, thay thế cho `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Lồng nội dung / Tham chiếu nội dung con

## Cách hoạt động của lồng nội dung

Hàm `nest()` tham chiếu nội dung của từ điển khác qua key của nó, nên bạn không phải lặp lại nội dung.

## Thiết lập Nesting

Định nghĩa nội dung cần tái sử dụng, rồi nhập nó vào file nội dung khác bằng `nest()`.

### Từ điển cơ bản

Từ điển cần tái sử dụng:

```typescript fileName="firstDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary } from "intlayer";

const firstDictionary = {
  key: "key-of-my-first-dictionary",
  content: {
    content: "content",
    subContent: {
      contentNumber: 0,
      contentString: "string",
    },
  },
} satisfies Dictionary;

export default firstDictionary;
```

```json fileName="firstDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-first-dictionary",
  "content": {
    "content": "content",
    "subContent": {
      "contentNumber": 0,
      "contentString": "string"
    }
  }
}
```

### Tham chiếu với Nest

Tham chiếu nó từ file nội dung khác, toàn bộ hoặc một giá trị:

```typescript fileName="secondDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { nest, type Dictionary } from "intlayer";

const myNestingContent = {
  key: "key-of-my-second-dictionary",
  content: {
    // Tham chiếu toàn bộ từ điển:
    fullNestedContent: nest("key-of-my-first-dictionary"),
    // Tham chiếu một giá trị lồng nhau cụ thể:
    partialNestedContent: nest(
      "key-of-my-first-dictionary",
      "subContent.contentNumber"
    ),
  },
} satisfies Dictionary;

export default myNestingContent;
```

```json fileName="secondDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-second-dictionary",
  "content": {
    "fullNestedContent": {
      "$nest": "key-of-my-first-dictionary"
    },
    "partialNestedContent": {
      "$nest": "key-of-my-first-dictionary",
      "$path": "subContent.contentNumber"
    }
  }
}
```

> Trong các file `.content.json` và `.content.yaml`, `$nest` chứa key của từ điển được tham chiếu và thuộc tính tùy chọn `$path` chứa đường dẫn của giá trị. Xem [Các nút nội dung trong JSON và YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md#cac-nut-noi-dung-trong-json-va-yaml).

Đối số thứ hai là đường dẫn tùy chọn tới một giá trị trong nội dung được tham chiếu. Nếu không có, bạn nhận toàn bộ nội dung của từ điển.

## Sử dụng Nesting với React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Đọc nó bằng `useIntlayer` từ `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Trong Client Component, đọc nó bằng `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Đọc nó bằng `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { fullNestedContent, partialNestedContent } = useIntlayer(
  "key-of-my-second-dictionary"
);
</script>

<template>
  <div>
    <p>Full Nested Content: {{ JSON.stringify(fullNestedContent) }}</p>
    <p>Partial Nested Value: {{ partialNestedContent }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Đọc nó bằng `useIntlayer`, và truy cập store bằng `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("key-of-my-second-dictionary");
</script>

<div>
  <p>Full Nested Content: {JSON.stringify($content.fullNestedContent)}</p>
  <p>Partial Nested Value: {$content.partialNestedContent}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Đọc nó bằng `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Đọc nó bằng `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const NestComponent: Component = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Đọc nó bằng `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-nest",
  template: `
    <div>
      <p>
        Full Nested Content: {{ JSON.stringify(content().fullNestedContent) }}
      </p>
      <p>Partial Nested Value: {{ content().partialNestedContent }}</p>
    </div>
  `,
})
export class NestComponent {
  content = useIntlayer("key-of-my-second-dictionary");
  JSON = JSON;
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Với `vanilla-intlayer`, đọc nó bằng `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("key-of-my-second-dictionary").onChange(
  (newContent) => {
    document.getElementById("nested")!.textContent =
      newContent.partialNestedContent;
  }
);

// Initial render
document.getElementById("nested")!.textContent = content.partialNestedContent;
```

  </Tab>
</Tabs>

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để dùng lại cùng một bản dịch trong nhiều từ điển?">

Khai báo nó một lần trong từ điển dùng chung, như `common`, rồi tham chiếu bằng `nest("common", "buttons.save")` ở bất cứ đâu cần. Bạn sửa một chuỗi và mọi từ điển lồng nó đều cập nhật theo. Tham chiếu này cũng dùng được trong tệp JSON và YAML qua `$nest`, nên không phụ thuộc vào import TypeScript.

</Question>

<Question title="Bản dịch lồng nhau có theo locale hiện tại không?">

Có. Tham chiếu `nest()` được phân giải khi đọc từ điển cha, với cùng locale. Nếu `common.buttons.save` được khai báo bằng `t()`, đọc từ điển cha bằng tiếng Pháp sẽ trả về chuỗi tiếng Pháp, nên không cần bọc `nest()` trong một `t()` khác.

</Question>

<Question title="Điều gì xảy ra nếu đường dẫn truyền vào `nest()` không tồn tại?">

Intlayer trả về toàn bộ nội dung của từ điển được tham chiếu thay cho giá trị thiếu, nên đường dẫn cũ không gây lỗi throw. Nếu bạn thấy một object, hoặc `[object Object]`, ở chỗ mong đợi một chuỗi, hãy đối chiếu tham số thứ hai với các khóa của từ điển đích, dùng dấu chấm giữa các cấp như `subContent.contentNumber`.

</Question>

</FAQ>

## Tài Nguyên Bổ Sung

- [Tài liệu CLI của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Tài liệu React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)
- [Tài liệu Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md)
