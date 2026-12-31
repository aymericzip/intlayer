---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 6
title: "Quản lý nội dung trong Intlayer Studio: từ điển và bản dịch"
description: "Tạo, chỉnh sửa, dịch, hợp nhất và xóa từ điển trong Intlayer Studio, chỉnh sửa nội dung trên trang của bạn và sắp xếp bằng thẻ, bộ sưu tập và biến thể."
keywords:
  - Từ điển
  - Bản dịch
  - Quản lý nội dung
  - Trình chỉnh sửa trực quan
  - Thẻ
  - Bộ sưu tập
  - Biến thể
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Quản lý nội dung trong Intlayer Studio

Nội dung nằm trong các từ điển. Bạn có thể chỉnh sửa từ danh sách, dịch song song, hoặc chỉnh sửa trực tiếp trên trang của mình.

| Trang                                                 | Dùng để                                 |
| ----------------------------------------------------- | --------------------------------------- |
| [/](https://studio.intlayer.org)                      | Xem tiến độ dịch và phần còn thiếu      |
| [/dictionary](https://studio.intlayer.org/dictionary) | Tìm, tạo, chỉnh sửa và xóa từ điển      |
| [/translate](https://studio.intlayer.org/translate)   | Dịch nhiều từ điển trên một trang       |
| [/editor](https://studio.intlayer.org/editor)         | Chỉnh sửa nội dung trên trang đang chạy |

Cả bốn trang dùng môi trường đang chọn ở thanh trên cùng. Hãy kiểm tra trước khi chỉnh sửa.

> Thành viên dự án có thể tạo và chỉnh sửa từ điển, nhưng chỉ admin mới xóa được. Người duyệt chỉnh sửa bản dịch, không sửa được ngôn ngữ nguồn. Xem [Thành viên và vai trò](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/members.md#vai-tro-trong-du-an).

## Mục lục

<TOC/>

## Thêm từ điển

- **Từ mã nguồn của bạn**: chạy [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/push.md).
- **Từ Studio**: mở [/dictionary](https://studio.intlayer.org/dictionary), nhấp **Tạo** và nhập một key. Ứng dụng của bạn đọc từ điển theo key này.

<StudioView page="dictionary" highlight="create" />

## Sắp xếp lại các cột của danh sách

Kéo tiêu đề cột sang trái hoặc phải, hoặc kéo một dòng trong menu **Cột** nếu danh sách có menu này. Với bàn phím, đưa focus vào tiêu đề rồi nhấn `Alt + Shift + ←` hoặc `→`. Trình duyệt ghi nhớ thứ tự của từng danh sách.

## Nhập và xuất danh sách

Nhấp **Xuất JSON** trên thanh công cụ của danh sách để tải các mục xuống. Chọn nội dung của tệp:

| Lựa chọn                  | Các mục được xuất                                                       |
| ------------------------- | ----------------------------------------------------------------------- |
| **Tất cả dữ liệu**        | Mọi mục, trên mọi trang của danh sách                                   |
| **Bộ lọc của trang**      | Các mục khớp với tìm kiếm và bộ lọc. Hiển thị khi có dùng một trong hai |
| **Đã chọn**               | Các hàng bạn đã chọn. Hiển thị khi có ít nhất một hàng được chọn        |
| **Giới hạn số lượng mục** | Tối đa bằng số bạn nhập                                                 |

**Nhập JSON** đọc tệp được xuất từ cùng trang. Kiểm tra số mục, rồi nhấp **Nhập**. Mục đã có được cập nhật, các mục khác được thêm, và không có gì bị xóa. Cuối cùng, hộp thoại liệt kê các mục không nhập được.

| Danh sách                     | Mục được cập nhật khi trùng                             | Quyền cần có để nhập                        |
| ----------------------------- | ------------------------------------------------------- | ------------------------------------------- |
| Từ điển, bộ sưu tập, biến thể | ID, hoặc khóa, item và biến thể                         | Chỉnh sửa nội dung, không giới hạn ngôn ngữ |
| Thẻ                           | Khóa                                                    | Chỉnh sửa thẻ                               |
| Bảng thuật ngữ                | Thuật ngữ. Các thuật ngữ trong cấu hình được giữ nguyên | Chỉnh sửa bảng thuật ngữ                    |
| Funnel                        | Tên                                                     | Chỉnh sửa analytics                         |
| Bản ghi của một bảng          | ID                                                      | Chỉnh sửa bản ghi                           |

Bảng, asset, feature flag và thử nghiệm có thể xuất nhưng không thể nhập. Tệp xuất của asset chứa thông tin của chúng, không chứa tệp hình ảnh.

## Chỉnh sửa từ điển

Nhấp vào một từ điển trong [danh sách](https://studio.intlayer.org/dictionary), hoặc mở `/dictionary/<dictionary-key>`. Trang có các tab sau:

- **Nội dung**: các trường và bản dịch của chúng.
- **Chi tiết**: tiêu đề, mô tả, thẻ, location và kiểu.
- **Siêu dữ liệu**: dữ liệu bổ sung như slug hoặc ngày.

Chỉnh sửa các trường, rồi nhấp **Lưu thay đổi**. Di chuột lên nút để xem lại từng thay đổi trước khi lưu. **Hủy thay đổi** quay về phiên bản đã lưu.

Trang của bạn hiển thị nội dung mới ở lần build tiếp theo, hoặc ngay lập tức với [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md).

## Dịch nội dung

- **Một từ điển**: trong tab **Nội dung**, lọc theo **Thiếu**, rồi nhập bản dịch hoặc dùng các nút AI để điền một hàng hoặc một cột. Hãy xem lại các giá trị do AI tạo trước khi lưu.
- **Nhiều từ điển**: mở [/translate](https://studio.intlayer.org/translate), chỉnh sửa, rồi nhấp **Lưu tất cả**.
- **Tự động**: bật [tự động điền](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/projects.md#thiet-lap-ai-va-tu-đong-đien). Khi đó nút **Trạng thái dịch** xuất hiện ở thanh trên cùng và hiển thị các tác vụ đang chạy.

Dịch bằng AI dùng [tín dụng AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/organization.md#theo-doi-tin-dung-ai-va-dung-luong) của tổ chức, trừ khi dự án có AI key riêng.

<StudioView page="translate" />

## Thiết lập bảng thuật ngữ

Mở [/glossary](https://studio.intlayer.org/glossary) để chọn cách AI dịch tên sản phẩm và các thuật ngữ quan trọng. Trang này bị ẩn khỏi thanh bên cho đến khi bạn chọn **Bảng thuật ngữ** trong **Các mục hiển thị**.

Nhấp **Thêm thuật ngữ**, rồi nhập bản dịch cho từng ngôn ngữ. Chọn **Không dịch** cho thuật ngữ cần giữ nguyên, chẳng hạn tên thương hiệu. **Ý nghĩa** giúp AI khi một từ có nhiều nghĩa.

| Nguồn        | Nơi chỉnh sửa                                                                                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Studio**   | Trên trang này                                                                                                                                                                                               |
| **Cấu hình** | Trong [`ai.glossary`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md#cau-hinh-ai-(ai)>) của `intlayer.config.ts`, rồi chạy `npx intlayer config push`. Chỉ đọc trong Studio |

Nếu cả hai khai báo cùng một thuật ngữ, cấu hình được ưu tiên.

- **Admin** thêm, chỉnh sửa và xóa thuật ngữ.
- **Thành viên** thêm và chỉnh sửa thuật ngữ. Thành viên bị giới hạn ở một số ngôn ngữ có quyền của người duyệt trên các ngôn ngữ đó.
- **Người duyệt** chỉnh sửa bản dịch của ngôn ngữ mình phụ trách, trừ ngôn ngữ nguồn. Họ cũng có thể thêm thuật ngữ cho các ngôn ngữ này.

> Thuật ngữ thêm trong Studio áp dụng cho các bản dịch do Intlayer thực hiện: auto-fill, và `intlayer fill` với tài khoản Intlayer của bạn. Nếu bạn chạy `fill` với `@intlayer/ai` và khóa riêng, chỉ bảng thuật ngữ trong cấu hình được áp dụng.

Thuật ngữ mới không thay đổi các bản dịch hiện có.

## Chỉnh sửa nội dung trên trang của bạn

Mở [/editor](https://studio.intlayer.org/editor). Studio hiển thị ứng dụng của bạn: nhấn giữ một đoạn văn bản, hoặc `Ctrl`/`⌘` + nhấp vào đó, để chỉnh sửa từ điển của nó.

Trang này cần URL ứng dụng trong [cấu hình dự án](https://studio.intlayer.org/projects#configuration), và package `@intlayer/editor` trong ứng dụng của bạn. Xem [hướng dẫn thiết lập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md#cai-đat-goi-trinh-chinh-sua-va-phan-tich).

<StudioView page="editor" />

## Xóa từ điển

- **Một từ điển**: mở nó và nhấp **Xóa**, rồi giữ nút để xác nhận.
- **Nhiều từ điển**: đánh dấu chọn trong [danh sách](https://studio.intlayer.org/dictionary), nhấp **Xóa**, rồi giữ nút để xác nhận.

Xóa từ điển trong Studio không xóa tệp `.content` trong mã nguồn của bạn.

## Hợp nhất từ điển trùng lặp

Nếu hai từ điển dùng chung một key, nút **Hợp nhất** xuất hiện phía trên [danh sách](https://studio.intlayer.org/dictionary). Chọn từ điển muốn giữ: giá trị của nó được ưu tiên, còn từ điển kia bị xóa.

## Sắp xếp bằng thẻ, bộ sưu tập và biến thể

| Trang                                                 | Dùng để                                                                                                                                                           |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | Nhóm các từ điển và đưa hướng dẫn cho AI, chẳng hạn giọng văn                                                                                                     |
| [/collection](https://studio.intlayer.org/collection) | Quản lý danh sách các mục dùng chung một key. Xem [Bộ sưu tập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | Quản lý nhiều phiên bản của cùng một nội dung. Xem [Biến thể](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/variants.md)     |

Các trang này có thể bị ẩn khỏi thanh bên. Xem [Hiện mục bị ẩn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/navigation.md#hien-muc-bi-an).

## Tải lên hình ảnh

Mở [/assets](https://studio.intlayer.org/assets), nhấp **Tải lên hình ảnh**, rồi **Sao chép URL** để dùng hình ảnh trong nội dung của bạn.

Dùng thanh tìm kiếm để tìm ảnh theo tên, và **Chế độ hiển thị** để chuyển giữa dạng lưới và danh sách.

### Hiển thị ảnh khác nhau theo ngôn ngữ

Trong dự án đa ngôn ngữ, **Ngôn ngữ** mở ra sau mỗi lần tải lên. Với ảnh đã có, nhấp biểu tượng **Ngôn ngữ** trên thẻ của ảnh. Nhấp **Thêm ảnh** cạnh một ngôn ngữ để đặt ảnh cho ngôn ngữ đó.

Nhấp **Xem lớn hơn** trên một ảnh để duyệt các phiên bản: ảnh mặc định trước, sau đó đến từng ngôn ngữ, và bạn có thể thay thế hoặc gỡ ảnh tại đó.

URL bạn dùng trong nội dung không thay đổi. Ảnh được chọn theo thứ tự sau:

1. Search param `locale`: `https://…/image.png?locale=fr`
2. Cookie `INTLAYER_LOCALE` của khách truy cập
3. Ảnh mặc định

`fr-CA` dùng ảnh của `fr` nếu không có ảnh riêng. Nếu URL đã được dùng trước khi bạn thêm một ngôn ngữ, cache có thể vẫn trả về ảnh cũ trong tối đa một giờ.

> Trình duyệt chỉ gửi cookie đến domain mà cookie được đặt cho. Nếu trang của bạn và Intlayer API nằm trên các domain khác nhau (luôn đúng với bản được lưu trữ sẵn), hãy thêm `?locale=` vào URL.

## Các câu hỏi thường gặp

<FAQ>

<Question title="Vì sao từ điển của tôi không có trong danh sách?">

Kiểm tra dự án và môi trường ở thanh trên cùng, rồi đến các bộ lọc của danh sách. Nếu từ điển chỉ tồn tại trong mã nguồn, hãy push nó trước.

</Question>
<Question title="Vì sao tôi không thể chỉnh sửa hoặc lưu từ điển?">

Tạo và chỉnh sửa từ điển cần vai trò **Admin** hoặc **Thành viên** trong dự án. Người duyệt chỉ chỉnh sửa được bản dịch, không sửa được ngôn ngữ nguồn, và thành viên bị giới hạn ở một số ngôn ngữ chỉ chỉnh sửa các ngôn ngữ đó. Một số trường cũng chỉ đọc vì chúng đến từ mã nguồn của bạn.

</Question>
<Question title="Tôi nên dùng từ điển hay bảng cơ sở dữ liệu?">

Dùng từ điển cho văn bản giao diện, và [bảng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_database.md#tu-đien-hay-bang?) cho dữ liệu của bạn, như sản phẩm hoặc bài viết.

</Question>

</FAQ>

## Liên kết hữu ích

- [Tìm mọi thứ trong Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/navigation.md)
- [Thiết lập Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/feature_flags.md)
