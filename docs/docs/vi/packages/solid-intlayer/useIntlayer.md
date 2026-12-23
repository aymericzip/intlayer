---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: Tài liệu Hook useIntlayer | solid-intlayer
description: "Dùng useIntlayer trong Solid để đọc nội dung bản địa hóa của từ điển theo key, dưới dạng giá trị phản ứng thay đổi theo locale."
keywords:
  - useIntlayer
  - từ điển
  - Intlayer
  - intlayer
  - Quốc tế hóa
  - Tài liệu
  - Solid
  - Solid.js
slugs:
  - doc
  - packages
  - solid-intlayer
  - useIntlayer
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Đối số thứ hai của mọi hook đọc có thể là một hàm trả về locale hoặc selector"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Cập nhật cách sử dụng API useIntlayer của Solid sang truy cập thuộc tính trực tiếp"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Hợp nhất tài liệu cho tất cả exports"
author: aymericzip
---

# Tài liệu Hook useIntlayer

Hook `useIntlayer` cho phép bạn lấy nội dung được nội địa hóa từ một từ điển bằng cách sử dụng khóa (key) tương ứng. Trong Solid, hook này trả về một hàm **accessor** phản ứng (reactive) sẽ tự động cập nhật khi trạng thái locale toàn cục thay đổi.

## Sử dụng

```tsx
import { useIntlayer } from "solid-intlayer";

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

1. **Phát hiện locale**: Nó sử dụng locale hiện tại từ context `IntlayerProvider`.
2. **Chèn dictionary**: Nó tự động chèn nội dung của dictionary tương ứng với key được cung cấp, sử dụng các khai báo tối ưu do Intlayer compiler sinh ra.
3. **Tính phản ứng**: Trả về một Solid accessor (`Accessor<T>`) tự động đánh giá lại khi trạng thái locale toàn cục thay đổi.
4. **Xử lý bản dịch**: nó phân giải nội dung dựa trên locale được phát hiện, xử lý bất kỳ định nghĩa `t()`, `enu()`, v.v., được tìm thấy trong từ điển.

## Tham số

- **key**: Khóa duy nhất của từ điển (như được định nghĩa trong các tệp khai báo nội dung của bạn).
- **localeOrSelector** (tùy chọn): Một locale, một selector (`{ variant }`, `{ item }`, có thể kèm `locale`), hoặc một hàm trả về một trong số đó.

## Selector phản ứng

Phần thân của một component Solid chỉ chạy một lần. Để theo một signal, hãy truyền một hàm: hook gọi nó trong scope phản ứng của mình, nên nội dung cập nhật khi signal thay đổi.

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## Trả về

Một hàm accessor (`() => Content`) trả về nội dung đã được địa phương hóa.
