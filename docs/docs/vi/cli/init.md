---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: thiết lập Intlayer trong dự án"
description: "Chạy intlayer init để thêm Intlayer vào một dự án có sẵn: lệnh phát hiện framework hoặc thư viện i18n hiện tại của bạn, cài đặt các gói, ghi cấu hình và kết nối bundler."
keywords:
  - Khởi tạo
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci tạo pipeline cho GitLab CI, Bitbucket Pipelines và Codeberg"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Ghi content rules thay vì `compiler.output` và các plugin sync"
  - version: 9.12.1
    date: 2026-12-18
    changes: "Thêm init editor. Thêm init database. Thêm init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Bổ sung tài liệu về thiết lập framework, phát hiện thư viện i18n, các câu hỏi tương tác và init repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init cũng đăng ký plugin lint / Prettier; thêm init ai; bỏ qua tệp .content trong route TanStack"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init chỉ cài đặt các gói và thiết lập framework; thêm một lệnh con cho mỗi bước; --interactive thất bại khi không có terminal"
  - version: 9.5.6
    date: 2026-09-21
    changes: "Thêm lệnh con init infra"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Thêm tùy chọn --no-gitignore"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Thêm nội dung lệnh init"
author: aymericzip
---

# Khởi tạo Intlayer

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init` thêm Intlayer vào một dự án có sẵn. Lệnh phát hiện framework, trình quản lý gói và thư viện i18n bạn đang dùng, sau đó cài đặt các gói và viết phần thiết lập cho bạn. Khi xong, hãy làm theo hướng dẫn cho framework của bạn để khai báo nội dung.

Mọi thứ còn lại (dịch bằng AI, CI workflows, skills cho agent, máy chủ MCP, công cụ cho editor, Studio, trình chỉnh sửa trực quan, analytics, cơ sở dữ liệu, hạ tầng) đều là tùy chọn: chọn trong [checklist của `--interactive`](#che-đo-tuong-tac), hoặc chạy [lệnh con riêng](#thiet-lap-tung-buoc) của nó.

## Mục lục

<TOC/>

## Lệnh này làm gì

Khi chạy từ thư mục gốc của dự án, `intlayer init`:

1. **Cài đặt các gói** cho stack của bạn (ví dụ `intlayer`, `react-intlayer`, `vite-intlayer`) và cập nhật các gói Intlayer đã cũ.
2. **Tạo tệp cấu hình**: `intlayer.config.ts`, hoặc `intlayer.config.mjs` trong dự án JavaScript. Tệp cấu hình có sẵn không bao giờ bị ghi đè.
3. **Cấu hình TypeScript**: thêm các kiểu của Intlayer (`.intlayer/**/*.ts`) vào mọi `tsconfig.json`.
4. **Cập nhật `.gitignore`**: thêm thư mục được sinh ra `.intlayer` vào tệp có sẵn (bỏ qua bằng `--no-gitignore`).
5. **Kết nối framework của bạn**, xem [bảng bên dưới](#thiet-lap-framework).
6. **Đăng ký các plugin lint và định dạng**: nếu dự án dùng ESLint (9+) hoặc oxlint, hoặc định dạng bằng Prettier, lệnh cài `eslint-plugin-intlayer` / `prettier-plugin-intlayer` và thêm chúng vào cấu hình. Với cấu hình không thể sửa an toàn, lệnh in ra snippet để bạn dán vào.

Cấu hình được tạo chỉ khai báo tiếng Anh, hoặc các locale của những tệp message JSON mà lệnh tìm thấy. Thêm các locale của bạn vào `internationalization.locales` ([tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)).

### Thiết lập framework

| Framework                                                                          | Những gì `init` thay đổi                                                                                                                                                     |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                                 | Bọc `next.config.ts` bằng `withIntlayer()`, tạo `proxy.ts` (`middleware.ts` trước Next.js 16), chuyển các trang vào `app/[locale]` và bọc layout gốc bằng `IntlayerProvider` |
| Next.js Pages Router                                                               | Bọc `next.config.ts` bằng `withIntlayer()`                                                                                                                                   |
| TanStack Start (React)                                                             | Thêm `intlayer()` vào `vite.config.ts`, bỏ qua các tệp `.content` trong `routes/`, chuyển các route vào `{-$locale}` và bọc document gốc bằng `IntlayerProvider`             |
| Ứng dụng Vite (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Thêm plugin `intlayer()` vào `vite.config.ts`, và với TanStack Router thì bỏ qua các tệp `.content` trong `routes/`                                                          |
| Nuxt                                                                               | Thêm module `nuxt-intlayer` vào `nuxt.config.ts`                                                                                                                             |
| Astro                                                                              | Thêm tích hợp `intlayer()` vào `astro.config.mjs`                                                                                                                            |
| React Native / Expo                                                                | Thêm plugin Metro của Intlayer vào `metro.config.js`, hoặc tạo tệp này                                                                                                       |
| Express, Fastify, Hono, Elysia, NestJS (trên Express)                              | Đăng ký middleware của Intlayer trong tệp entry của server                                                                                                                   |

- Trang và route chỉ được chuyển vào một segment locale khi locale là một phần của URL ([routing](#tuy-chon) `prefix-no-default` hoặc `prefix-all`).
- Code không thể biến đổi an toàn sẽ được giữ nguyên: lệnh in ra những gì cần thêm thủ công.
- `--no-framework-setup` bỏ qua phần thiết lập dự án: tệp cấu hình, `tsconfig.json`, `.gitignore` và các tệp framework.

### Chuyển từ một thư viện i18n khác

Nếu dự án đã dùng một thư viện i18n (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), `init` sẽ kết nối Intlayer phía sau thư viện đó:

- cài compat adapter `@intlayer/*` tương ứng
- chuyển thư viện gốc sang `devDependencies`, vì adapter thay thế nó trong bundle
- tạo `intlayer.config.ts` với các locale tìm thấy và một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trỏ đến các file thông điệp của bạn, ví dụ `{ format: 'next-intl' }`
- thêm plugin của adapter vào `vite.config.ts`, `astro.config.mjs`, `next.config.ts` hoặc `nuxt.config.ts`
- giữ nguyên các route, provider và layout của bạn

Các lời gọi dịch của bạn vẫn hoạt động như cũ. Xem [hướng dẫn chuyển đổi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration.md) cho từng thư viện.

## Chế độ tương tác

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) cho phép bạn chọn những gì cần thiết lập:

1. **Checklist các bước thiết lập**, tất cả được chọn sẵn trừ GitHub App, extension Chrome, trình chỉnh sửa trực quan, analytics, cơ sở dữ liệu và hạ tầng (lint và Prettier chỉ khi dự án đã dùng chúng):
   - **Codebase**: các gói, thiết lập dự án, dịch bằng AI, các CI pipeline, GitHub App
   - **DevTools**: extension VS Code, quy tắc lint, plugin Prettier, extension Chrome
   - **Trợ lý lập trình**: AI skills, máy chủ MCP, LSP cho editor
   - **Studio**: đăng nhập Studio, trình chỉnh sửa trực quan cục bộ, analytics, cơ sở dữ liệu, repository git, hạ tầng (ứng dụng desktop hoặc self-hosting)
2. **Routing theo locale** cho ứng dụng web, như với `--routing`.
3. **Cách bạn khai báo nội dung**, như với `--content`: bố cục, định dạng của nó và, với catalog JSON, cú pháp message.

Các câu hỏi về routing và nội dung được bỏ qua khi phát hiện một thư viện i18n có sẵn, vì thư viện đó giữ routing và catalog của riêng nó.

`--interactive` cần một terminal. Không có terminal (AI agent, CI job), lệnh sẽ thất bại và liệt kê các [lệnh con](#thiet-lap-tung-buoc) cần chạy thay thế.

## Tùy chọn

- `--project-root [projectRoot]`: thư mục gốc của dự án. Mặc định là thư mục gần nhất chứa `package.json`, bắt đầu từ thư mục làm việc.
- `-i, --interactive`: chọn các bước thiết lập từ checklist, xem [Chế độ tương tác](#che-đo-tuong-tac).
- `--routing <routing>`: cách locale xuất hiện trong URL của bạn:
  - `prefix-no-default` (mặc định): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, locale lấy từ cookie hoặc header
  - `search-params`: `/about?locale=fr`
  - `none`: không có proxy, không có segment locale, bạn tự quản lý locale
- `--content <layout>`: cách bạn khai báo nội dung:
  - `multilingual`: `{fileName}.content.{ts,json}` cạnh component, tất cả locale trong một file (mặc định cho `ts`, một content rule cho `json`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` cạnh component (thêm một content rule)
  - `centralized`: một file `/locales/{locale}.{json,po}` cho mỗi locale (thêm một content rule)
  - `namespaces`: các file `/locales/{locale}/{namespace}.{json,po}` (thêm một content rule)
- `--content-format <format>`: dùng với `--content`. `ts` hoặc `json` cho `multilingual` / `per-locale`, `json` hoặc `po` cho `centralized` / `namespaces`. Mặc định là giá trị đầu.
- `--message-format <format>`: với `--content centralized` hoặc `namespaces` trong JSON. Cú pháp thông điệp của các file, được ghi vào `format` của rule: `icu` (mặc định), `i18next`, `vue-i18n` hoặc `intlayer`.
- `--no-gitignore`: không thêm `.intlayer` vào `.gitignore`.
- `--no-framework-setup`: bỏ qua phần thiết lập dự án.
- `--no-eslint`: không bật các quy tắc lint của Intlayer.
- `--no-prettier`: không thêm plugin Prettier của Intlayer.
- `--no-github-actions`: với `--interactive`, không bao giờ tạo các CI pipeline, kể cả khi đã được chọn.

## Thiết lập từng bước

Mỗi bước trong checklist của `--interactive` có lệnh con riêng. Chúng không hỏi gì khi giá trị được truyền qua flags, nên bạn có thể chạy chúng từ AI agent hoặc CI job (`studio` và `repository` vẫn chờ trình duyệt của bạn).

| Lệnh                                                                           | Thiết lập gì                                                                                                                                                                                    |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | Cài các gói Intlayer còn thiếu và cập nhật các gói đã cũ                                                                                                                                        |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | Tệp cấu hình, TypeScript, `.gitignore` và [thiết lập framework](#thiet-lap-framework)                                                                                                           |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Cài SDK của nhà cung cấp AI, liệt kê các model và lưu API key vào `.env`                                                                                                                        |
| `intlayer init ci [--provider <provider>]`                                     | Các pipeline `fill` và `test` cho `github`, `gitlab`, `bitbucket` hoặc `codeberg`. Mặc định là host của remote `origin`                                                                         |
| `intlayer init github-app`                                                     | Mở trang cài đặt [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/github_app.md), ứng dụng thêm chính các pipeline đó trong một pull request. Chỉ dành cho kho GitHub |
| `intlayer init vscode-extension`                                               | Đề xuất extension Intlayer trong `.vscode/extensions.json`                                                                                                                                      |
| `intlayer init lsp`                                                            | Language server của Intlayer trong `.vscode/settings.json`                                                                                                                                      |
| `intlayer init eslint`                                                         | Các quy tắc lint của Intlayer (ESLint / oxlint), nếu dự án đã dùng linter                                                                                                                       |
| `intlayer init prettier`                                                       | Plugin Prettier của Intlayer, nếu dự án đã định dạng bằng Prettier                                                                                                                              |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | Tài liệu Intlayer dưới dạng skills cho AI agent                                                                                                                                                 |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Máy chủ MCP của Intlayer                                                                                                                                                                        |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Mở trang cửa hàng của extension trình duyệt Intlayer                                                                                                                                            |
| `intlayer init studio`                                                         | Đăng nhập Intlayer Studio qua trình duyệt và lưu thông tin xác thực vào `.env`                                                                                                                  |
| `intlayer init editor`                                                         | Cài đặt `intlayer-editor` làm phụ thuộc phát triển và bật editor trong cấu hình                                                                                                                 |
| `intlayer init analytics`                                                      | Cài đặt `@intlayer/analytics` để theo dõi nội dung được hiển thị và chạy A/B test trên đó                                                                                                       |
| `intlayer init database`                                                       | Cài đặt `@intlayer/db` và `zod` để lưu dữ liệu ứng dụng trong các bảng đa ngôn ngữ                                                                                                              |
| `intlayer init repository`                                                     | Kết nối repository git của bạn với dự án Studio và thiết lập build, qua trình duyệt                                                                                                             |
| `intlayer init infra --mode <desktop/docker/compose>`                          | Ứng dụng desktop hoặc một stack self-hosted                                                                                                                                                     |

### Từ AI agent hoặc CI job

Shell của AI agent không có terminal nên không thể trả lời các câu hỏi. Hãy dùng lệnh mặc định, rồi đến các lệnh con bạn cần:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Khi không có terminal:

- `init skills` cài các skills phù hợp với stack của bạn, trừ khi đặt `--skills` (ví dụ `--skills Usage Content React`).
- `init skills` và `init mcp` dùng nền tảng AI được phát hiện (Claude Code, Cursor, VS Code, Windsurf, …), trừ khi đặt `--platform`, và thất bại kèm danh sách nền tảng nếu không phát hiện được nền tảng nào.
- `init mcp` dùng transport `stdio`, trừ khi đặt `--transport`.
- `init infra` yêu cầu `--mode`, và `init extension` chỉ in ra liên kết cửa hàng, trừ khi đặt `--browser`.

Máy chủ MCP luôn được cấu hình trong dự án (với Claude Code là trong `.mcp.json`).

## Ví dụ

```bash
# Thêm locale làm tiền tố cho mọi URL
npx intlayer init --routing prefix-all

# Một tệp .content.ts cho mỗi component, chứa tất cả locale
npx intlayer init --content multilingual --content-format ts

# Catalog JSON tập trung viết bằng cú pháp i18next
npx intlayer init --content centralized --message-format i18next

# Một gói trong monorepo
npx intlayer init --project-root ./apps/web

# Giữ nguyên .gitignore
npx intlayer init --no-gitignore
```

### Thiết lập hạ tầng (ứng dụng desktop hoặc self-hosting)

```bash
npx intlayer init infra
```

Hỏi bạn muốn chạy Intlayer như thế nào, rồi tải về và chạy trình cài đặt được host sẵn (`https://intlayer.org/install.sh`, hoặc `install.ps1` trên Windows):

- **Ứng dụng desktop**: cài dashboard native trên máy của bạn, kết nối với Intlayer Cloud.
- **Docker all-in-one**: dashboard + API + MongoDB + Redis + MinIO trong một container.
- **Docker Compose**: mỗi dịch vụ một container, cho self-hosting có khả năng mở rộng.

Bỏ qua menu bằng `--mode`:

```bash
npx intlayer init infra --mode compose
```

Xem [tài liệu tham khảo `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/infra.md) cho các thiết lập của trình cài đặt, và [hướng dẫn self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md) để biết mỗi chế độ thiết lập những gì.

## Ví dụ đầu ra

Trong một dự án Vite + React:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để thêm i18n vào dự án Next.js, Vite hoặc Nuxt có sẵn?">

Chạy `npx intlayer init` từ thư mục gốc của dự án. Lệnh phát hiện framework và package manager, cài các package, tạo `intlayer.config.ts`, cập nhật `tsconfig.json` và `.gitignore`, và nối bundler hoặc module. Sau đó thêm ngôn ngữ vào `internationalization.locales` và khai báo nội dung. Những đoạn code không thể sửa an toàn sẽ được giữ nguyên, kèm hướng dẫn in ra cho bạn.

</Question>

<Question title="Chạy intlayer init hai lần có an toàn không?">

Có. Lệnh có tính idempotent: lần chạy thứ hai bỏ qua những gì đã thiết lập và không bao giờ ghi đè tệp cấu hình hiện có. Nó có nâng cấp các package Intlayer đã cũ. Nếu bạn muốn cài package mà không thay đổi tệp cấu hình, `tsconfig.json`, `.gitignore` hay tệp framework, hãy truyền `--no-framework-setup`.

</Question>

<Question title="Tại sao intlayer init --interactive thất bại trong CI hoặc trong AI agent?">

Checklist của `--interactive` cần một terminal để đọc câu trả lời, mà job CI và shell của agent không có. Hãy chạy `npx intlayer init` không kèm flag, rồi thêm các bước bạn muốn bằng lệnh con, như `intlayer init ci` hoặc `intlayer init mcp --platform Claude`. Giá trị đã truyền qua flag sẽ không bao giờ bị hỏi lại.

</Question>

</FAQ>

## Lưu ý

- Lệnh này idempotent: bạn có thể chạy lại an toàn, nó bỏ qua những gì đã được thiết lập.
- Tệp cấu hình có sẵn không bao giờ bị ghi đè.
- Các tệp `tsconfig.json` không có mảng `include` (cấu hình kiểu solution với references) sẽ bị bỏ qua.
- Lệnh dừng với lỗi nếu không tìm thấy `package.json` ở thư mục gốc của dự án.
