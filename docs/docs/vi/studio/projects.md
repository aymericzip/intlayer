---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Quản lý dự án Intlayer Studio: môi trường, Git và cài đặt"
description: "Tạo dự án Intlayer Studio, đổi ngôn ngữ và URL ứng dụng, thêm môi trường, kết nối repository Git, thiết lập AI và xóa dự án."
keywords:
  - Dự án
  - Môi trường
  - Repository Git
  - Cấu hình
  - Webhook
  - Tự động điền
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Quản lý dự án trong Intlayer Studio

Dự án chứa nội dung, khóa truy cập và cấu hình của một ứng dụng.

Mỗi ứng dụng một dự án giúp số liệu phân tích, feature flag và khóa truy cập được tách biệt. Các dự án có thể [dùng chung từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md#projectids-string).

**Ở đâu:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). Trang hiển thị cài đặt của dự án đang chọn, với các mục trên thanh bên, hoặc danh sách dự án nếu chưa chọn dự án nào. Nhấp **Quay lại tất cả dự án** trên thanh bên để về danh sách.

## Mục lục

<TOC/>

## Tìm dự án

Tìm theo tên trong danh sách, rồi nhấp vào dự án để mở. Để chuyển từ trang khác, mở menu dự án ở thanh trên cùng.

Logo cạnh tên là framework của dự án. Với TanStack Start, đó là thư viện UI: React hoặc Solid. Studio phát hiện nó và chụp ảnh màn hình dự án khi URL ứng dụng được đặt hoặc thay đổi. Còn [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/configuration.md) đọc thông tin này từ `package.json` của bạn. Cho đến lúc đó, Studio hiển thị chữ cái đầu của tên.

## Tạo dự án

Nhấp **Tạo dự án** trong danh sách, hoặc mở menu dự án ở thanh trên cùng và nhấp **Tạo dự án mới**. Sau đó chọn một trong hai:

- **Nhập repository Git**: Studio tìm `intlayer.config` của bạn và tạo dự án từ đó.
- **Bắt đầu với một dự án trống**: nhập tên.

