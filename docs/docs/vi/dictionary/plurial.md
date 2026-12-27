---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "Nội dung số nhiều: quy tắc số nhiều CLDR"
description: "Khai báo dạng số nhiều theo locale trong Intlayer với các nhóm CLDR (zero, one, two, few, many, other), được giải quyết từ một con số."
keywords:
  - Số nhiều
  - Đa dạng hóa
  - CLDR
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Các ví dụ JSON dùng key `$plural`, thay thế cho `nodeType`"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Nội dung số nhiều / Số nhiều trong Intlayer

<iframe title="Tất cả về i18n: Hướng dẫn đầy đủ về quốc tế hóa web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Cách hoạt động của số nhiều

Hàm `plural` ánh xạ các loại CLDR (`zero`, `one`, `two`, `few`, `many`, `other`) tới nội dung. Intlayer chọn loại dựa trên locale hiện tại và một số đếm, bằng [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules).

Không giống như [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/enumeration.md), chọn nội dung dựa trên các phạm vi số do bạn tự xác định, `plural` ủy quyền việc lựa chọn cho các quy tắc CLDR. Đây là điều làm cho nó có thể mở rộng cho các ngôn ngữ có quy tắc số nhiều phức tạp, như tiếng Nga, tiếng Ba Lan, tiếng Ả Rập hoặc tiếng Wales, mà không cần phải tự viết logic modulo.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/enumeration.md)

## Khi nào nên sử dụng `plural` so với `enu`

| Trường hợp sử dụng                                                      | Trợ giúp |
| ----------------------------------------------------------------------- | -------- |
| Dạng số nhiều ngữ pháp phù hợp với ngôn ngữ (một quả táo / hai quả táo) | `plural` |
| Phạm vi số tùy chỉnh (`<5`, `>=10`) hoặc các danh mục ngoài CLDR        | `enu`    |

Nếu bạn chỉ nhắm mục tiêu tiếng Anh (chỉ có `one` / `other`), cả hai đều hoạt động. Đối với bất kỳ ngôn ngữ nào có sự phân biệt `few` / `many` / `two`, hãy ưu tiên `plural`.

## Thiết lập nội dung số nhiều

Khai báo các loại bằng `plural`. `other` là bắt buộc: nó dự phòng cho mọi loại bạn bỏ qua.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      vi: plural({
        other: "{{count}} vị trí đang tuyển",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "vi": {
          "$plural": {
            "other": "{{count}} vị trí đang tuyển"
          }
        }
      }
    }
  }
}
```

> Trong các file `.content.json` và `.content.yaml`, key `$plural` khai báo một nút số nhiều, giống như `plural()` trong TypeScript. Xem [Các nút nội dung trong JSON và YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md#cac-nut-noi-dung-trong-json-va-yaml).

> Các danh mục được hỗ trợ là `zero`, `one`, `two`, `few`, `many`, `other`. Bạn chỉ cần khai báo các danh mục mà ngôn ngữ mục tiêu của bạn sử dụng, Intlayer sẽ quay lại `other` khi không có danh mục cụ thể nào khớp.
>
> Trình giữ chỗ `{{count}}` được thay thế tự động bằng số lượng bạn chuyển vào lúc thực thi. Bạn cũng có thể bao gồm các trình giữ chỗ khác (xem [Trình giữ chỗ tùy chỉnh](#custom-placeholders) bên dưới).

## Sử dụng nội dung số nhiều với React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Gọi node do `useIntlayer` trả về với một số đếm:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Gọi node do `useIntlayer` trả về với một số đếm:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Gọi node do `useIntlayer` trả về với một số đếm:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Store được truy cập bằng `$`. Gọi node do `useIntlayer` trả về với một số đếm:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Gọi node do `useIntlayer` trả về với một số đếm:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* Trong tiếng Anh:                                  */}
      {/*  count=0  → "0 openings"   (other)           */}
      {/*  count=1  → "1 opening"    (one)             */}
      {/*  count=2  → "2 openings"   (other)           */}
      {/*  count=21 → "21 openings"  (other)           */}
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Gọi node do `useIntlayer` trả về với một số đếm:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Gọi node do `useIntlayer` trả về với một số đếm:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Gọi node do `useIntlayer` trả về với một số đếm:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

Bạn có thể gọi hàm được trả về theo hai cách tương đương:

```tsx
totalOpenings(21); // viết tắt: chỉ số lượng
totalOpenings({ count: 21 }); // dạng đầy đủ
```

  </Tab>
</Tabs>

## Trình giữ chỗ tùy chỉnh

Chuỗi số nhiều có thể bao gồm các trình giữ chỗ khác ngoài `{{count}}`. Chuyển chúng dưới dạng đối tượng cùng với `count`:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      other: "{{name}}, bạn có {{count}} tin nhắn mới",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice, bạn có 1 tin nhắn mới"

summary({ count: 7, name: "Alice" });
// → "Alice, bạn có 7 tin nhắn mới"
```

