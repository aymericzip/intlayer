---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Function fetching: tải nội dung từ hàm"
description: "Khai báo nội dung Intlayer từ hàm đồng bộ hoặc bất đồng bộ, ví dụ để lấy bản dịch từ API khi build."
keywords:
  - Lấy Dữ Liệu Hàm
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
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Lấy Dữ Liệu Hàm

Một trường nội dung có thể là hàm đồng bộ hoặc bất đồng bộ. Intlayer chạy hàm khi build và lưu kết quả, vốn phải là đối tượng JSON hoặc giá trị đơn giản như chuỗi hay số.

> Cảnh báo: lấy dữ liệu hàm hiện tại không khả dụng trong khai báo nội dung JSON và các tệp khai báo nội dung từ xa.

## Khai Báo Hàm

Hàm đồng bộ:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "This is the content rendered by a function",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "Đây là nội dung được hiển thị bởi một hàm"
  }
}
```

Hàm `text` trả về một chuỗi. Hiển thị nó trong React bằng gói thông dịch như `react-intlayer`.

## Lấy Dữ liệu Bất đồng bộ (Asynchronous Function Fetching)

Hàm bất đồng bộ có thể lấy dữ liệu từ nguồn bên ngoài hoặc trả về dữ liệu giả.

Ví dụ này mô phỏng một lần gọi server:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // Chờ 200ms để mô phỏng việc lấy dữ liệu từ server
  return await setTimeout(200).then(() => "Đây là nội dung được lấy từ server");
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Không thể lấy nội dung từ file JSON, hãy sử dụng file .ts hoặc .js thay thế
```

`fakeFetch` chờ để mô phỏng thời gian phản hồi của server. Intlayer chạy hàm và dùng kết quả làm nội dung `text`.

## Lấy Nội dung Từ Xa

Bạn cũng có thể gán một promise cho trường nội dung. Intlayer chờ nó khi build từ điển và chèn giá trị nhận được:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
Không thể lấy nội dung từ file JSON, hãy sử dụng file .ts hoặc .js thay thế
```

> Yêu cầu được thực thi tại thời điểm build, vì vậy dữ liệu lấy về là một bản chụp được nhúng trong từ điển. Hãy build lại các từ điển để cập nhật.

## Sử dụng Nội dung Dựa trên Hàm trong Các Thành phần React

Trong component React, gọi `useIntlayer` từ `react-intlayer` với ID nội dung:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* Đầu ra: Đây là nội dung được hiển thị bởi một hàm */}
      <p>{asyncFunctionContent.text}</p>
      {/* Đầu ra: Đây là nội dung được lấy từ server */}
    </div>
  );
};

export default MyComponent;
```

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để làm mới bản dịch lấy từ API?">

Build lại từ điển, ví dụ bằng `npx intlayer build`, hoặc redeploy. Hàm chạy trong lúc build và kết quả là một bản chụp, nên thay đổi trong API không đến được ứng dụng đang chạy. Nếu biên tập viên cần xuất bản thay đổi mà không deploy, hãy dùng [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md) với Intlayer Studio.

</Question>

<Question title="Hàm nội dung có nhận được locale hiện tại không?">

Không. Intlayer gọi nó không kèm tham số, một lần cho từ điển. Hãy trả về một node `t()` chứa mọi ngôn ngữ, component đọc sẽ chọn đúng ngôn ngữ.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="Tôi có thể dùng API key bên trong hàm nội dung không?">

Có, đọc nó từ `process.env`. Hàm chạy trong Node.js trên máy build từ điển, và chỉ giá trị trả về được lưu, nên key không lọt vào bundle client trừ khi bạn trả nó về. Hãy chắc chắn biến đó cũng được định nghĩa trong môi trường build của CI hoặc hosting.

</Question>

<Question title="Điều gì xảy ra nếu request API thất bại trong lúc build?">

Nếu hàm throw hoặc promise bị reject, Intlayer ghi lỗi và bỏ từ điển đó ra, kể cả các trường tĩnh. Hãy bắt lỗi bên trong hàm và trả về văn bản dự phòng khi nội dung bắt buộc phải tồn tại. Kiểm tra cả HTTP status, vì `fetch` không reject với 404 hoặc 500.

</Question>

</FAQ>
