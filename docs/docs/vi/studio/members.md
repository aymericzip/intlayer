---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Thành viên và vai trò: mời nhóm của bạn vào Intlayer Studio"
description: "Mời thành viên vào tổ chức Intlayer Studio, thêm họ vào dự án, chọn vai trò và giới hạn quyền truy cập ở một số môi trường hoặc ngôn ngữ."
keywords:
  - Thành viên
  - Vai trò
  - Quyền
  - Nhóm
  - Mời
  - Người duyệt
  - Quyền truy cập của dịch giả
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Thành viên và vai trò trong Intlayer Studio

Mời một người vào **tổ chức**, rồi thêm họ vào từng **dự án** mà họ làm việc.

| Cấp     | Ở đâu                                                                     |
| ------- | ------------------------------------------------------------------------- |
| Tổ chức | [/organization#members](https://studio.intlayer.org/organization#members) |
| Dự án   | [/projects#members](https://studio.intlayer.org/projects#members)         |

## Mục lục

<TOC/>

## Mời một người

<Steps>
<Step number={1} title="Mời họ vào tổ chức">

Mở [Tổ chức > Thành viên](https://studio.intlayer.org/organization#members), nhập email của họ trong **Mời thành viên**, chọn vai trò và nhấp **Mời**. Họ sẽ nhận được email. Nếu chưa có tài khoản, một tài khoản sẽ được tạo cho địa chỉ đó.

Chỉ admin của tổ chức mới mời được. Số lượng thành viên phụ thuộc vào [gói](https://studio.intlayer.org/pricing) của bạn.

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="Thêm họ vào dự án">

Chọn dự án, mở [Dự án > Thành viên](https://studio.intlayer.org/projects#members), chọn người đó trong **Thêm thành viên**, chọn vai trò và nhấp **Thêm**.

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## Vai trò trong tổ chức

| Vai trò        | Có thể                                                       |
| -------------- | ------------------------------------------------------------ |
| **Admin**      | Quản lý thành viên, vai trò, thanh toán, SSO và mọi dự án    |
| **Thành viên** | Thuộc tổ chức và làm việc trên các dự án mà họ được thêm vào |

## Vai trò trong dự án

| Vai trò         | Có thể                                                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Admin**       | Quản lý cài đặt, thành viên, khóa truy cập và toàn bộ nội dung của dự án, bao gồm từ điển                                           |
| **Thành viên**  | Tạo và chỉnh sửa từ điển, thẻ và bản ghi cơ sở dữ liệu, đọc số liệu phân tích, bật tắt feature flag và chạy thử nghiệm              |
| **Người duyệt** | Đọc nội dung và số liệu phân tích, chỉnh sửa bản dịch của từ điển và bản ghi cơ sở dữ liệu, không sửa được ngôn ngữ nguồn của chúng |

Admin của tổ chức có quyền của admin dự án trên mọi dự án, trừ bản ghi cơ sở dữ liệu, vốn cần một vai trò trong dự án.

> Chỉ admin mới xóa được từ điển và thẻ.

## Đổi vai trò

Mở danh sách thành viên của tổ chức hoặc dự án và chọn vai trò khác trong cột **Vai trò**. Thay đổi được lưu ngay.

Bạn cũng có thể nhấp vào ảnh đại diện của một thành viên ở phần đầu trang tổ chức hoặc dự án. Hồ sơ của họ mở ra, và admin có thể đổi vai trò hoặc xóa thành viên tại đó.

Tổ chức và dự án luôn giữ ít nhất một admin. Để rời vị trí admin cuối cùng, trước tiên hãy nâng quyền cho người khác.

<StudioView page="projects#members" highlight="role" />

## Giới hạn thành viên ở một số môi trường hoặc ngôn ngữ

Ví dụ, một người chỉ làm việc với phiên bản tiếng Pháp của nội dung, hoặc một cộng tác viên bên ngoài không được động vào production.

1. Mở [Dự án > Thành viên](https://studio.intlayer.org/projects#members).
2. Nhấp **Cấu hình quyền truy cập** trên hàng của thành viên. Admin dự án luôn có toàn quyền, nên nút này không hiện với họ.
3. Chọn **Giới hạn cho các môi trường cụ thể** hoặc **Giới hạn cho các ngôn ngữ cụ thể**, rồi đánh dấu những mục họ được dùng.
4. Nhấp **Lưu**.

Thành viên bị giới hạn ở một số ngôn ngữ chỉ chỉnh sửa bản dịch của các ngôn ngữ đó trong từ điển. Họ không thể tạo từ điển, thêm hoặc xóa trường, hay thay đổi giá trị dùng chung cho mọi ngôn ngữ. [Khóa truy cập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/access_keys.md#chon-quyen) của họ không thể ghi từ điển.

Thành viên không được dùng production sẽ mở Studio ở môi trường đầu tiên mà họ có quyền truy cập.

## Xóa thành viên

- **Khỏi dự án**: nhấp **Xóa thành viên** trong [Dự án > Thành viên](https://studio.intlayer.org/projects#members). Họ vẫn ở trong tổ chức.
- **Khỏi tổ chức**: nhấp **Xóa thành viên** trong [Tổ chức > Thành viên](https://studio.intlayer.org/organization#members), rồi giữ nút để xác nhận.
- **Từ hồ sơ**: nhấp vào ảnh đại diện của thành viên ở phần đầu trang, rồi giữ **Xóa thành viên**. Thao tác này xóa họ khỏi dự án hoặc tổ chức bạn đang xem.

Khóa truy cập thuộc về dự án, không thuộc về cá nhân. Nếu thành viên biết một client secret, hãy [làm mới khóa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/access_keys.md#lam-moi-khoa).

## Liên kết hữu ích

- [Tìm mọi thứ trong Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/navigation.md)
- [Khóa truy cập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/access_keys.md)
- [Thiết lập SSO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/organization.md#thiet-lap-sso)