## Sơ lược về các danh mục CLDR

Các ngôn ngữ khác nhau sử dụng các tập hợp con khác nhau của các danh mục CLDR. Một vài trường hợp phổ biến:

| Ngôn ngữ                              | Các danh mục được sử dụng                    |
| ------------------------------------- | -------------------------------------------- |
| Tiếng Anh (`en`)                      | `one`, `other`                               |
| Tiếng Pháp (`fr`)                     | `one`, `many`, `other`                       |
| Tiếng Nga (`ru`)                      | `one`, `few`, `many`, `other`                |
| Tiếng Ba Lan (`pl`)                   | `one`, `few`, `many`, `other`                |
| Tiếng Ả Rập (`ar`)                    | `zero`, `one`, `two`, `few`, `many`, `other` |
| Tiếng Nhật / Tiếng Trung / Tiếng Việt | chỉ `other`                                  |

Bạn không cần phải ghi nhớ điều này, hãy khai báo các danh mục bạn có bản dịch và Intlayer sẽ quay lại `other` khi cần thiết.

## Hạn chế

`plural` chưa thể bọc các node khác: đặt `t()` bên ngoài `plural()`, không đặt bên trong.

Hợp lệ:

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

Không hợp lệ:

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để hiển thị message 'No items' khi số lượng bằng 0 với `plural()`?">

Thêm khóa số lượng chính xác `'=0'`. Intlayer kiểm tra số lượng chính xác trước category CLDR, nên cách này hoạt động ở mọi ngôn ngữ:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

Category `zero` thì khác: nó chỉ áp dụng cho ngôn ngữ mà quy tắc CLDR có định nghĩa, như tiếng Ả Rập. Trong tiếng Anh, 0 thuộc `other`.

</Question>

<Question title="`plural()` của Intlayer có xử lý số thứ tự như 1st, 2nd, 3rd không?">

Không. `plural()` dùng quy tắc số đếm, trả lời cho câu hỏi "bao nhiêu". Với số thứ tự, lấy category từ `new Intl.PluralRules(locale, { type: "ordinal" })` của JavaScript rồi truyền vào [node `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/select.md) với các trường hợp `one`, `two`, `few` và `other`. Trong tiếng Anh, cách này cũng cho đúng 11th, 12th và 13th.

</Question>

<Question title="Tôi có cần khai báo mọi category số nhiều CLDR cho mọi ngôn ngữ không?">

Không. Kiểu `plural()` chỉ bắt buộc `other`. Thêm các category mà ngữ pháp của từng locale sử dụng, ví dụ `one` và `other` trong tiếng Anh, hoặc `one`, `few`, `many` và `other` trong tiếng Ba Lan. Category thiếu sẽ dùng `other`, nên hãy kiểm tra các ngôn ngữ có nhiều dạng: văn bản dự phòng có thể sai ngữ pháp ở đó.

</Question>

</FAQ>

## Tài nguyên bổ sung

- [Tài liệu về Liệt kê (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/enumeration.md)
- [Tài liệu về Chèn (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md)
- [Tài liệu về Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Tài liệu về React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)
- [Tài liệu về Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md)
