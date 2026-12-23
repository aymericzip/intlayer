---
createdAt: 2025-03-13
updatedAt: 2026-12-22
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

Trong Intlayer, nội dung chèn được thực hiện thông qua hàm `insertion`, hàm này xác định các trường chỗ giữ trong một chuỗi (chẳng hạn như `{{name}}` hoặc `{{age}}`) có thể được thay thế một cách động khi chạy. Cách tiếp cận này cho phép bạn tạo các chuỗi linh hoạt, giống như mẫu, trong đó các phần cụ thể của nội dung được xác định bởi dữ liệu được truyền từ ứng dụng của bạn.

Khi tích hợp với React Intlayer hoặc Next Intlayer, bạn chỉ cần cung cấp đối tượng dữ liệu chứa các giá trị cho từng chỗ giữ, và Intlayer sẽ tự động hiển thị nội dung với các chỗ giữ được thay thế.

## Thiết Lập Nội Dung Chèn

Để thiết lập nội dung chèn trong dự án Intlayer của bạn, hãy tạo một module nội dung bao gồm các định nghĩa chèn của bạn.

<Tabs>
  <Tab label="Bọc thủ công" value="manual-wrapping">
    Sử dụng hàm `insert` để khai báo nội dung chèn một cách rõ ràng.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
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
    Nếu chuỗi chứa các chỉ báo chèn phổ biến (như `{{name}}`), Intlayer sẽ tự động chuyển đổi nó.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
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

Để sử dụng nội dung chèn trong một component React, hãy import và sử dụng hook `useIntlayer` từ package `react-intlayer`. Hook này lấy nội dung theo key được chỉ định và cho phép bạn truyền vào một đối tượng ánh xạ mỗi placeholder trong nội dung với giá trị bạn muốn hiển thị.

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

## Tài Nguyên Bổ Sung

Để biết thêm thông tin chi tiết về cấu hình và cách sử dụng, vui lòng tham khảo các tài nguyên sau:

- [Tài liệu CLI của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Tài liệu React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)
- [Tài liệu Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md)

Những tài nguyên này cung cấp thêm những hiểu biết sâu sắc về cách thiết lập và sử dụng Intlayer trên nhiều môi trường và framework khác nhau.
