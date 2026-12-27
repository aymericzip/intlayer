---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Enumeration: thông điệp theo số lượng"
description: "Dùng enumeration của Intlayer để hiển thị nội dung khác nhau theo một số hoặc khoảng, với node enu() và điều kiện như '<-1' hoặc '>5'."
keywords:
  - Liệt kê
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
  - enumeration
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Các ví dụ JSON dùng key `$enu`, thay thế cho `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Liệt kê / Phân số nhiều

<iframe title="Tất cả về i18n: Hướng dẫn đầy đủ về quốc tế hóa web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Cách hoạt động của Liệt kê

Hàm `enu` ánh xạ các khóa (số, khoảng hoặc định danh tùy chỉnh) tới nội dung. Intlayer chọn mục dựa trên giá trị bạn truyền vào.

## Thiết lập Liệt kê

Khai báo các trường hợp trong tệp nội dung, ở đây cho số lượng ô tô:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, type Dictionary } from "intlayer";

const carEnumeration = {
  key: "car-count",
  content: {
    numberOfCar: enu({
      "<-1": "Ít hơn âm một chiếc xe",
      "-1": "Âm một chiếc xe",
      "0": "Không có xe",
      "1": "Một chiếc xe",
      ">19": "Nhiều chiếc xe",
      ">5": "Một vài chiếc xe",
      "fallback": "Giá trị dự phòng", // Tùy chọn
    }),
  },
} satisfies Dictionary;

export default carEnumeration;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "car-count",
  "content": {
    "numberOfCar": {
      "$enu": {
        "<-1": "Ít hơn âm một chiếc xe",
        "-1": "Âm một chiếc xe",
        "0": "Không có xe",
        "1": "Một chiếc xe",
        ">19": "Nhiều chiếc xe",
        ">5": "Một vài chiếc xe",
        "fallback": "Giá trị dự phòng" // Tùy chọn
      }
    }
  }
}
```

