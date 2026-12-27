---
createdAt: 2026-06-30
updatedAt: 2026-12-27
priority: 8
title: "Tự host Intlayer bằng Docker"
description: "Chạy Intlayer trên hạ tầng của bạn: ứng dụng desktop, container Docker all-in-one hoặc stack Docker Compose, không cần tài khoản cloud."
keywords:
  - Self-Hosting
  - Tự lưu trữ
  - Docker
  - Docker Compose
  - Ứng dụng Desktop
  - Intlayer
  - Studio
  - Cài đặt
  - Cơ sở hạ tầng
slugs:
  - doc
  - self-hosting
author: aymericzip
---

# Tự lưu trữ Intlayer (Self-Hosting)

Intlayer có thể chạy trên cơ sở hạ tầng của riêng bạn mà không cần tài khoản Intlayer Cloud. Ba cấu hình được cung cấp, tất cả đều có thể thiết lập bằng cùng một trình cài đặt (`install.sh`, `install.ps1` trên Windows, hoặc `npx intlayer init infra`):

| Setup                 | What it is                                                                                               | Pick it for                                                     |
| --------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **Ứng dụng Desktop**  | Bảng điều khiển gốc cho macOS, Linux và Windows                                                          | Một ứng dụng máy khách cục bộ, không cần lưu trữ                |
| **Docker All-in-One** | Bảng điều khiển, API, MongoDB, Redis và MinIO trong **một container duy nhất**                           | Thử nghiệm và cài đặt trên máy đơn quy mô nhỏ                   |
| **Docker Compose**    | **Một container cho mỗi dịch vụ**, mọi kho lưu trữ dữ liệu đều có thể thay thế bằng dịch vụ được quản lý | Môi trường sản xuất, mở rộng quy mô, cơ sở dữ liệu được quản lý |

## Table of Contents

<TOC/>

## Hình ảnh và Gói đã xuất bản