Tên theo kiểu repository được chuyển thành tên dễ đọc: `intlayer-vite-react-template` tạo ra **Intlayer Vite React Template**. Để đổi tên dự án, mở [/projects#general](https://studio.intlayer.org/projects#general).

Số lượng dự án phụ thuộc vào [gói](https://studio.intlayer.org/pricing) của bạn. Tiếp theo, [tạo khóa truy cập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/access_keys.md) để kết nối ứng dụng.

## Thay đổi cấu hình

**Ở đâu:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

Mục này chứa các ngôn ngữ, URL ứng dụng và cài đặt AI của dự án. Để cập nhật:

- Push từ mã nguồn bằng [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/configuration.md).
- Với vai trò admin dự án, dùng các nút trong mục: **Chỉnh sửa cấu hình**, **Tải lên tệp cấu hình** hoặc **Nhấp từ kho lưu trữ**. Các nút xuất hiện khi dự án đã có cấu hình.

<StudioView page="projects#configuration" highlight="locales" />

[Trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/content.md#chinh-sua-noi-dung-tren-trang-cua-ban) cần URL ứng dụng.

## Dùng môi trường

**Ở đâu:** [/projects#general](https://studio.intlayer.org/projects#general), trong **Môi trường**

Mỗi môi trường có nội dung riêng. `production` luôn tồn tại và không thể xóa. Chỉ admin dự án mới tạo, di chuyển hoặc xóa được môi trường.

- **Tạo**: nhấp **Thêm môi trường**, nhập tên như `staging`, rồi nhấp **Tạo**.
- **Chuyển**: chọn trong danh sách, hoặc dùng menu môi trường ở thanh trên cùng.
- **Đặt URL**: nhấp biểu tượng bút chì và nhập nơi ứng dụng chạy, ví dụ `https://my-app-staging.vercel.app`. Khi đó số liệu phân tích, trình chỉnh sửa trực quan và các request từ trình duyệt dùng public key hoạt động trên domain đó. Nếu không có URL, môi trường dùng URL của dự án.
- **Sao chép nội dung**: nhấp **Di chuyển**, chọn nguồn và đích, rồi chọn nội dung cần sao chép. **Chỉ điền phần thiếu** giữ nội dung đã có ở đích, **Ghi đè tất cả** thay thế nó.
- **Xóa**: nhấp biểu tượng thùng rác, rồi giữ nút để xác nhận. Nội dung và cài đặt của môi trường sẽ mất.

Trong CLI, `--env staging` nạp `.env.staging`:

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` lưu cấu hình trên môi trường đó, bao gồm `auth.applicationURL`. Cài đặt của dự án không thay đổi.

<StudioView page="projects#general" highlight="environments" />

## Thiết lập AI và tự động điền

**Ở đâu:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **Sử dụng OpenRouter**: chạy các tính năng AI bằng key và mô hình OpenRouter của riêng bạn. Khi đó chúng không còn dùng tín dụng AI trong gói của bạn.
- **Tự động điền khi push**: tự động dịch nội dung còn thiếu khi một từ điển thay đổi.

<StudioView page="projects#ai" highlight="auto-fill" />

Xem [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/autoFill.md) để dịch từ codebase của bạn.

## Kết nối repository Git

**Ở đâu:** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio hỗ trợ GitHub, GitLab (kể cả self-hosted), Bitbucket, Codeberg và Gitee. Nhấp vào một provider: nếu tài khoản chưa được kết nối, trang ủy quyền sẽ mở ngay. Sau đó chọn repository. Nếu repository chỉ có một tệp cấu hình Intlayer, Studio dùng luôn mà không hỏi.

Sau khi kết nối, một hộp thoại gợi ý tạo [khóa truy cập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/access_keys.md) nếu dự án chưa có khóa nào.

Bạn cũng có thể:

- **Đổi nhánh**: sửa **Nhánh** trong repository đã kết nối, rồi nhấp **Lưu**. Nhánh đó phải chứa tệp cấu hình.
- **Commit các chỉnh sửa CMS vào kho mã**: khi một từ điển có location `hybrid` được chỉnh sửa trong Studio, tệp `.content` của nó được cập nhật và commit.
- **Dùng mã component làm ngữ cảnh dịch**: khi Studio dịch một từ điển do [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) trích xuất, AI nhận mã nguồn component từ repository, nhờ đó biết mỗi đoạn văn bản được hiển thị ở đâu. Các class CSS bị loại bỏ và các secret phát hiện được sẽ bị che. Bật theo mặc định.
- **Cấu hình CI**: kiểm tra repository đã có CI workflow chưa, và thêm workflow build ứng dụng khi nội dung thay đổi.
- **Thêm Webhook**: gọi Vercel, Netlify hoặc pipeline của riêng bạn khi nội dung thay đổi.

<StudioView page="projects#repository" highlight="provider" />

Xem [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md).

## Theo dõi mức dùng của dự án

**Ở đâu:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **Sử dụng AI**: tín dụng, token và request trong 7, 30 hoặc 90 ngày gần nhất, theo từng ngày. Các lệnh gọi bằng AI key của riêng bạn được tính vào token, không tính vào tín dụng.
- **Tính năng**, **Mô hình** và **Khóa truy cập** chia nhỏ mức dùng này. Thành viên chỉ thấy các khóa truy cập do họ tạo.
- **Thành viên** hiển thị mức dùng của từng thành viên, chỉ cho admin.
- **Dung lượng**: kích thước các bảng cơ sở dữ liệu và asset của dự án, cùng phần còn lại trong gói của tổ chức. Instance tự host không giới hạn dung lượng, nên mục này bị ẩn.

Admin tổ chức có thể chuyển từ **Dự án** sang **Tổ chức** để xem gộp mọi dự án.

<StudioView page="projects#usage" />

## Xóa dự án

> [!WARNING]
> Không thể hoàn tác thao tác này. Mọi thứ trong dự án bị xóa, ở mọi môi trường: từ điển, thẻ, asset và tệp của chúng, bảng cơ sở dữ liệu, feature flag, thử nghiệm, số liệu phân tích, khóa truy cập và cài đặt.

Chỉ admin dự án mới thấy mục này.

1. Mở [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) và nhấp **Xóa dự án**.
2. Kiểm tra danh sách những gì bị xóa cùng dự án.
3. Nhập tên dự án, hoặc sao chép bằng nút rồi dán vào.
4. Giữ **Xóa** để xác nhận.

Từ điển dùng chung với dự án khác được giữ lại, chỉ bị gỡ khỏi dự án này. Tài khoản của các thành viên dự án cũng được giữ lại.

<StudioView page="projects#danger-zone" highlight="delete" />

## Liên kết hữu ích

- [Tìm mọi thứ trong Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/navigation.md)
- [Khóa truy cập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/access_keys.md)
- [Thành viên và vai trò](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/members.md)
- [Tham chiếu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)
