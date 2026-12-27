---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: useDictionary Hook - Tài liệu React Intlayer
description: "Dùng useDictionary trong React để diễn giải đối tượng từ điển do bạn tự khai báo, với bản dịch, enumeration và hơn thế nữa."
keywords:
  - useDictionary
  - React
  - hook
  - intlayer
  - localization
  - i18n
  - dictionary
  - translation
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Tài liệu Hook useDictionary

Hook `useDictionary` cho phép bạn xử lý một đối tượng giống dictionary (gồm key và content), cùng các bản dịch, enumeration, v.v. bên trong. Khác với `useIntlayer` vốn dành cho các khai báo dictionary được tạo sẵn, `useDictionary` linh hoạt hơn và dùng được với mọi đối tượng theo cấu trúc dictionary.

## Cách dùng

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## Mô tả

Hook thực hiện các tác vụ sau:

1. **Phát hiện locale**: Dùng locale hiện tại từ context `IntlayerProvider`.
2. **Xử lý bản dịch**: Phân giải content theo locale phát hiện được, xử lý các định nghĩa `t()`, `enu()`, v.v. trong đối tượng.
3. **Content linh hoạt**: Làm việc trực tiếp với đối tượng được truyền vào, phù hợp với các đối tượng không nằm trong dictionary đã build sẵn. Kết quả được memoize theo `key` của dictionary và locale, nên chỉ thay đổi `content` sẽ không tính lại.
