---
createdAt: 2025-03-13
updatedAt: 2026-12-25
priority: 8
title: "Nội dung file: nhúng file bên ngoài"
description: "Nhúng file bên ngoài như markdown hoặc văn bản vào từ điển Intlayer bằng hàm file(), luôn đồng bộ với file nguồn."
keywords:
  - Tệp tin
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
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Các ví dụ JSON dùng key `$file`, thay thế cho `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Nội dung Tệp tin / Nhúng Tệp tin trong Intlayer

Hàm `file()` nhúng một file bên ngoài vào từ điển. Intlayer biết file nguồn nên nó hoạt động được với Intlayer Visual Editor và Studio.

## Tại sao sử dụng `file` thay vì `import`, `require` hoặc `fs`?

Khác với `import`, `require` hay `fs`, `file` liên kết file với từ điển. Intlayer theo dõi và cập nhật nội dung khi bạn sửa file, nhờ đó tích hợp tốt hơn với Visual Editor và Studio.

## Cài đặt Nội dung Tệp tin

Gọi `file()` trong file nội dung:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> Trong các file `.content.json` và `.content.yaml`, key `$file` chứa đường dẫn của file, giống như `file()` trong TypeScript. Xem [Các nút nội dung trong JSON và YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md#cac-nut-noi-dung-trong-json-va-yaml).

## Sử dụng Nội dung Tệp trong React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Đọc nó bằng `useIntlayer` từ `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Trong Client Component, đọc nó bằng `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Đọc nó bằng `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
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
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Đọc nó bằng `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Đọc nó bằng `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Đọc nó bằng `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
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
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// Initial render
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## Ví dụ Markdown Đa ngôn ngữ

Kết hợp `file` với `t()` và `md()` để khai báo mỗi ngôn ngữ một file Markdown có thể chỉnh sửa:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

Nội dung đi theo ngôn ngữ của người dùng. Visual Editor và Studio nhận ra nội dung đến từ các file Markdown này và giữ cho chúng chỉnh sửa được.

## Các loại đường dẫn khác nhau

`file` chấp nhận ba loại đường dẫn:

- `file("./path/to/file.txt")` - Đường dẫn tương đối đến tệp hiện tại
- `file("path/to/file.txt")` - Đường dẫn tương đối đến thư mục gốc của dự án
- `file("/users/username/path/to/file.txt")` - Đường dẫn tuyệt đối

## Cách Intlayer Xử Lý Nội Dung Tệp

`file` đọc file bằng module `fs` của Node.js và chèn vào từ điển. Với Visual Editor hoặc Studio, Intlayer theo dõi liên kết giữa hai bên, nhờ đó có thể:

- Nhận biết rằng nội dung xuất phát từ một tệp cụ thể.
- Tự động cập nhật nội dung từ điển khi tệp liên kết được chỉnh sửa.
- Đảm bảo đồng bộ giữa tệp và từ điển, giữ nguyên tính toàn vẹn của nội dung.

## Tài Nguyên Bổ Sung

- [Tài liệu CLI của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Tài liệu React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)
- [Tài liệu Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md)
- [Tài liệu Nội dung Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md)
- [Tài liệu Nội dung Dịch thuật](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/translation.md)
