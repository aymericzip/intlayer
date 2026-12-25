---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Nâng cấp các gói Intlayer
description: Tìm hiểu cách sử dụng lệnh upgrade của Intlayer CLI để nâng cấp từng gói Intlayer trong dự án hoặc monorepo của bạn, và migrate cấu hình cùng các file nội dung.
keywords:
  - CLI
  - Upgrade
  - Nâng cấp
  - Gói
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Gỡ bỏ các package Intlayer đã ngừng hỗ trợ. Chuyển các file khai báo nội dung sang cú pháp `$`. Migrate các file cấu hình sang v10. Gỡ các plugin sync đã chuyển thành content rules. Làm mới các skill Intlayer đã cài"
  - version: 9.8.1
    date: 2026-11-13
    changes: "Cài và đăng ký plugin lint / Prettier, cập nhật các mục máy chủ MCP"
  - version: 9.5.8
    date: 2026-09-23
    changes: "Thêm lệnh upgrade"
author: aymericzip
---

# Nâng cấp các gói Intlayer

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

Lệnh `upgrade` liệt kê các package Intlayer được khai báo trong mọi `package.json` của dự án, bao gồm các workspace của monorepo, và nâng cấp chúng lên phiên bản mới nhất đã phát hành: các tích hợp framework, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` và mọi package `@intlayer/*` khác. Sau đó lệnh migrate các file cấu hình và file khai báo nội dung của bạn, và cập nhật các công cụ xung quanh.

> **Nâng cấp từ v9 lên v10?** Chạy `npx intlayer@latest upgrade`. Không có `@latest`, CLI v9 đã cài sẽ chạy, và nó không migrate cả cấu hình lẫn các file nội dung. Xem [ghi chú migration v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/releases/v10.md#migrate-bang-mot-lenh).

## Đối số:

- `--project-root [projectRoot]` - Tùy chọn. Thư mục gốc của dự án. Theo mặc định, lệnh bắt đầu từ `package.json` gần nhất phía trên thư mục làm việc hiện tại.
- `--dry-run` - Tùy chọn. Liệt kê các package cùng phiên bản đích, các key cấu hình và các file nội dung cần migrate, cùng các skill Intlayer đã cũ, mà không sửa file nào.
- `--tag <tag>` - Tùy chọn. npm dist-tag cần nâng cấp lên (ví dụ `canary`). Mặc định là `latest`.
- `--no-eslint` - Tùy chọn. Không cài hoặc đăng ký các quy tắc lint của Intlayer.
- `--no-prettier` - Tùy chọn. Không cài hoặc đăng ký plugin Prettier của Intlayer.

## Chức năng hoạt động:

1. **Liệt kê các gói Intlayer** - Quét từng `package.json` của dự án (bỏ qua `node_modules` và kết quả bản dựng) để tìm các phụ thuộc và devDependencies `intlayer`, `@intlayer/*`, `*-intlayer` và `intlayer-*`.
2. **Lấy phiên bản mục tiêu** - Đọc phiên bản của dist-tag đã chọn (mặc định là `latest`) của từng gói từ npm registry.
3. **Viết lại dải phiên bản** - Cập nhật trực tiếp từng dải phiên bản đã lỗi thời trong tệp, giữ nguyên toán tử (`^`, `~` hoặc không có) và thụt lề của tệp. Một dist-tag (`latest`, `canary`) được thay bằng dải `^`: với tag, npm giữ lại bất kỳ phiên bản nào đã cài hoặc đã cache, nên các gói cũ có thể vẫn còn trên CI của bạn. Các package không còn thuộc Intlayer, chẳng hạn `@intlayer/dictionaries-entry`, `@intlayer/chokidar` hoặc `intlayer-cli`, sẽ bị xóa khỏi `package.json`: `intlayer` đã bao gồm những gì chúng cung cấp.
4. **Cài đặt một lần** - Chạy một lượt cài đặt duy nhất từ thư mục gốc của workspace (thư mục gần nhất có tệp khóa), sử dụng trình quản lý gói sở hữu tệp khóa đó:

| Tệp khóa (Lock file)           | Lệnh           |
| ------------------------------ | -------------- |
| `bun.lock` / `bun.lockb`       | `bun install`  |
| `pnpm-lock.yaml`               | `pnpm install` |
| `yarn.lock`                    | `yarn install` |
| `package-lock.json` hoặc không | `npm install`  |

Nếu không có tệp khóa, trường `packageManager` của `package.json` (ví dụ `"bun@1.2.0"`) sẽ được sử dụng trước khi chuyển sang npm.

Các dải phiên bản không trỏ đến registry, chẳng hạn như `workspace:*`, `file:`, `link:`, `catalog:` hoặc URL git, sẽ không bao giờ bị sửa đổi.

5. **File cấu hình** - Migrate file `intlayer.config.*` hoặc `.intlayerrc` của dự án và của mỗi workspace sang các key hiện tại, giống như [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/configuration.md#migrate-cau-hinh). Khi mọi plugin `syncJSON`, `loadJSON`, `syncPO` hoặc `loadPO` được chuyển thành content rules, `@intlayer/sync-json-plugin` hoặc `@intlayer/sync-po-plugin` bị gỡ khỏi `package.json` và quá trình cài đặt chạy lại. Package được giữ lại nếu một file khác của dự án vẫn nhắc đến nó.
6. **Khai báo nội dung** - Chuyển các nút nội dung của mọi file `.json`, `.jsonc`, `.json5`, `.yaml` và `.yml` trong dự án (cả khai báo `.content.*` lẫn nguồn của content rule), từ dạng `nodeType` của v9 sang [cú pháp `$`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/releases/v10.md#content-node-dung-cu-phap-dollar): `{ "nodeType": "translation", "translation": { … } }` trở thành `{ "$t": { … } }`. Comment và thứ tự các key được giữ nguyên. File không thể giữ được sẽ được in lại từ dữ liệu của nó, kèm cảnh báo. Các object viết tay với `nodeType` trong file `.content.ts` hoặc `.content.js` được liệt kê kèm file và dòng, không bị viết lại: hãy thay chúng bằng hàm tương ứng (`t()`, `enu()`…). Các file đã ở cú pháp `$` được giữ nguyên.
7. **Plugin lint và Prettier** - Khi dự án dùng ESLint / oxlint để lint hoặc Prettier để format, cài `eslint-plugin-intlayer` / `prettier-plugin-intlayer` nếu chưa có và đăng ký chúng: `...intlayer.configs.recommended` trong flat config của ESLint, các rule trong `.oxlintrc.json`, và plugin trong cấu hình Prettier (JSON, YAML, JavaScript hoặc TypeScript). Với cấu hình có dạng không thể chỉnh sửa an toàn, lệnh hiển thị một snippet để dán.
8. **MCP server** - Trỏ các mục Intlayer MCP dạng stdio của dự án (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) đến `@intlayer/mcp@<tag>`, để `npx` khởi động server đã nâng cấp thay vì bản sao trong cache.
9. **Skill** - Tìm các skill Intlayer (`intlayer-usage`, `intlayer-react`…) được cài bằng [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) trong thư mục của từng công cụ AI (`.claude/skills`, `.cursor/skills`, `.agents/skills`…), bao gồm cả các workspace. Các file khác với phiên bản hiện tại, kể cả tài liệu tham chiếu, sẽ được ghi lại, nên những thay đổi bạn đã thực hiện trong đó sẽ bị thay thế. Không có skill mới nào được thêm, và các skill khác của bạn được giữ nguyên.

## Ví dụ:

### Liệt kê các nâng cấp có sẵn mà không áp dụng chúng:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### Nâng cấp lên bản phát hành canary:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## Ví dụ đầu ra:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## Ghi chú:

- Chạy lệnh từ thư mục gốc của kho lưu trữ để nâng cấp mọi workspace. Chạy lệnh từ một workspace cụ thể để chỉ nâng cấp riêng workspace đó.
- Nếu code của bạn import trực tiếp một package đã ngừng hỗ trợ, hãy cập nhật import đó: package bị xóa mà không kiểm tra các file mã nguồn của bạn.
- Các gói không thể lấy được phiên bản (gói riêng tư hoặc chưa xuất bản) sẽ được liệt kê và giữ nguyên. Nếu không lấy được phiên bản nào (ngoại tuyến, proxy, dist-tag không tồn tại), lệnh sẽ dừng trước khi ghi bất kỳ file nào.
- Các skill đến từ phiên bản CLI mà bạn chạy. Dùng `npx intlayer@latest upgrade` để có các skill mới nhất.
- Nếu quá trình cài đặt thất bại, các dải phiên bản đã nâng cấp vẫn được giữ lại trong `package.json`. Hãy chạy lệnh cài đặt của trình quản lý gói theo cách thủ công.
