---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Tài liệu Hook useIntlayer | react-intlayer
description: "Dùng useIntlayer trong React để đọc nội dung bản địa hóa của từ điển theo key, có kiểu từ file khai báo nội dung."
keywords:
  - useIntlayer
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
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Tài liệu Hook useIntlayer

Hook `useIntlayer` cho phép bạn lấy content đã bản địa hóa từ một dictionary bằng key của nó. Hook dựa trên `useDictionary` nhưng tự động chèn phiên bản dictionary đã tối ưu từ các khai báo được tạo.

## Cách dùng

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## Mô tả

Hook thực hiện các tác vụ sau:

1. **Phát hiện locale**: Dùng locale hiện tại từ context `IntlayerProvider`.
2. **Chèn dictionary**: Tự động chèn content của dictionary ứng với key được cung cấp, dùng các khai báo tối ưu do trình biên dịch Intlayer tạo ra.
3. **Xử lý bản dịch**: Phân giải content theo locale phát hiện được, xử lý các định nghĩa `t()`, `enu()`, v.v. trong dictionary.
