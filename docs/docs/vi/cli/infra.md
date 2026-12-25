---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: tự host Intlayer Studio"
description: "Cài ứng dụng desktop Intlayer hoặc tự host Intlayer Studio bằng Docker, dưới dạng container all-in-one hoặc stack Docker Compose."
keywords:
  - CLI
  - Cơ sở hạ tầng
  - Tự lưu trữ
  - Ứng dụng máy tính để bàn
  - Docker
  - Docker Compose
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - infra
history:
  - version: 9.5.6
    date: 2026-09-21
    changes: "Thêm lệnh init infra"
author: aymericzip
---

# Lệnh Intlayer CLI Init Infra

## Mô tả

`init infra` thiết lập Intlayer trên máy của bạn: ứng dụng desktop hoặc Studio tự host. Lệnh tải trình cài đặt được lưu trữ (`https://intlayer.org/install.sh` trên macOS / Linux, `https://intlayer.org/install.ps1` trên Windows) và chạy trong terminal của bạn, nên các câu hỏi và tiến trình hiển thị nguyên vẹn.

Lệnh sẽ hỏi bạn muốn chạy Intlayer như thế nào, hoặc cho phép bỏ qua bước này:

- **Ứng dụng máy tính để bàn**: tải bảng điều khiển gốc cho hệ điều hành và CPU của bạn, sau đó mở hoặc cài đặt. Nó kết nối với backend Intlayer Cloud.
- **Docker tất cả trong một (All-in-one)**: bảng điều khiển + API + MongoDB + Redis + MinIO trong một vùng chứa với một ổ đĩa. Ghi các khóa bí mật được tạo vào `./intlayer.env` và kéo `intlayer/cms-all`.
- **Docker Compose**: một vùng chứa cho mỗi dịch vụ, để tự lưu trữ có thể mở rộng. Ghi `docker-compose.yml` và `.env` vào `./intlayer/` và kéo các hình ảnh.

CLI chạy trình cài đặt được lưu trữ thay vì triển khai lại các bước của nó, nên `npx intlayer init infra` và `curl -fsSL https://intlayer.org/install.sh | sh` thực hiện cùng một quá trình cài đặt.

## Cách sử dụng

```bash packageManager="npm"
npx intlayer init infra [options]
```

```bash packageManager="yarn"
yarn intlayer init infra [options]
```

```bash packageManager="pnpm"
pnpm intlayer init infra [options]
```

```bash packageManager="bun"
bun x intlayer init infra [options]
```

Bước tương tự cũng được cung cấp trong danh sách kiểm tra của `npx intlayer init --interactive`, tại mục **Cơ sở hạ tầng (ứng dụng máy tính để bàn / tự lưu trữ)**.

## Tùy chọn

- `-m, --mode <mode>` - Tùy chọn, nhưng bắt buộc khi không có terminal. Bỏ qua menu: `desktop`, `docker` (tất cả trong một) hoặc `compose`. Giá trị khác sẽ thoát với lỗi liệt kê các chế độ này.

## Ví dụ

### Chọn chế độ tương tác

```bash
npx intlayer init infra
```

### Cài đặt ứng dụng máy tính để bàn

```bash
npx intlayer init infra --mode desktop
```

### Tự lưu trữ với vùng chứa tất cả trong một

```bash
npx intlayer init infra --mode docker
```

### Tự lưu trữ với Docker Compose

```bash
npx intlayer init infra --mode compose
```

## Đầu ra ví dụ

```bash
npx intlayer init infra --mode compose
◇  Installer downloaded
▸ Fetching docker-compose.yml into ./intlayer
▸ Writing ./intlayer/.env

  Let's fill in .env. Press Enter to accept a suggestion;
  every value can be changed later in the file.

? Domain Intlayer will be served on (empty = localhost only):

  How should Intlayer send emails? The first account cannot be verified
  without a working mailer.

    1) Resend            API key from resend.com
    2) SMTP relay        Your own SMTP server
    3) Later             Fill in the file by hand before starting

? Choice [1-3]: 1
? Resend API key:
? Sender address [Intlayer <no-reply@example.com>]:
? OpenAI API key, enables AI translation (empty = skip):
▸ Pulling images

  Everything is installed.

  1. Start the stack:

       cd ./intlayer && docker compose up -d

  Then open http://localhost:3000
  First boot initialises the datastores, so give it a minute. The first
  account you create becomes the super admin.

    Logs      docker compose logs -f
    Stop      docker compose down
    Upgrade   docker compose pull && docker compose up -d
```

