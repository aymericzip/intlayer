---
createdAt: 2026-06-12
updatedAt: 2026-12-25
priority: 8
title: "Từ điển động: collection và biến thể"
description: Tổng quan về các tính năng từ điển động của Intlayer, bộ sưu tập và biến thể, để xây dựng nội dung i18n linh hoạt, được điều khiển trong thời gian chạy.
keywords:
  - Từ điển động
  - Bộ sưu tập
  - Biến thể
  - Intlayer
  - Quốc tế hóa
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "Thêm tối ưu build và hành vi tải"
  - version: 9.1.0
    date: 2026-06-26
    changes: "Hợp nhất bản ghi động vào biến thể, `variant` giờ chấp nhận một chuỗi hoặc một đối tượng"
  - version: 9.0.0
    date: 2026-06-12
    changes: "Phát hành tính năng từ điển động"
author: aymericzip
---

# Từ điển động

Hai trường metadata cấp cao nhất cho phép một khóa chứa nhiều hơn một từ điển tĩnh. Khai báo chúng trong tệp nội dung, không cần hàm bọc.

| Tính năng                                                                                                       | Trường metadata                           | Bộ chọn trong `useIntlayer`                       |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------- |
| [Bộ sưu tập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/collections.md) | `item: N`                                 | `{ item: N }`                                     |
| [Biến thể](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/variants.md)      | `variant: "name"` _hoặc_ `variant: { … }` | `{ variant: "name" }` _hoặc_ `{ variant: { … } }` |

Cả hai kết hợp được với tham số locale và hỗ trợ tải lười qua `importMode`.

## Khi nào dùng cái nào

- **Bộ sưu tập**: danh sách mục được sắp xếp, quản lý trong các tệp riêng (mục FAQ, bài blog, sản phẩm).
- **Biến thể**: các lựa chọn nội dung được đặt tên hoặc có cấu trúc:
  - biến thể **chuỗi** cho thử nghiệm A/B, banner theo mùa hoặc feature flag;
  - biến thể **đối tượng** cho bản ghi Studio, nội dung riêng theo người dùng, hoặc bất kỳ nội dung nào được định địa chỉ bằng một tập hợp trường ("bản ghi động" trước đây).

> Trường `meta` trước đây cho nội dung theo khóa bản ghi nay thuộc `variant`: truyền một **đối tượng** cho `variant`.

## Khử nhập nhằng bộ chọn

Một khóa có thể khai báo cả hai (vd. bộ sưu tập mà mỗi mục có một biến thể). Thứ tự phân giải:

```
variant → item
```

Vì vậy, `{ variant: "promo" }` trên khóa variant × item trả về mọi mục promo dưới dạng mảng, và thêm `{ item: 2 }` thu hẹp lại còn một mục duy nhất.
