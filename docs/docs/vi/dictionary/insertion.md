---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Chèn: biến trong nội dung đã dịch"
description: "Chèn giá trị động vào chuỗi đã dịch với node insert() của Intlayer và {{placeholder}}, được định kiểu từ khai báo nội dung."
keywords:
  - Chèn Nội Dung
  - Nội Dung Động
  - Chỗ Giữ
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Các ví dụ JSON dùng key `$insert`, thay thế cho `nodeType`"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Tự động trang trí nội dung chèn"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Nội Dung Chèn / Chèn trong Intlayer

## Cách Thức Hoạt Động của Chèn

Hàm `insert` đánh dấu các placeholder trong chuỗi, như `{{name}}` hay `{{age}}`, để ứng dụng điền giá trị khi chạy.

Với React Intlayer hoặc Next Intlayer, truyền một đối tượng chứa giá trị cho từng placeholder. Intlayer hiển thị chuỗi sau khi thay thế.

## Thiết Lập Nội Dung Chèn

Khai báo insertion trong một module nội dung.

<Tabs>
  <Tab label="Bọc thủ công" value="manual-wrapping">
    Khai báo insertion bằng hàm `insert`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert("Xin chào, tôi tên là {{name}} và tôi {{age}} tuổi!"),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "Xin chào, tôi tên là {{name}} và tôi {{age}} tuổi!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="Phát hiện tự động" value="automatic-detection">
    Intlayer tự động chuyển đổi các chuỗi chứa dấu hiệu chèn như `{{name}}`.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Xin chào, tôi tên là {{name}} và tôi {{age}} tuổi!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Xin chào, tôi tên là {{name}} và tôi {{age}} tuổi!",
      },
    }
    ```

  </Tab>
</Tabs>

> Trong các file `.content.json` và `.content.yaml`, key `$insert` khai báo một nội dung chèn, giống như `insert()` trong TypeScript. Giá trị của nó là một chuỗi hoặc một nút tạo ra chuỗi, chẳng hạn `{ "$insert": { "$t": { … } } }`. Xem [Các nút nội dung trong JSON và YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md#cac-nut-noi-dung-trong-json-va-yaml).

## Sử dụng Nội dung Chèn với React Intlayer

Trong component React, đọc khóa bằng `useIntlayer` từ `react-intlayer`, rồi gọi insertion với đối tượng ánh xạ mỗi placeholder tới giá trị.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Kết quả: "Xin chào, tôi tên là John và tôi 30 tuổi!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* Bạn có thể tái sử dụng cùng một nội dung chèn với các giá trị khác nhau */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để thêm biến vào chuỗi đã dịch trong Intlayer?">

Bọc `t()` bằng `insert()`. Mỗi ngôn ngữ đặt placeholder ở vị trí ngữ pháp của nó yêu cầu:

```ts
greeting: insert(t({ en: "Hello {{name}}", ja: "{{name}}さん、こんにちは" }));
```

Trong component, gọi `greeting({ name: "Alice" })`. TypeScript khi đó biết node cần những tên placeholder nào.

</Question>

<Question title="Điều gì xảy ra nếu thiếu giá trị cho placeholder?">

Intlayer thay placeholder bằng chuỗi rỗng, nên dấu ngoặc nhọn không hiện trên màn hình nhưng câu có thể đọc kỳ lạ. Với TypeScript, kiểu được sinh ra liệt kê tên các placeholder cần có và báo lỗi khi lệnh gọi bỏ sót. Giá trị từ API vẫn có thể là `undefined` lúc runtime, nên hãy gán giá trị mặc định trước khi truyền vào.

</Question>

</FAQ>

## Tài Nguyên Bổ Sung

Tài liệu liên quan:

- [Tài liệu CLI của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Tài liệu React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)
- [Tài liệu Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md)