Khi có tên miền (ví dụ `example.org`), trình cài đặt đề xuất `https://studio.example.org` cho bảng điều khiển và `https://back.example.org` cho API, rồi ghi vào tệp môi trường. Vì image bảng điều khiển đã phát hành chỉ hoạt động trên `localhost`, sau đó bạn cần build từ repository.

- [Tên miền tùy chỉnh](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md#custom-domain)

## Cài đặt của trình cài đặt

CLI chuyển các biến môi trường này cho trình cài đặt. Đặt chúng trước khi chạy lệnh:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| Biến                      | Mặc định                  | Áp dụng cho | Mô tả                                                                  |
| ------------------------- | ------------------------- | ----------- | ---------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(được hỏi)_              | tất cả      | `desktop`, `docker` hoặc `compose`, khi chạy trực tiếp (CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop     | Nơi lưu trình cài đặt ứng dụng                                         |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker      | Hình ảnh tất cả trong một cần tải                                      |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker      | Nơi ghi tệp cấu hình môi trường                                        |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker      | Tên vùng chứa                                                          |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker      | Ổ đĩa có tên được gắn tại `/data`                                      |
| `INTLAYER_APP_PORT`       | `3000`                    | docker      | Cổng máy chủ cho bảng điều khiển                                       |
| `INTLAYER_API_PORT`       | `3100`                    | docker      | Cổng máy chủ cho API                                                   |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker      | Cổng máy chủ cho bảng điều khiển MinIO                                 |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose     | Nơi ghi `docker-compose.yml` và `.env`                                 |
| `INTLAYER_SELFHOST_REF`   | `main`                    | cả hai      | Nhánh Git dùng để lấy tệp compose và mẫu env                           |

> Các biến cổng chỉ thay đổi phía **máy chủ (host)** của ánh xạ. Các hình ảnh đã xuất bản biên dịch sẵn `http://localhost:3000` và `http://localhost:3100` vào bundle bảng điều khiển, vì vậy hãy giữ mặc định trừ khi bạn tự xây dựng hình ảnh.

- [hướng dẫn tự lưu trữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md#limitations)

## Yêu cầu

- **Ứng dụng máy tính để bàn** cần [Node.js](https://nodejs.org): ứng dụng nhúng máy chủ bảng điều khiển và khởi chạy nó bằng tệp nhị phân `node` của máy.
- **Chế độ Docker** cần [Docker](https://docs.docker.com/get-docker/) (Docker Desktop với backend WSL 2 trên Windows). Chế độ Compose cũng cần tiện ích mở rộng `docker compose`.

## Ghi chú

- Chạy lại lệnh là an toàn và cũng là cách nâng cấp: trình cài đặt không bao giờ ghi đè tệp môi trường hiện có, kéo các hình ảnh mới nhất và giữ nguyên khóa bí mật của bạn.
- Trình cài đặt được tải xuống một thư mục tạm thời và bị xóa khi thoát, bất kể kết quả.
- Lệnh thoát với mã của trình cài đặt. Nếu tải xuống thất bại, CLI in lệnh `curl … | sh` (hoặc `irm … | iex`) để bạn chạy trực tiếp trình cài đặt.
- Các chế độ Docker cần một dịch vụ gửi email để gửi email đăng nhập. Trình cài đặt sẽ hỏi thông tin này. Nếu bạn bỏ qua câu hỏi, hoặc chạy không có terminal (mọi câu hỏi đều bị bỏ qua), hãy cấu hình Resend hoặc SMTP trong tệp môi trường được tạo: xem [Trình gửi thư toàn cầu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md#global-mailer).

## Liên quan

- [Hướng dẫn tự lưu trữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)
- [Khởi tạo Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