| Artifact             | Docker Hub                                                                | GHCR mirror                                | Contents                                                                         |
| -------------------- | ------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| All-in-one container | [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all)           | `ghcr.io/aymericzip/intlayer/cms-all`      | app + backend + MongoDB 8 + Redis + MinIO + Chromium                             |
| Dashboard (frontend) | [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend) | `ghcr.io/aymericzip/intlayer/cms-frontend` | TanStack Start dashboard on Bun                                                  |
| API (backend)        | [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend)   | `ghcr.io/aymericzip/intlayer/cms-backend`  | Fastify REST API on Bun + Chromium                                               |
| Desktop app          | [GitHub releases](https://github.com/aymericzip/intlayer/releases/latest) | n/a                                        | `.dmg` (macOS), `.deb` / `.rpm` / `.AppImage` (Linux), `.exe` / `.msi` (Windows) |

Cả ba hình ảnh đều được xây dựng từ cùng một tệp [`docker/selfhost/Dockerfile`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost) và được xuất bản theo từng bản phát hành. Stack Compose cũng kéo các hình ảnh chính thức `mongo:8`, `redis:8-alpine` và `quay.io/minio/minio`.

## Thiết lập

Trình cài đặt sẽ hỏi cấu hình bạn mong muốn, kiểm tra các điều kiện tiên quyết (đề xuất cài đặt Docker), ghi tệp môi trường với các secret đã được tạo sẵn và kéo các hình ảnh.

```bash packageManager="npm"
npx intlayer init infra
```

```bash packageManager="yarn"
yarn dlx intlayer init infra
```

```bash packageManager="pnpm"
pnpm dlx intlayer init infra
```

```bash packageManager="bun"
bunx intlayer init infra
```

Nó không tự khởi động bất cứ điều gì: các chế độ Docker yêu cầu cấu hình trình gửi thư trước, vì vậy nó kết thúc bằng việc in lệnh cần chạy. Việc chạy lại là an toàn: tệp môi trường hiện có sẽ không bao giờ bị ghi đè, điều này cũng làm cho nó trở thành phương thức nâng cấp.

<Tabs group="mode">
<Tab label="Ứng dụng Desktop" value="desktop">

Intlayer Studio dưới dạng ứng dụng gốc được xây dựng bằng Tauri. Đăng nhập vào Intlayer Cloud (`https://studio.intlayer.org`), vì vậy không cần lưu trữ máy chủ. Đây là lựa chọn phù hợp khi bạn muốn dùng ứng dụng cục bộ thay vì tab trình duyệt.

### Cài đặt

Trình cài đặt sẽ tải xuống gói thích hợp cho hệ điều hành và CPU của bạn rồi mở nó (macOS), cài đặt nó (`dpkg` / `rpm` trên Linux), hoặc khởi chạy trình hướng dẫn cài đặt (Windows). Bạn cũng có thể tải xuống thủ công từ [trang Bản phát hành](https://github.com/aymericzip/intlayer/releases/latest).

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode desktop
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "desktop"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode desktop
```

</Tab>
</Tabs>

### Yêu cầu

- **Node.js**: Ứng dụng nhúng máy chủ bảng điều khiển và khởi động bằng tệp thực thi `node` của máy. Cài đặt từ [nodejs.org](https://nodejs.org) nếu ứng dụng không mở.

> Bản dựng desktop đã xuất bản giao tiếp với backend Intlayer Cloud. Để trỏ nó đến backend tự lưu trữ, cần phải xây dựng lại ứng dụng với `VITE_BACKEND_URL` được đặt thành API của bạn, xem [Giới hạn](#gioi-han).

</Tab>
<Tab label="Docker All-in-One" value="docker">

Mọi thứ chạy bên trong một container `intlayer/cms-all` duy nhất, được giám sát bởi [s6-overlay](https://github.com/just-containers/s6-overlay), với mọi kho dữ liệu được lưu trữ liên tục trên một volume duy nhất.

```
                ┌─────────────────────────────┐
 browser ──────▶ │  app  (TanStack Start)  :3000│ ──┐
 (localhost)    └─────────────────────────────┘   │ VITE_BACKEND_URL (baked at build)
                ┌─────────────────────────────┐   │
                │  backend (Fastify/Bun)  :3100│ ◀─┘
                └──────────────┬──────────────┘
          ┌──────────┬─────────┼──────────────┐
          ▼          ▼         ▼               ▼
      mongo:27017  redis:6379  minio:9000   Chromium
      /data/mongo  /data/redis /data/minio  (in-image)
      (1-node RS)              minio:9001
```

| Dịch vụ     | Cổng máy chủ     | Mục đích                                                                        |
| ----------- | ---------------- | ------------------------------------------------------------------------------- |
| **app**     | `3000`           | Bảng điều khiển (Giao diện người dùng Studio)                                   |
| **backend** | `3100`           | REST API (endpoint `/health`), đồng thời phục vụ các tệp đã tải lên tại `/s3/…` |
| **mongo**   | nội bộ           | MongoDB 8, replica-set nút đơn `rs0`                                            |
| **redis**   | nội bộ           | Hàng đợi tác vụ (BullMQ) và bộ nhớ đệm                                          |
| **minio**   | `9001` (console) | Lưu trữ đối tượng tương thích S3 cho ảnh đại diện, ảnh chụp màn hình và asset   |
| **mailpit** | `8025`           | Mail catcher để dùng thử, chỉ bật với `MAIL_CATCHER=true`                       |

Thứ tự khởi động được kiểm soát bởi các phụ thuộc s6 (`mongod` → khởi tạo replica-set, `minio` → tạo bucket, sau đó là `backend`, rồi đến `app`), và các dịch vụ sẽ tự khởi động lại khi kết thúc, do đó lần khởi động đầu tiên sẽ tự phục hồi.

Trình duyệt không bao giờ truy cập trực tiếp MinIO: avatar, ảnh chụp màn hình và asset được tải từ API (`BACKEND_URL/s3/…`).

### Điều kiện tiên quyết

- **Docker** ≥ 24: Trình cài đặt đề xuất cài đặt nó (qua [get.docker.com](https://get.docker.com) trên Linux, Homebrew trên macOS). Trên Windows, trước tiên hãy cài đặt [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (backend WSL 2).
- Các cổng `3000`, `3100`, và `9001` còn trống trên máy chủ.
- Trình gửi thư (mailer): Khóa API [Resend](https://resend.com) hoặc relay SMTP. Khi dùng thử, [mail catcher tích hợp](#trinh-gui-thu-toan-cuc-%28mailer%29) có thể thay thế.

### 1. Cài đặt

Ghi `./intlayer.env` với `BETTER_AUTH_SECRET` và `S3_SECRET_ACCESS_KEY` đã tạo, đặt một vài câu hỏi để điền phần còn lại, sau đó kéo `intlayer/cms-all:latest`.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode docker
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "docker"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode docker
```

</Tab>
</Tabs>

### 2. Trả lời các câu hỏi thiết lập

Trình cài đặt sẽ hỏi (nhấn Enter để chấp nhận giá trị gợi ý; mọi câu trả lời đều có thể thay đổi trong tệp sau này):

- **Tên miền** phục vụ Intlayer. Để trống để giữ nguyên `localhost`. Với tên miền như `example.org`, trình cài đặt gợi ý `https://studio.example.org` cho bảng điều khiển và `https://back.example.org` cho API, rồi ghi `DOMAIN`, `STUDIO_URL` và `BACKEND_URL`. Xem [Tên miền tùy chỉnh](#ten-mien-tuy-chinh) cho các bước tiếp theo.
- **Trình gửi thư**: Resend (khóa API) hoặc SMTP relay (máy chủ, cổng, thông tin xác thực), cùng với địa chỉ người gửi. Bước này có thể bỏ qua và thực hiện thủ công sau.
- **Khóa API OpenAI** tùy chọn cho các tính năng AI.

Khi không có terminal (ví dụ khi script được chạy từ CI), các câu hỏi được bỏ qua và chỉ các secret được tạo. Mở `intlayer.env` và điền Resend **hoặc** SMTP thủ công (xem chi tiết tại [Trình gửi thư toàn cục](#trinh-gui-thu-toan-cuc-%28mailer%29)).

### 3. Khởi chạy

Đây là lệnh khởi chạy do trình cài đặt in ra (với tên miền tùy chỉnh, trước đó sẽ chạy `docker build` để tạo `intlayer/cms-all:custom`, xem [Tên miền tùy chỉnh](#ten-mien-tuy-chinh)):

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
docker run -d --name intlayer \
  --restart unless-stopped \
  -p 3000:3000 -p 3100:3100 -p 9001:9001 \
  -v intlayer-data:/data \
  --env-file ./intlayer.env \
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Windows" value="windows">

```powershell
docker run -d --name intlayer `
  --restart unless-stopped `
  -p 3000:3000 -p 3100:3100 -p 9001:9001 `
  -v intlayer-data:/data `
  --env-file ./intlayer.env `
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

CLI chạy trình cài đặt và in lệnh `docker run …` như hiển thị ở các tab khác. Hãy dán vào terminal của bạn sau khi đã định cấu hình mailer.

</Tab>
</Tabs>

Mở **http://localhost:3000** (hoặc URL bảng điều khiển của bạn) và làm theo hướng dẫn [Thiết lập lần đầu](#thiet-lap-lan-đau). Lần khởi động đầu tiên sẽ khởi tạo replica-set và bucket, vui lòng đợi trong giây lát.

Với `MAIL_CATCHER=true`, hãy thêm `-p 8025:8025` để mở [mail catcher](#trinh-gui-thu-toan-cuc-%28mailer%29).

### Sao lưu và Nâng cấp

Toàn bộ trạng thái được lưu trong volume `intlayer-data` (`/data/mongo`, `/data/redis`, `/data/minio`, `/data/mailpit`).

```sh
# Backup (stop the container first so MongoDB's files are consistent)
docker stop intlayer
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar czf /backup/intlayer-data.tar.gz /data
docker start intlayer

# Restore
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar xzf /backup/intlayer-data.tar.gz -C /
```

Để nâng cấp, hãy chạy lại trình cài đặt (nó sẽ kéo hình ảnh mới nhất và giữ nguyên `intlayer.env`), sau đó chạy `docker rm -f intlayer` và chạy lại lệnh khởi chạy.

Để sử dụng MongoDB được quản lý thay vì bản đi kèm, hãy đặt `MONGODB_URI` trong `intlayer.env`.

</Tab>
<Tab label="Docker Compose" value="compose">

Một container cho mỗi dịch vụ trên mạng Compose riêng tư. Bảng điều khiển và API sử dụng các hình ảnh `intlayer/cms-frontend` và `intlayer/cms-backend` đã xuất bản; các kho dữ liệu sử dụng hình ảnh chính thức của `mongo`, `redis` và `minio`.

```
                ┌───────────────────┐
 browser ──────▶ │  app        :3000 │ ── SSR ──▶ http://localhost:3100
 (localhost)    └───────────────────┘
                ┌───────────────────┐
 browser ──────▶ │  backend    :3100 │
 (localhost)    └─────────┬─────────┘
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
     mongo:27017     redis:6379      minio:9000
     (1-node RS)                     minio:9001
```

| Dịch vụ      | Hình ảnh                | Vai trò                                                               |
| ------------ | ----------------------- | --------------------------------------------------------------------- |
| `app`        | `intlayer/cms-frontend` | Bảng điều khiển trên `:3000`; chờ backend khỏe mạnh                   |
| `backend`    | `intlayer/cms-backend`  | API trên `:3100` với Chromium; chờ Mongo, Redis và bucket MinIO       |
| `mongo`      | `mongo:8`               | Replica-set nút đơn `rs0`, được khởi tạo bởi chính healthcheck của nó |
| `redis`      | `redis:8-alpine`        | Hàng đợi và bộ nhớ đệm, lưu trữ liên tục chỉ nối thêm (append-only)   |
| `minio`      | `quay.io/minio/minio`   | Lưu trữ S3 nội bộ (tệp do backend phục vụ); console trên `:9001`      |
| `minio-init` | `quay.io/minio/mc`      | Chạy một lần: tạo bucket riêng tư                                     |

Dữ liệu được lưu trữ trong các volume `intlayer_mongo-data`, `intlayer_redis-data` và `intlayer_minio-data`.

Tệp compose cố định kết nối giữa các dịch vụ (`MONGODB_URI`, `REDIS_URL`, `S3_ENDPOINT`) và được ưu tiên hơn `.env`. `.env` chứa các secret, URL công khai và tích hợp tùy chọn.

### Điều kiện tiên quyết

- **Docker** ≥ 24 với plugin Compose: Trình cài đặt đề xuất cài đặt nó trên Linux và macOS. Trên Windows, trước tiên hãy cài đặt [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (backend WSL 2) terlebih dahulu.
- Các cổng `3000`, `3100` và `9001` còn trống trên máy chủ.
- Trình gửi thư: Khóa API [Resend](https://resend.com) hoặc relay SMTP.

### 1. Cài đặt

Ghi `docker-compose.yml` và `.env` với các secret đã tạo vào `./intlayer/`, đặt các câu hỏi thiết lập giống như chế độ all-in-one (tên miền, trình gửi thư, khóa OpenAI) và kéo các hình ảnh.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Or by hand:

```sh
mkdir intlayer && cd intlayer
curl -fsSLO https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml
curl -fsSL  https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -o .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY (openssl rand -hex 32)
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "compose"; irm https://intlayer.org/install.ps1 | iex
```

Or by hand:

```powershell
mkdir intlayer; cd intlayer
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml -OutFile docker-compose.yml
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -OutFile .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode compose
```

</Tab>
</Tabs>

### 2. Cấu hình Mailer

Nếu bạn đã bỏ qua câu hỏi về trình gửi thư, hãy điền Resend **hoặc** SMTP vào `intlayer/.env`, tương tự như container all-in-one (xem [Trình gửi thư toàn cục](#trinh-gui-thu-toan-cuc-%28mailer%29)). Mail catcher tích hợp chỉ có trong image all-in-one.

### 3. Khởi chạy

```sh
cd intlayer && docker compose up -d
```

Với tên miền tùy chỉnh, trình cài đặt cũng tải xuống `docker-compose.build.yml` và lệnh khởi chạy trở thành `docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build` (xem [Tên miền tùy chỉnh](#ten-mien-tuy-chinh)).

Mở **http://localhost:3000** (hoặc URL bảng điều khiển của bạn) và làm theo hướng dẫn [Thiết lập lần đầu](#thiet-lap-lan-đau).

### Kho dữ liệu được quản lý

Xóa dịch vụ bạn đang thay thế khỏi tệp compose (cùng với mục `depends_on` của nó trong `backend`), và ghi đè biến tương ứng. Để thay thế MinIO, hãy xóa cả `minio-init`, vì đây là mục mà `backend` phụ thuộc:

```yaml fileName="docker-compose.yml"
services:
  backend:
    environment:
      MONGODB_URI: mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/intlayer
      REDIS_URL: rediss://default:password@redis.example.com:6380
      S3_ENDPOINT: https://s3.eu-west-1.amazonaws.com
```

`S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` / `S3_BUCKET_NAME` hoạt động trực tiếp với bất kỳ nhà cung cấp nào tương thích với S3.

### Mở rộng quy mô

`app` và `backend` là stateless.

Đằng sau bộ cân bằng tải, giả sử loại bỏ các ánh xạ cổng máy chủ cố định và proxy định tuyến theo tên dịch vụ, `docker compose up -d --scale backend=3` sẽ hoạt động. Các tác vụ nền được điều phối qua Redis (BullMQ), vì vậy nhiều bản sao backend chia sẻ hàng đợi một cách an toàn.

### Xây dựng từ nguồn

Một cấu hình ghi đè chuyển đổi hai dịch vụ Intlayer từ `image:` sang `build:`. Từ bản sao của kho lưu trữ:

```sh
cd docker/selfhost
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

Nếu không có bản sao, hãy trỏ ngữ cảnh build trực tiếp đến kho lưu trữ bằng cách đặt `INTLAYER_BUILD_CONTEXT=https://github.com/aymericzip/intlayer.git#main` trong `.env`.

Các đối số build `VITE_*` của bảng điều khiển lấy theo `DOMAIN`, `STUDIO_URL` và `BACKEND_URL` trong cùng tệp, đó là cách áp dụng [tên miền tùy chỉnh](#ten-mien-tuy-chinh).

### Sao lưu và Nâng cấp

```sh
# Backup one volume (repeat for intlayer_redis-data and intlayer_minio-data)
docker compose stop
docker run --rm -v intlayer_mongo-data:/data -v "$(pwd)":/backup busybox tar czf /backup/mongo-data.tar.gz /data
docker compose start

# Upgrade, volumes are kept
docker compose pull && docker compose up -d
```

</Tab>
</Tabs>

### Cài đặt của Trình cài đặt

Nếu không có `--mode` (hoặc `INTLAYER_MODE`), trình cài đặt sẽ nhắc menu: `desktop`, `docker` (all-in-one), hoặc `compose`.

Nó cũng đọc một số biến môi trường; hãy truyền chúng vào shell thay vì `curl` vì lệnh này được truyền qua đường ống (piped):

```sh
curl -fsSL https://intlayer.org/install.sh | INTLAYER_COMPOSE_DIR=./cms sh -s -- --mode compose
```

```powershell
$env:INTLAYER_MODE = "compose"; $env:INTLAYER_COMPOSE_DIR = ".\cms"; irm https://intlayer.org/install.ps1 | iex
```

| Variable                  | Default                   | Applies to | Description                                                |
| ------------------------- | ------------------------- | ---------- | ---------------------------------------------------------- |
| `INTLAYER_MODE`           | _(asked)_                 | all        | `desktop`, `docker` or `compose`, same as `--mode`         |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop    | Where the app installer is saved                           |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker     | All-in-one image to pull                                   |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker     | Where to write the environment file                        |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker     | Container name                                             |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker     | Named volume mounted at `/data`                            |
| `INTLAYER_APP_PORT`       | `3000`                    | docker     | Host port for the dashboard                                |
| `INTLAYER_API_PORT`       | `3100`                    | docker     | Host port for the API                                      |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker     | Host port for the MinIO console                            |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose    | Where `docker-compose.yml` and `.env` are written          |
| `INTLAYER_SELFHOST_REF`   | `main`                    | both       | Git ref the compose file and env template are fetched from |
| `INTLAYER_BUILD_CONTEXT`  | `…/intlayer.git#main`     | both       | Build context used when a custom domain requires a rebuild |
| `INTLAYER_CUSTOM_IMAGE`   | `intlayer/cms-all:custom` | docker     | Tag of the all-in-one image built for a custom domain      |

> Các biến cổng chỉ thay đổi phía **máy chủ** của ánh xạ. Các hình ảnh đã xuất bản có `http://localhost:3000`, `http://localhost:3100` được biên dịch sẵn vào gói bảng điều khiển, vì vậy hãy giữ nguyên các giá trị mặc định trừ khi bạn tự xây dựng hình ảnh, xem [Giới hạn](#gioi-han).

## Thiết lập lần đầu

Khi mở bảng điều khiển trên một phiên bản mới (cơ sở dữ liệu trống), bạn sẽ tự động được chuyển hướng đến trang **`/init`**:

1. Tạo tài khoản đầu tiên. Vì bộ sưu tập người dùng đang trống, tài khoản này sẽ tự động được nâng cấp thành **Super Admin**.
2. Một email xác minh sẽ được gửi qua Resend hoặc relay SMTP của bạn. Xác minh email là **bắt buộc**, đó là lý do tại sao phải cấu hình trình gửi thư trước khi khởi chạy. Màn hình xác minh hiển thị địa chỉ đã nhận email. Nếu chưa có trình gửi thư, việc đăng ký sẽ dừng với lỗi "Email delivery not configured".
3. Nhấp vào liên kết trong email và đăng nhập.

Sau khi đã có quản trị viên, `/init` sẽ chuyển hướng đến trang đăng nhập thông thường.

## Biến môi trường

Cả hai chế độ Docker đều đọc cùng một tệp (tệp `intlayer.env` cho container hoặc `.env` cho Compose) được tạo từ [`docker/selfhost/.env.template`](https://github.com/aymericzip/intlayer/blob/main/docker/selfhost/.env.template).

### Bắt buộc

| Variable               | Example       | Description                                                                                                                                                         |
| ---------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`   | _(generated)_ | 32-byte secret for session signing                                                                                                                                  |
| `S3_SECRET_ACCESS_KEY` | _(generated)_ | Secret for the bundled MinIO                                                                                                                                        |
| `RESEND_API_KEY`       | _(your key)_  | Transactional email via Resend. Required for first-run setup unless an SMTP relay is configured instead (see [Global mailer](#trinh-gui-thu-toan-cuc-%28mailer%29)) |

> Image all-in-one cũng chấp nhận `S3_SECRET_ACCESS_KEY` để trống: nó tự tạo một khóa ở lần khởi động đầu tiên và lưu trong `/data/.s3-secret-access-key`. Docker Compose vẫn bắt buộc biến này.

### Được cố định bởi việc triển khai

Các biến này được đặt bởi hình ảnh (all-in-one) hoặc bởi tệp compose, và chỉ cần ghi đè cho một cấu trúc triển khai không chuẩn.

`DOMAIN`, `STUDIO_URL` và `BACKEND_URL` là ngoại lệ: khi được đặt trong tệp env, chúng được ưu tiên ở cả hai chế độ (xem [Tên miền tùy chỉnh](#ten-mien-tuy-chinh)).

| Variable           | All-in-one                                          | Docker Compose            | Description                                                                   |
| ------------------ | --------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------- |
| `PORT`             | `3100`                                              | `3100`                    | Backend listening port                                                        |
| `STUDIO_URL`       | `http://localhost:3000`                             | `http://localhost:3000`   | Public URL of the dashboard                                                   |
| `BACKEND_URL`      | `http://localhost:3100`                             | `http://localhost:3100`   | Public URL of the backend API                                                 |
| `DOMAIN`           | `localhost`                                         | `localhost`               | Cookie domain                                                                 |
| `SELF_HOSTED`      | `true`                                              | `true`                    | Disables the cloud-only API endpoints (billing, subscriptions, marketplace)   |
| `MONGODB_URI`      | `mongodb://127.0.0.1:27017/intlayer?replicaSet=rs0` | `mongodb://mongo:27017/…` | MongoDB connection string, any `mongodb://` or `mongodb+srv://` cluster works |
| `REDIS_URL`        | `redis://127.0.0.1:6379`                            | `redis://redis:6379`      | Redis                                                                         |
| `S3_ENDPOINT`      | `http://127.0.0.1:9000`                             | `http://minio:9000`       | MinIO (server-to-server)                                                      |
| `S3_BUCKET_NAME`   | `intlayer`                                          | `intlayer`                | Bucket name                                                                   |
| `S3_ACCESS_KEY_ID` | `intlayer`                                          | `intlayer`                | MinIO access key                                                              |

Dịch vụ Compose `app` dùng chung mạng với dịch vụ `backend` (`network_mode: service:backend`): quá trình kết xuất phía máy chủ tiếp cận API tại `localhost:3100`, giống như trình duyệt.

Vì vậy cổng của dashboard do `backend` công bố, và `app` phải được tạo lại mỗi khi `backend` được tạo lại (`docker compose up -d --force-recreate app`).

### Tên miền tùy chỉnh

Backend đọc các URL công khai của nó khi chạy, nhưng bảng điều khiển đã **biên dịch sẵn** chúng: các hình ảnh đã xuất bản `intlayer/cms-frontend` và `intlayer/cms-all` chỉ hoạt động trên `http://localhost:3000`.

Vì vậy, phục vụ Intlayer trên tên miền của riêng bạn cần hai thứ, cả hai đều được trình cài đặt chuẩn bị khi bạn trả lời câu hỏi về tên miền:

1. **Ba biến trong tệp env**, được backend đọc (cookie, liên kết email, callback OAuth, URL tài nguyên) và được `docker-compose.build.yml` dùng làm đối số build:

   ```sh fileName="intlayer.env"
   DOMAIN=example.org                          # cookie domain, parent of the hosts below
   STUDIO_URL=https://studio.example.org
   BACKEND_URL=https://back.example.org
   ```

2. **Một hình ảnh bảng điều khiển được build với các URL đó.** Docker build trực tiếp từ kho lưu trữ, không cần bản sao:

   ```sh
   # Docker Compose: the override reads the build args from .env
   docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build

   # All-in-one
   docker build -f docker/selfhost/Dockerfile \
     --build-arg VITE_DOMAIN=example.org \
     --build-arg VITE_STUDIO_URL=https://studio.example.org \
     --build-arg VITE_IDE_URL=https://studio.example.org \
     --build-arg VITE_BACKEND_URL=https://back.example.org \
     -t intlayer/cms-all:custom \
     https://github.com/aymericzip/intlayer.git#main
   ```

Sau đó đặt một reverse proxy có TLS phía trước container: `studio.example.org` → cổng `3000`, `back.example.org` → `3100`. Hai máy chủ phải có chung hậu tố `DOMAIN`, vì cookie phiên được giới hạn trong phạm vi đó.

[Khóa truy cập giới hạn theo địa chỉ IP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/access_keys.md#gioi-han-đia-chi-ip) đọc địa chỉ client từ header `X-Forwarded-For` do proxy này đặt. Nếu phía trước còn có một proxy công khai hoặc load balancer khác ngoài Cloudflare, địa chỉ được kiểm tra là địa chỉ của nó.

### Tùy chọn (các tính năng sẽ giảm cấp nhẹ nhàng khi không được đặt)

| Variable                                         | Feature                                   |
| ------------------------------------------------ | ----------------------------------------- |
| `OPENAI_API_KEY`                                 | AI-assisted translation and content audit |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`       | GitHub OAuth login                        |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`       | Google OAuth login                        |
| `GITLAB_CLIENT_ID`, `GITLAB_CLIENT_SECRET`       | GitLab OAuth login                        |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | Microsoft OAuth login                     |

### Trình gửi thư toàn cục (Mailer)

Mọi email giao dịch, kể cả đặt lại mật khẩu và magic link, đều đi qua một cấu hình toàn cục:

<Tabs group="mailer">
<Tab label="Resend" value="resend">

```sh fileName="intlayer.env"
RESEND_API_KEY=<your-resend-key>
MAIL_FROM=Intlayer <no-reply@example.com>
```

`MAIL_FROM` phải dùng một tên miền đã được xác minh trong tài khoản Resend của bạn, nếu không Resend sẽ từ chối email.

</Tab>
<Tab label="SMTP" value="smtp">

```sh fileName="intlayer.env"
MAIL_SMTP_HOST=smtp.example.com
MAIL_SMTP_PORT=587
MAIL_SMTP_USER=<user>
MAIL_SMTP_PASSWORD=<password>
MAIL_FROM=Intlayer <no-reply@example.com>
```

Ngay khi đặt `MAIL_SMTP_HOST`, SMTP sẽ được dùng và `RESEND_API_KEY` bị bỏ qua. Đặt `MAIL_SMTP_SECURE=true` cho cổng `465`.

</Tab>
<Tab label="Mail catcher (all-in-one)" value="mail-catcher">

Image all-in-one có sẵn [Mailpit](https://github.com/axllent/mailpit), tắt theo mặc định. Nó dùng để thử Intlayer hoặc hoàn tất thiết lập lần đầu khi chưa có nhà cung cấp email: email được giữ lại, không bao giờ được gửi đi.

```sh fileName="intlayer.env"
MAIL_CATCHER=true
# Optional: protect the web UI with basic auth
MP_UI_AUTH=admin:change-me
```

Thêm `-p 8025:8025` vào lệnh `docker run`, sau đó mở **http://localhost:8025** để đọc mọi email (xác minh, magic link, đặt lại mật khẩu, lời mời) và nhấp vào các liên kết trong đó.

- Khi đang bật, nó ghi đè `RESEND_API_KEY` và `MAIL_SMTP_*`. Thư được lưu trong `/data/mailpit`.
- Bất kỳ ai truy cập được cổng `8025` đều có thể đọc liên kết đặt lại mật khẩu: đừng mở cổng này trên máy chủ công khai, hoặc đặt `MP_UI_AUTH`.
- Các [tùy chọn Mailpit](https://mailpit.axllent.org/docs/configuration/runtime-options/) khác (`MP_*`) được đọc từ cùng file env.

</Tab>
</Tabs>

`MAIL_PROVIDER` chỉ cần thiết khi muốn buộc sử dụng một phương thức truyền tải nếu cả hai đều được cấu hình (ví dụ: `MAIL_PROVIDER=resend` để giữ Resend khi máy chủ SMTP tồn tại).

| Variable             | Example                        | Description                                                                  |
| -------------------- | ------------------------------ | ---------------------------------------------------------------------------- |
| `MAIL_FROM`          | `Intlayer <no-reply@acme.com>` | Sender header for either transport. Accepts a bare address or `Name <email>` |
| `MAIL_SMTP_HOST`     | `smtp.acme.com`                | SMTP host. Setting it selects the SMTP transport                             |
| `MAIL_SMTP_PORT`     | `587`                          | SMTP port (defaults to `587`)                                                |
| `MAIL_SMTP_SECURE`   | `false`                        | Implicit TLS. Set `true` for port `465`                                      |
| `MAIL_SMTP_USER`     | _(your user)_                  | SMTP username (optional; omit for unauthenticated relays)                    |
| `MAIL_SMTP_PASSWORD` | _(your password)_              | SMTP password                                                                |
| `MAIL_PROVIDER`      | `resend`                       | Optional override: `smtp` or `resend`. Leave unset to auto-select            |

> Thứ tự ưu tiên: Trình gửi thư riêng của tổ chức (được cấu hình từ bảng điều khiển **Tổ chức**) sẽ ghi đè trình gửi thư toàn cục, và trình gửi thư toàn cục sẽ ghi đè khóa Resend mặc định.

## Kết nối Dự án Intlayer của bạn

Sau khi stack đang chạy, hãy cấu hình dự án của bạn để trỏ đến backend và bảng điều khiển tự lưu trữ thay vì `intlayer.org`.

<StudioView page="projects#access-keys" highlight="create" />

### Cấu hình dự án

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    /**
     * URL of the self-hosted Studio.
     * Default: https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL, // e.g. http://localhost:3000

    /**
     * URL of the self-hosted backend API.
     * Default: https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL, // e.g. http://localhost:3100
  },
};

export default config;
```

Set the environment variables in your project's `.env`:

```sh
INTLAYER_CMS_URL=http://localhost:3000
INTLAYER_BACKEND_URL=http://localhost:3100
INTLAYER_CLIENT_ID=<your-client-id>
INTLAYER_CLIENT_SECRET=<your-client-secret>
```

Tạo thông tin đăng nhập truy cập trong bảng điều khiển tự lưu trữ của bạn tại **Dự án → Khóa truy cập** (`http://localhost:3000/projects`).

### SDK `@intlayer/api`

Khi sử dụng SDK `@intlayer/api` theo phương thức lập trình, hãy truyền `backendURL` một cách rõ ràng:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cms = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    backendURL: process.env.INTLAYER_BACKEND_URL, // http://localhost:3100
  },
});

const { data: dictionaries } = await dictionaryEndpoint(cms).getDictionaries();
```

## Giới hạn

- **Tên miền tùy chỉnh đồng nghĩa với việc build lại.** Tất cả các URL `VITE_*` hướng đến trình duyệt đều được nhúng sẵn vào bảng điều khiển tại thời điểm xây dựng, và các hình ảnh đã xuất bản (cùng với ứng dụng desktop) có sẵn các giá trị `localhost` / Intlayer Cloud. Mặc định, bảng điều khiển phải được truy cập tại `http://localhost:3000` và API tại `:3100`; ánh xạ lại cổng của máy chủ cũng có tác dụng tương tự. Trình cài đặt chuẩn bị mọi thứ để build lại từ kho lưu trữ khi bạn cung cấp tên miền (xem [Tên miền tùy chỉnh](#ten-mien-tuy-chinh)), nhưng bản thân quá trình build mất vài phút. Việc trỏ ứng dụng desktop đến backend tự lưu trữ không được hỗ trợ.
- **Gửi thư yêu cầu một mailer hoạt động.** Thiết lập lần đầu bắt buộc phải xác minh email, vì vậy phải định cấu hình `RESEND_API_KEY` hoặc một [relay SMTP](#trinh-gui-thu-toan-cuc-%28mailer%29) (`MAIL_SMTP_*`). Sau khi quản trị viên đầu tiên đăng nhập, các tổ chức cũng có thể cấu hình mailer SMTP hoặc Resend riêng của họ từ bảng điều khiển. Khi dùng thử, image all-in-one có thể bắt email bằng [mail catcher tích hợp](#trinh-gui-thu-toan-cuc-%28mailer%29) thay vào đó.
- **Ứng dụng desktop yêu cầu Node.js trên máy để khởi động máy chủ nhúng.**
- **Không có trợ lý tài liệu.** Trợ lý tài liệu AI của intlayer.org (`/api/ai/ask`, `/api/search/doc`) dựa trên khoảng 130 MB embedding tài liệu được tính toán trước mà các hình ảnh tự lưu trữ không đi kèm; hai route này không được đăng ký ở chế độ tự lưu trữ. Các tính năng AI riêng của bảng điều khiển (dịch, kiểm tra, tự động hoàn thành, chat) không bị ảnh hưởng và chỉ cần `OPENAI_API_KEY`.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Nên dùng image Docker all-in-one hay Docker Compose để self-host Intlayer?">

Dùng image all-in-one `intlayer/cms-all` để dùng thử hoặc cài đặt nhỏ trên một server: dashboard, API, MongoDB, Redis và MinIO chạy trong một container với một volume. Dùng Docker Compose cho production. Nó chạy mỗi service một container, cho phép scale backend và thay bất kỳ datastore nào bằng dịch vụ managed.

</Question>

<Question title="Tôi có thể dùng MongoDB Atlas và AWS S3 với instance Intlayer self-host không?">

Có. Mọi cluster `mongodb://` hoặc `mongodb+srv://` đều dùng được qua `MONGODB_URI`, và mọi storage tương thích S3 qua `S3_ENDPOINT` cùng thông tin đăng nhập `S3_*`. Với Docker Compose, xóa service bạn thay thế và mục `depends_on` của nó, rồi ghi đè biến trên `backend`. Redis cũng có thể đặt bên ngoài qua `REDIS_URL`.

</Question>

<Question title="Tại sao dashboard Intlayer self-host bị lỗi trên domain tùy chỉnh?">

Các image dashboard được phát hành đã biên dịch sẵn `http://localhost:3000` và `http://localhost:3100`. Domain tùy chỉnh cần hai thay đổi: đặt `DOMAIN`, `STUDIO_URL` và `BACKEND_URL` trong tệp env, và build lại image dashboard với các build argument `VITE_*` tương ứng. Trình cài đặt chuẩn bị cả hai khi bạn trả lời câu hỏi về domain. Sau đó thêm reverse proxy có TLS.

</Question>

<Question title="Tại sao khi đăng ký tôi gặp lỗi Email delivery not configured?">

Xác minh email là bắt buộc, và instance của bạn chưa có mailer hoạt động. Đặt `RESEND_API_KEY`, hoặc `MAIL_SMTP_HOST` cùng cổng và thông tin đăng nhập, trong tệp env, kèm địa chỉ `MAIL_FROM`. Để dùng thử image all-in-one, đặt `MAIL_CATCHER=true`, publish cổng `8025` và mở link xác minh từ hộp thư Mailpit tích hợp.

</Question>

</FAQ>

## Liên kết hữu ích

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Tham chiếu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)
- [Studio SDK: `@intlayer/api`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md#programmatic-access-with-the-intlayerapi-sdk)
- [Bản phát hành ứng dụng Desktop](https://github.com/aymericzip/intlayer/releases/latest)
- Docker Hub: [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all), [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend), [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend), mirror GHCR: `ghcr.io/aymericzip/intlayer/`
- [`docker/selfhost/`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost): Dockerfile, `docker-compose.yml`, `.env.template`
