---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Quản lý tài khoản Intlayer Studio: mật khẩu, 2FA và xóa tài khoản"
description: "Đổi tên, ảnh đại diện hoặc mật khẩu Intlayer Studio, bật xác thực hai yếu tố, thêm passkey, kết nối GitHub hoặc xóa tài khoản."
keywords:
  - Tài khoản
  - Hồ sơ
  - Mật khẩu
  - Xác thực hai yếu tố
  - Passkey
  - Xóa tài khoản
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# Quản lý tài khoản Intlayer Studio

Mọi cài đặt cá nhân nằm trên một trang.

**Ở đâu:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile), hoặc nhấp vào email của bạn ở cuối thanh bên, rồi **Xem hồ sơ**.

## Mục lục

<TOC/>

## Đổi tên hoặc ảnh đại diện

- **Tên**: nhấp **Chỉnh sửa hồ sơ**.
- **Ảnh đại diện**: nhấp vào ảnh hiện tại và chọn tệp JPEG, PNG, WebP hoặc GIF.

<StudioView page="profile" highlight="rename" />

## Đổi hoặc đặt lại mật khẩu

- **Bạn biết mật khẩu**: nhấp **Đổi mật khẩu** trong hồ sơ, hoặc mở [/auth/password/change](https://studio.intlayer.org/auth/password/change). Chọn **Đăng xuất khỏi các thiết bị khác của tôi** để đóng các phiên khác.
- **Bạn chưa có mật khẩu** vì đã đăng ký bằng GitHub, Google hoặc provider khác: cũng trang đó sẽ gửi email cho bạn liên kết để đặt mật khẩu.
- **Bạn quên mật khẩu**: mở [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) và nhập email. Nếu liên kết đã hết hạn, trang sẽ cho bạn liên kết mới.

## Bật xác thực hai yếu tố

1. Trong **Xác thực hai yếu tố**, nhấp **Bật xác thực hai yếu tố** và nhập mật khẩu.
2. Quét mã QR bằng ứng dụng xác thực, hoặc sao chép khóa vào ứng dụng, rồi nhập mã 6 chữ số.
3. Lưu các mã dự phòng ở nơi an toàn. Nếu mất thiết bị, hãy nhấp **Dùng mã dự phòng** khi đăng nhập.

<StudioView page="profile" highlight="two-factor" />

## Thêm passkey

Trong **Khóa truy cập** (passkey), thêm một passkey để đăng nhập bằng vân tay, khuôn mặt hoặc khóa bảo mật thay cho mật khẩu.

## Kết nối GitHub, GitLab hoặc tài khoản khác

Trong **Tài khoản đã kết nối**, nhấp **Kết nối** cạnh provider: Google, GitHub, GitLab, Atlassian, Codeberg, Gitee, LinkedIn hoặc Microsoft.

Để liên kết một repository với dự án, xem [Kết nối repository Git](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/projects.md#ket-noi-repository-git).

## Dùng nhiều tài khoản

Nhấp vào email của bạn ở cuối thanh bên, rồi **Thêm tài khoản khác**. Cũng menu đó cho phép chuyển giữa các tài khoản và đăng xuất từng tài khoản.

## Xóa tài khoản

> [!WARNING]
> Không thể hoàn tác thao tác này. Bạn cũng bị xóa khỏi mọi tổ chức và dự án.

Các tổ chức và dự án của bạn không bị xóa cùng tài khoản. Nếu bạn là admin duy nhất của một tổ chức, trước tiên hãy [nâng quyền cho thành viên khác](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/members.md#đoi-vai-tro) hoặc [xóa tổ chức](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/organization.md#xoa-to-chuc). Nếu không, sẽ không ai quản lý được tổ chức đó.

1. Mở [hồ sơ của bạn](https://studio.intlayer.org/profile) và cuộn đến vùng nguy hiểm ở cuối trang.
2. Nhấp **Xóa tài khoản**.
3. Nhập địa chỉ email, rồi giữ nút để xác nhận.

<StudioView page="profile" highlight="delete" />

## Liên kết hữu ích

- [Tìm mọi thứ trong Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/navigation.md)
- [Thành viên và vai trò](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/members.md)
