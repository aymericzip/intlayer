---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Điều hướng Intlayer Studio: tìm mọi trang và cài đặt"
description: "Tìm đúng URL Intlayer Studio cho từng việc: tạo khóa truy cập, thêm thành viên, quản lý từ điển, đổi môi trường, đổi gói hoặc xóa tài khoản."
keywords:
  - Intlayer Studio
  - Điều hướng
  - Bảng điều khiển
  - Khóa truy cập
  - Thành viên
  - Từ điển
  - Cài đặt tài khoản
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Điều hướng Intlayer Studio

URL trực tiếp cho từng công việc trong [Intlayer Studio](https://studio.intlayer.org).

Bạn tự host? Hãy thay `https://studio.intlayer.org` bằng URL của bạn. Các đường dẫn giống nhau.

## Mục lục

<TOC/>

## Trước khi bắt đầu: tổ chức, dự án, môi trường

Studio có ba cấp:

- **Tổ chức** chứa thành viên, gói và các dự án.
- **Dự án** chứa nội dung, khóa truy cập và cấu hình của một ứng dụng.
- **Môi trường** (`production`, `staging`…) chứa phiên bản nội dung riêng của một dự án.

URL của Studio không chứa tên dự án. **Mỗi trang hiển thị tổ chức, dự án và môi trường đang chọn ở thanh trên cùng**: nếu một liên kết mở sai nội dung, hãy kiểm tra các lựa chọn này trước.

<StudioView page="overview" highlight="projects" />

## Tìm trang theo công việc

### Tài khoản

| Tôi muốn…                       | Đến                                                                             |
| ------------------------------- | ------------------------------------------------------------------------------- |
| Đăng nhập                       | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| Tạo tài khoản                   | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| Đặt lại mật khẩu đã quên        | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| Đổi tên, ảnh đại diện, mật khẩu | [/profile](https://studio.intlayer.org/profile)                                 |
| Bật 2FA hoặc thêm passkey       | [/profile](https://studio.intlayer.org/profile)                                 |
| Kết nối GitHub, GitLab, Google  | [/profile](https://studio.intlayer.org/profile), **Tài khoản đã kết nối**       |
| Xóa tài khoản của tôi           | [/profile](https://studio.intlayer.org/profile), **Xóa tài khoản** ở cuối trang |

Xem [Quản lý tài khoản](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/account.md).

### Dự án

| Tôi muốn…                                   | Đến                                                                           |
| ------------------------------------------- | ----------------------------------------------------------------------------- |
| Tạo, mở hoặc đổi tên dự án                  | [/projects](https://studio.intlayer.org/projects)                             |
| Tạo, làm mới hoặc xóa khóa truy cập         | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| Thêm thành viên vào dự án, giới hạn quyền   | [/projects#members](https://studio.intlayer.org/projects#members)             |
| Đổi ngôn ngữ hoặc URL ứng dụng              | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| Tạo, di chuyển hoặc xóa môi trường          | [/projects#general](https://studio.intlayer.org/projects#general)             |
| Dùng AI key của riêng tôi, bật tự động điền | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Kết nối repository Git, CI hoặc webhook     | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| Xem mức dùng AI theo ngày và dung lượng     | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| Xóa dự án                                   | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

Xem [Quản lý dự án](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/projects.md) và [Khóa truy cập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/access_keys.md).

### Tổ chức

| Tôi muốn…                            | Đến                                                                               |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| Đổi tên tổ chức                      | [/organization#general](https://studio.intlayer.org/organization#general)         |
| Mời hoặc xóa thành viên, đổi vai trò | [/organization#members](https://studio.intlayer.org/organization#members)         |
| Đổi gói, xem hóa đơn                 | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Xem tín dụng AI và dung lượng        | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Thiết lập SSO                        | [/organization#security](https://studio.intlayer.org/organization#security)       |
| Gửi email từ provider của riêng tôi  | [/organization#email](https://studio.intlayer.org/organization#email)             |
| Xóa tổ chức                          | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

Xem [Thành viên và vai trò](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/members.md) và [Quản lý tổ chức](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/organization.md).

### Nội dung

| Tôi muốn…                                 | Đến                                                             |
| ----------------------------------------- | --------------------------------------------------------------- |
| Xem tiến độ dịch                          | [/](https://studio.intlayer.org), trang **Tổng quan**           |
| Tạo, chỉnh sửa hoặc xóa từ điển           | [/dictionary](https://studio.intlayer.org/dictionary)           |
| Mở một từ điển                            | `/dictionary/<dictionary-key>`                                  |
| Dịch nhiều từ điển song song              | [/translate](https://studio.intlayer.org/translate)             |
| Chỉnh sửa nội dung trực tiếp trên trang   | [/editor](https://studio.intlayer.org/editor)                   |
| Quản lý bộ sưu tập                        | [/collection](https://studio.intlayer.org/collection)           |
| Quản lý biến thể                          | [/variants](https://studio.intlayer.org/variants)               |
| Đưa hướng dẫn cho AI bằng thẻ             | [/tags](https://studio.intlayer.org/tags)                       |
| Đặt bảng thuật ngữ mà AI tuân theo        | [/glossary](https://studio.intlayer.org/glossary)               |
| Tải lên hình ảnh                          | [/assets](https://studio.intlayer.org/assets)                   |
| Duyệt bảng và bản ghi                     | [/database](https://studio.intlayer.org/database)               |
| Nhập hoặc xuất bản ghi                    | `/database/<table>`                                             |
| Nhập hoặc xuất danh sách khác ở dạng JSON | **Nhập JSON** và **Xuất JSON** trên thanh công cụ của danh sách |
| Đọc schema của một bảng                   | `/database/<table>/schema`                                      |
| Làm trống hoặc xóa một bảng               | `/database/<table>/settings`                                    |

Xem [Quản lý nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/content.md) và [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_database.md).

### Phát hành và đo lường

| Tôi muốn…                              | Đến                                                                         | Hướng dẫn                                                                                                                    |
| -------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Bật tắt feature flag                   | [/flags](https://studio.intlayer.org/flags)                                 | [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/feature_flags.md)                              |
| Xem hoặc bắt đầu A/B test              | [/experiments](https://studio.intlayer.org/experiments)                     | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md)                                   |
| Tạo A/B test                           | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md)                                   |
| Xem khách truy cập, trang, ngôn ngữ    | [/analytics](https://studio.intlayer.org/analytics)                         | [Phân tích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md)                                      |
| Xem các goal gửi bằng `track()`        | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [Phân tích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md)                                      |
| Tạo phễu chuyển đổi                    | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [Phân tích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md#pheu)                                 |
| Xóa dữ liệu analytics                  | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [Phân tích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md#xoa-du-lieu)                          |
| Đặt lại kết quả của một thử nghiệm A/B | `/experiments/<experiment-key>/setup`                                       | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md#thay-đoi-mot-thu-nghiem-đang-chay) |
| Quét lỗi i18n SEO trên trang của tôi   | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                              |
| Chỉnh sửa repository GitHub online     | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                              |

## Di chuyển trong giao diện

### Thanh trên cùng

- **Menu tổ chức, dự án và môi trường**: chuyển đổi giữa chúng, hoặc tạo tổ chức hay dự án. Menu môi trường chỉ mở khi dự án có nhiều môi trường.
- **Menu ứng dụng**: xuất hiện khi `auth.applicationURL` có nhiều URL. Menu này chọn URL mà trình chỉnh sửa trực quan, trình quét và liên kết truy cập sẽ mở. Analytics giữ bộ lọc tên miền riêng.
- **Tìm kiếm** (`Ctrl + K` hoặc `⌘ K`): mở bất kỳ trang, từ điển, bảng cơ sở dữ liệu hoặc thẻ nào, và đổi giao diện màu.
- **Vòng mức dùng**: tín dụng AI và dung lượng còn lại.
- **Trợ lý AI**: trả lời câu hỏi về dự án của bạn và có thể thực hiện thay đổi sau khi bạn phê duyệt.

Nhấp biểu tượng thông tin bên cạnh tiêu đề trang (**Giới thiệu về trang này**) để xem trang dùng để làm gì và mở hướng dẫn của trang.

Ngôn ngữ và giao diện màu của Studio nằm ở cuối trang.

<StudioView page="assistant" />

### Thanh bên

Thanh bên nhóm các trang thành **Nội dung**, **Phát triển**, **Thông tin chi tiết** và **Cài đặt**.

- Nhấp **Quay lại tất cả dự án** để rời dự án hiện tại và xem danh sách. Từ đó, **Quay lại tất cả tổ chức** hiển thị các tổ chức của bạn.
- Nhấp vào email ở cuối thanh để mở hồ sơ, thêm tài khoản khác hoặc đăng xuất.
- Di chuột lên một từ điển, thẻ, bảng hoặc trang trình chỉnh sửa và mở **Thêm hành động** để ghim hoặc đổi tên. Kéo các mục để sắp xếp lại.
- Mở một từ điển, thẻ, bảng hoặc bản ghi rồi nhấp biểu tượng ghim (**Ghim vào thanh bên**) để giữ nó trên thanh bên.
- Nhấn `Alt + ←` để thu gọn thanh bên.

<StudioView page="dictionary" />

### Hiện mục bị ẩn

Bị ẩn theo mặc định:

| Mục                                                   | Cách hiện                                                                                                                                                              |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cơ sở dữ liệu, Biến thể, Cờ tính năng, Thử nghiệm A/B | Hiện khi được khai báo trong cấu hình bạn đã push. Để hiện sớm hơn, nhấp biểu tượng cài đặt (**Các mục hiển thị**).                                                    |
| Bộ sưu tập, Thẻ                                       | Hiện khi có từ điển dùng chúng. Để hiện sớm hơn, dùng **Các mục hiển thị**.                                                                                            |
| Bảng thuật ngữ                                        | Lúc đầu luôn ẩn. Để hiện, dùng **Các mục hiển thị**.                                                                                                                   |
| Trình chỉnh sửa                                       | Hiện khi `editor.enabled` là `true` trong cấu hình bạn đã push. Để hiện sớm hơn, dùng **Các mục hiển thị**.                                                            |
| IDE                                                   | Hiện khi một repository GitHub được kết nối trong [/projects#repository](https://studio.intlayer.org/projects#repository). Để hiện sớm hơn, dùng **Các mục hiển thị**. |
| Tài nguyên                                            | Hiện khi dự án có asset. Để tải lên asset đầu tiên, dùng **Các mục hiển thị**.                                                                                         |
| Trình quét                                            | Hiện khi URL ứng dụng của dự án là công khai. Không thể quét URL `localhost`.                                                                                          |
| Phân tích                                             | Hiện khi `@intlayer/analytics` được bật trong cấu hình bạn đã push, hoặc khi có lượt truy cập được thu thập. Để hiện sớm hơn, dùng **Các mục hiển thị**.               |

**Từ điển** và **Dịch** hiện theo mặc định. Để ẩn một mục, bỏ chọn mục đó trong **Các mục hiển thị**.

Chạy `npx intlayer config push` để cập nhật các mặc định này từ `intlayer.config.ts` của bạn. Bạn vẫn có thể chọn hoặc bỏ chọn bất kỳ mục nào trong **Các mục hiển thị**: trình duyệt nhớ lựa chọn của bạn, cho đến khi một lần push thay đổi các mặc định.

Vai trò của bạn cũng có thể ẩn một mục: Cơ sở dữ liệu, Cờ tính năng và Thử nghiệm A/B cần quyền đọc tương ứng.

## Các câu hỏi thường gặp

<FAQ>

<Question title="Vì sao /projects mở cài đặt của một dự án thay vì danh sách?">

Đang có một dự án được chọn. Nhấp **Quay lại tất cả dự án** ở đầu thanh bên để xem danh sách.

</Question>
<Question title="Vì sao tôi bị đưa đến trang dự án hoặc tổ chức khi mở liên kết?">

Trang đó cần một dự án, nhưng chưa dự án nào được chọn. Chọn tổ chức, rồi dự án, và mở lại liên kết.

</Question>
<Question title="Vì sao một nút bị vô hiệu hóa hoặc một mục bị thiếu?">

Vai trò của bạn không cho phép thao tác đó. Ví dụ, chức năng xóa dự án chỉ hiện với admin dự án. Xem [Thành viên và vai trò](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/members.md).

</Question>

</FAQ>
