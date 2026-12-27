---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Quản lý tổ chức Intlayer Studio: gói, thanh toán và SSO"
description: "Đổi gói Intlayer Studio, tìm hóa đơn, theo dõi tín dụng AI và dung lượng, thiết lập SSO hoặc trình gửi thư tùy chỉnh, và xóa tổ chức."
keywords:
  - Tổ chức
  - Thanh toán
  - Gói
  - Hóa đơn
  - Tín dụng AI
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# Quản lý tổ chức Intlayer Studio

Tổ chức gom thành viên, dự án và gói của bạn. Chỉ admin của tổ chức mới thay đổi được cài đặt.

**Ở đâu:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). Các mục của trang hiện trên thanh bên khi bạn mở trang.

## Mục lục

<TOC/>

## Tạo hoặc chuyển tổ chức

Mở menu tổ chức ở thanh trên cùng. Chọn tổ chức khác, hoặc nhấp **Tạo tổ chức mới**. Tên như `my-company` sẽ thành **My Company**.

Để đổi tên tổ chức hiện tại, mở [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## Đổi gói và tìm hóa đơn

**Ở đâu:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **Nâng cấp**: mở [trang bảng giá](https://studio.intlayer.org/pricing).
- **Xem hóa đơn**: hiển thị hóa đơn và phương thức thanh toán của bạn. Nút này xuất hiện sau khi bạn đã đăng ký.
- **Hủy gói**: kết thúc đăng ký.

Instance tự host không có gói, nên mục này chỉ hiển thị tín dụng AI.

<StudioView page="organization#plan" highlight="upgrade" />

## Theo dõi tín dụng AI và dung lượng

- [/organization#plan](https://studio.intlayer.org/organization#plan): tín dụng đã dùng trong tháng và dung lượng của tổ chức.
- [/projects#usage](https://studio.intlayer.org/projects#usage): mức dùng AI theo ngày. Admin tổ chức có thể chuyển từ **Dự án** sang **Tổ chức**. Xem [Theo dõi mức dùng của dự án](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/projects.md#theo-doi-muc-dung-cua-du-an).
- **Sử dụng cá nhân** hiển thị AI provider, mô hình và key của dự án hiện tại, khi dự án có key riêng. Admin dự án có thể nhấp biểu tượng bút chì cạnh **Mô hình** để thay đổi.
- Vòng tròn ở thanh trên cùng cho biết phần còn lại.

Khi đã dùng hết tín dụng, các tính năng AI dừng cho đến lần đặt lại hằng tháng. Để tiếp tục, hãy nâng cấp gói hoặc [dùng AI key của riêng bạn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/projects.md#thiet-lap-ai-va-tu-đong-đien).

## Thiết lập SSO

**Ở đâu:** [/organization#security](https://studio.intlayer.org/organization#security)

1. Bật **Bật SSO** và chọn loại provider: OIDC hoặc SAML.
2. Nhập các domain email của công ty. Người dùng thuộc các domain này sẽ phải đăng nhập bằng SSO.
3. Nhập thông tin của identity provider: issuer URL, client ID và client secret cho OIDC, hoặc entity ID, SSO URL và chứng chỉ cho SAML.
4. Nhấp **Lưu cấu hình SSO**.

## Gửi email từ provider của riêng bạn

**Ở đâu:** [/organization#email](https://studio.intlayer.org/organization#email)

Bật **Sử dụng trình gửi thư tùy chỉnh** để gửi lời mời và thông báo qua SMTP hoặc Resend thay cho trình gửi thư mặc định của Intlayer.

## Xóa tổ chức

> [!WARNING]
> Không thể hoàn tác thao tác này. Tài khoản của các thành viên được giữ lại.

1. Trước tiên hãy [xóa mọi dự án](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/projects.md#xoa-du-an) của tổ chức. Không thể xóa tổ chức còn dự án.
2. Mở [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone), nhấp **Xóa tổ chức**, rồi giữ nút để xác nhận.

<StudioView page="organization#danger-zone" highlight="delete" />

## Liên kết hữu ích

- [Tìm mọi thứ trong Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/navigation.md)
- [Thành viên và vai trò](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/members.md)
- [Tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)
