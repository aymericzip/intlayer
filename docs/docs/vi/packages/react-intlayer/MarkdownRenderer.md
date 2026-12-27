---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Tài liệu Component MarkdownRenderer | react-intlayer
description: Xem cách sử dụng component MarkdownRenderer cho package react-intlayer
keywords:
  - MarkdownRenderer
  - react
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
slugs:
  - doc
  - packages
  - react-intlayer
  - MarkdownRenderer
history:
  - version: 7.5.14
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# Tài liệu Component MarkdownRenderer

Component `MarkdownRenderer` hiển thị nội dung markdown bằng các component tùy chỉnh.

## Sử dụng

```tsx
import { MarkdownRenderer } from "react-intlayer/markdown";

const MyComponent = () => (
  <MarkdownRenderer># My Title My content</MarkdownRenderer>
);
```

## Thuộc tính (Props)

| Thuộc tính                                                      | Kiểu             | Mô tả                                                                       |
| --------------------------------------------------------------- | ---------------- | --------------------------------------------------------------------------- |
| `children`                                                      | `string`         | Nội dung markdown để render.                                                |
| `components`                                                    | `HTMLComponents` | Một map các component tùy chỉnh để sử dụng cho các phần tử markdown cụ thể. |
| `forceBlock`, `forceInline`, `tagfilter`, `preserveFrontmatter` | `boolean`        | Các tuỳ chọn bổ sung cho trình render Markdown.                             |
