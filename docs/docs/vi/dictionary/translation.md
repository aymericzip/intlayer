---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Nội dung dịch: hàm t()"
description: "Khai báo bản dịch theo từng locale với hàm t() của Intlayer, kèm kiểm tra kiểu báo các locale bị thiếu khi build."
keywords:
  - Dịch thuật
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
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Các ví dụ JSON dùng key `$t`, thay thế cho `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Dịch thuật

## Định nghĩa Dịch thuật

`t` khai báo nội dung bằng nhiều ngôn ngữ. TypeScript báo lỗi nếu thiếu một bản dịch.

Ví dụ:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string; // thông điệp chào mừng
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      en: "Welcome to our application",
      fr: "Bienvenue dans notre application",
      es: "Bienvenido a nuestra aplicación",
    }),
  },
} satisfies Dictionary<Content>;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "multi-lang",
  "content": {
    "welcomeMessage": {
      "$t": {
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> Trong các file `.content.json` và `.content.yaml`, key `$t` khai báo một bản dịch, giống như `t()` trong TypeScript. Xem [Các nút nội dung trong JSON và YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md#cac-nut-noi-dung-trong-json-va-yaml).

## Cấu hình cho các Ngôn ngữ (Locales)

Đặt các ngôn ngữ được hỗ trợ trong `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## Sử dụng Dịch thuật trong Các Thành phần React

<Tabs group="framework">
  <Tab label="React" value="react">

Trong component React, với `react-intlayer`:

```jsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

Component hiển thị bản dịch theo locale hiện tại.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Với `next-intlayer`, trong React Server Components hoặc Client Components. Ví dụ Client Component:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Trong component Vue, với `vue-intlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("multi-lang");
</script>

<template>
  <div>
    <p>{{ content.welcomeMessage }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Hook trả về một Svelte store. Trong component Svelte, với `svelte-intlayer`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("multi-lang");
</script>

<div>
  <p>{$content.welcomeMessage}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Trong component Preact, với `preact-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Trong component SolidJS, với `solid-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const MyComponent: Component = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Trong component Angular, với `angular-intlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my-component",
  template: `
    <div>
      <p>{{ content().welcomeMessage }}</p>
    </div>
  `,
})
export class MyComponent {
  content = useIntlayer("multi-lang");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Với `vanilla-intlayer`, đăng ký theo dõi thay đổi nội dung:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent = String(
    newContent.welcomeMessage
  );
});

// Initial render
document.getElementById("welcome-message")!.textContent = String(
  content.welcomeMessage
);
```

  </Tab>
</Tabs>

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Điều gì xảy ra nếu một locale thiếu bản dịch trong Intlayer?">

TypeScript báo lỗi cho mọi locale bắt buộc bị thiếu. Mặc định, mọi locale trong `locales` đều bắt buộc, và bạn có thể thu hẹp danh sách bằng `requiredLocales` hoặc nới lỏng kiểm tra bằng `strictMode`. Lúc runtime, Intlayer dùng locale mặc định làm dự phòng, nên người dùng vẫn thấy nội dung. Xem [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

</Question>

<Question title="Hàm `t()` của Intlayer có dịch được object và array, không chỉ chuỗi không?">

Có. Mỗi locale của node `t()` có thể chứa chuỗi, object, array hoặc một node nội dung khác như `plural()` hay `gender()`. Giữ cùng cấu trúc ở mọi locale để giá trị đọc trong component vẫn có kiểu. Với object được dịch một phần, Intlayer điền các khóa thiếu từ locale dự phòng.

</Question>

<Question title="Làm thế nào để xử lý biến thể vùng như `en-GB` hoặc `fr-CA` trong Intlayer?">

Khai báo locale vùng trong `locales`, rồi thêm khóa của nó vào `t()`. Intlayer tìm locale chính xác trước (`en-GB`), rồi ngôn ngữ gốc (`en`), rồi locale mặc định. Với nội dung dạng object, mục theo vùng chỉ cần liệt kê các khóa khác biệt, phần còn lại lấy từ `en`. Nếu biến thể là locale bắt buộc, TypeScript vẫn yêu cầu khóa của nó.

</Question>

</FAQ>