> Trong các file `.content.json` và `.content.yaml`, key `$enu` khai báo một phép liệt kê, giống như `enu()` trong TypeScript. Xem [Các nút nội dung trong JSON và YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md#cac-nut-noi-dung-trong-json-va-yaml).

> Thứ tự khai báo rất quan trọng trong các phép liệt kê của Intlayer. Khai báo hợp lệ đầu tiên sẽ được chọn. Nếu có nhiều điều kiện áp dụng, hãy đảm bảo chúng được sắp xếp đúng để tránh hành vi không mong muốn.

> Nếu không khai báo giá trị dự phòng, hàm sẽ trả về `undefined` nếu không có khóa nào khớp.

## Sử dụng Enumeration với React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Gọi node do `useIntlayer` trả về với một số:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>
        {
          numberOfCar(0) // Output: No cars
        }
      </p>
      <p>
        {
          numberOfCar(6) // Output: Some cars
        }
      </p>
      <p>
        {
          numberOfCar(20) // Output: Many cars
        }
      </p>
      <p>
        {
          numberOfCar(0.01) // Output: Fallback value
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Gọi node do `useIntlayer` trả về với một số:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Gọi node do `useIntlayer` trả về với một số:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { numberOfCar } = useIntlayer("car-count");
</script>

<template>
  <div>
    <p>{{ numberOfCar(6) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Store được truy cập bằng `$`. Gọi node do `useIntlayer` trả về với một số:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("car-count");
</script>

<div>
  <p>{$content.numberOfCar(6)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Gọi node do `useIntlayer` trả về với một số:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Gọi node do `useIntlayer` trả về với một số:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const CarComponent: Component = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Gọi node do `useIntlayer` trả về với một số:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-car",
  template: `
    <div>
      <p>{{ content().numberOfCar(6) }}</p>
    </div>
  `,
})
export class CarComponent {
  content = useIntlayer("car-count");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Gọi node do `useIntlayer` trả về với một số:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("car-count").onChange((newContent) => {
  document.getElementById("cars")!.textContent = newContent.numberOfCar(6);
});

// Initial render
document.getElementById("cars")!.textContent = content.numberOfCar(6);
```

  </Tab>
</Tabs>

## Kết hợp phép liệt kê với Insert cho số thứ tự

Một trường hợp phổ biến là hiển thị số thứ tự (1st, 2nd, 3rd, v.v.). Bạn có thể kết hợp `enu` với `insert` để tạo nội dung thứ tự động:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, insert, type Dictionary } from "intlayer";

const rankingContent = {
  key: "ranking-component",
  content: {
    ordinal: enu({
      1: insert("{{count}}st place"),
      2: insert("{{count}}nd place"),
      3: insert("{{count}}rd place"),
      fallback: insert("{{count}}th place"),
    }),
  },
} satisfies Dictionary;

export default rankingContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "ranking-component",
  "content": {
    "ordinal": {
      "$enu": {
        "1": {
          "$insert": "{{count}}st place"
        },
        "2": {
          "$insert": "{{count}}nd place"
        },
        "3": {
          "$insert": "{{count}}rd place"
        },
        "fallback": {
          "$insert": "{{count}}th place"
        }
      }
    }
  }
}
```

### Sử dụng phép liệt kê thứ tự

<Tabs group="framework">
  <Tab label="React" value="react">

Gọi phép liệt kê với chữ số cuối để lấy hậu tố, rồi truyền số đầy đủ làm giá trị chèn:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");

  // Get the last digit to determine the correct suffix
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>
        {
          ordinal(lastDigit)({ count }) // e.g., "5th place" for count=5
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Gọi phép liệt kê với chữ số cuối để lấy hậu tố, rồi truyền số đầy đủ làm giá trị chèn:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Gọi phép liệt kê với chữ số cuối để lấy hậu tố, rồi truyền số đầy đủ làm giá trị chèn:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { ordinal } = useIntlayer("ranking-component");
</script>

<template>
  <div>
    <p>{{ ordinal(Math.abs(count) % 10)({ count }) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Gọi phép liệt kê với chữ số cuối để lấy hậu tố, rồi truyền số đầy đủ làm giá trị chèn:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("ranking-component");
$: lastDigit = Math.abs(count) % 10;
</script>

<div>
  <p>{$content.ordinal(lastDigit)({ count })}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Gọi phép liệt kê với chữ số cuối để lấy hậu tố, rồi truyền số đầy đủ làm giá trị chèn:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Gọi phép liệt kê với chữ số cuối để lấy hậu tố, rồi truyền số đầy đủ làm giá trị chèn:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const RankingComponent: Component<{ count: number }> = (props) => {
  const { ordinal } = useIntlayer("ranking-component");

  return (
    <div>
      <p>{ordinal(Math.abs(props.count) % 10)({ count: props.count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Gọi phép liệt kê với chữ số cuối để lấy hậu tố, rồi truyền số đầy đủ làm giá trị chèn:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-ranking",
  template: `
    <div>
      <p>{{ content().ordinal(lastDigit())({ count }) }}</p>
    </div>
  `,
})
export class RankingComponent {
  @Input() count!: number;

  content = useIntlayer("ranking-component");

  lastDigit() {
    return Math.abs(this.count) % 10;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Gọi phép liệt kê với chữ số cuối để lấy hậu tố, rồi truyền số đầy đủ làm giá trị chèn:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("ranking-component");
const lastDigit = Math.abs(5) % 10;

document.getElementById("ranking")!.textContent = content.ordinal(lastDigit)({
  count: 5,
});
```

  </Tab>
</Tabs>

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="`enu()` và `plural()` trong Intlayer khác nhau thế nào?">

`enu()` chọn nội dung theo các số và khoảng do bạn tự viết, như `0` hoặc `>5`, và áp dụng cùng quy tắc ở mọi locale. `plural()` chọn category CLDR (`one`, `few`, `many`, ...) theo locale đang hoạt động. Dùng `plural()` cho các dạng ngữ pháp và `enu()` cho các ngưỡng nghiệp vụ. Xem [nội dung số nhiều](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md).

</Question>

<Question title="Tại sao enumeration của Intlayer trả về sai mục?">

Các mục được kiểm tra theo thứ tự khóa của object, và mục khớp đầu tiên được chọn. Đặt khoảng hẹp trước khoảng rộng, như `>19` trước `>5`. JavaScript còn đưa các khóa số nguyên không âm như `"0"` hay `"2"` lên trước mọi khóa khác, bất kể bạn viết theo thứ tự nào. Vì vậy trong `{ "<4": ..., "2": ... }`, giá trị 2 khớp với `"2"`.

</Question>

<Question title="Làm thế nào để hiển thị số bên trong message enumeration?">

Viết placeholder `{{count}}` trong các trường hợp, bọc bằng `insert()`, và gọi node với một object:

```ts
// content: enu({ "1": insert("{{count}} car"), ">1": insert("{{count}} cars") })
numberOfCar({ count: 6 }); // "6 cars"
```

Giá trị `count` vừa chọn trường hợp vừa điền vào placeholder.

</Question>

<Question title="Làm thế nào để dịch enumeration sang nhiều ngôn ngữ?">

Bọc mỗi ngôn ngữ một `enu()` trong `t()`, để mỗi locale tự định nghĩa khoảng và cách diễn đạt riêng:

```ts
numberOfCar: t({
  en: enu({ "0": "No cars", ">0": "Some cars" }),
  fr: enu({ "0": "Aucune voiture", ">0": "Des voitures" }),
});
```

Component vẫn gọi `numberOfCar(count)`, và Intlayer trả về văn bản theo locale hiện tại.

</Question>

</FAQ>

## Tài nguyên bổ sung

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md)
