---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Tài liệu Hook useDictionary | next-intlayer
description: "Dùng useDictionary trong Next.js để diễn giải đối tượng từ điển do bạn tự khai báo, với bản dịch cho locale hiện tại."
keywords:
  - useDictionary
  - dictionary
  - key
  - Intlayer
  - Quốc tế hóa
  - Tài liệu
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - next-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Tích hợp React: Tài liệu Hook `useDictionary`

`useDictionary` đọc content đã bản địa hóa từ một đối tượng dictionary, trong component client và server.

## Nhập `useDictionary` trong React

Hook `useDictionary` có thể được tích hợp vào các ứng dụng React bằng cách nhập nó tùy theo ngữ cảnh:

- **Client Component (Thành phần phía khách hàng):**

  ```typescript codeFormat="typescript"
  import { useDictionary } from "next-intlayer"; // Sử dụng trong các thành phần React phía khách hàng
  ```

  ```javascript codeFormat="esm"
  import { useDictionary } from "next-intlayer"; // Sử dụng trong các thành phần React phía khách hàng
  ```

  ```javascript codeFormat="commonjs"
  const { useDictionary } = require("next-intlayer"); // Sử dụng trong các thành phần React phía khách hàng
  ```

- **Server Component (Thành phần phía máy chủ):**

  ```typescript codeFormat="typescript"
  import { useDictionary } from "next-intlayer/server"; // Sử dụng trong các thành phần React phía máy chủ
  ```

  ```javascript codeFormat="esm"
  import { useDictionary } from "next-intlayer/server"; // Sử dụng trong các thành phần React phía máy chủ
  ```

  ```javascript codeFormat="commonjs"
  const { useDictionary } = require("next-intlayer/server"); // Sử dụng trong các thành phần React phía máy chủ
  ```

## Tham số

Hook nhận hai tham số:

1. **`dictionary`**: Một đối tượng từ điển đã được khai báo chứa nội dung được bản địa hóa cho các khóa cụ thể.
2. **`locale`** (tùy chọn): Ngôn ngữ mong muốn. Mặc định là ngôn ngữ của ngữ cảnh hiện tại nếu không được chỉ định.

## Từ điển

Tất cả các đối tượng từ điển nên được khai báo trong các tệp nội dung có cấu trúc để đảm bảo an toàn kiểu và ngăn ngừa lỗi thời gian chạy. Bạn có thể tìm thấy [hướng dẫn thiết lập tại đây](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md). Dưới đây là một ví dụ về khai báo nội dung:

```typescript fileName="component.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const exampleContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Client Component Example",
      fr: "Exemple de composant client",
      es: "Ejemplo de componente cliente",
    }),
    content: t({
      en: "This is the content of a client component example",
      fr: "Ceci est le contenu d'un exemple de composant client",
      es: "Este es el contenido de un ejemplo de componente cliente",
    }),
  },
} satisfies Dictionary;

export default exampleContent;
```

- [File khai báo nội dung (.content.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

## Ví dụ sử dụng trong React Client Component

Dưới đây là ví dụ về cách sử dụng hook `useDictionary` trong một component React:

```tsx fileName="ClientComponentExample.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useDictionary } from "next-intlayer";
import clientComponentExampleContent from "./component.content";

const ClientComponentExample: FC = () => {
  const { title, content } = useDictionary(clientComponentExampleContent);

  return (
    <div>
      <h1>{title}</h1>
      <p>{content}</p>
    </div>
  );
};
```

## Ví dụ sử dụng trong React Server Component

Bên ngoài `IntlayerProvider` (hoặc `IntlayerServerProvider` với Intlayer < 9.4), hook phía server dùng locale của request. Truyền `locale` làm đối số thứ hai để chỉ định locale khác:

```tsx fileName="ServerComponentExample.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useDictionary } from "next-intlayer/server";
import clientComponentExampleContent from "./component.content";

const ServerComponentExample: FC = () => {
  const { title, content } = useDictionary(clientComponentExampleContent);

  return (
    <div>
      <h1>{title}</h1>
      <p>{content}</p>
    </div>
  );
};
```

## Ghi chú về Thuộc tính

Giống như `useIntlayer`, thêm `.value` khi một thuộc tính cần chuỗi thuần:

```jsx
<button title={content.title.value}>{content.content}</button>
```

## Mẹo bổ sung

- **An toàn kiểu**: Luôn sử dụng `Dictionary` để định nghĩa các từ điển của bạn nhằm đảm bảo an toàn kiểu.
- **Cập nhật bản địa hóa**: Khi cập nhật nội dung, hãy đảm bảo tất cả các ngôn ngữ đều nhất quán để tránh thiếu bản dịch.
