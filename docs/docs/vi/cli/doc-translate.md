---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate: dịch tài liệu Markdown"
description: Tìm hiểu cách tự động dịch các tệp tài liệu sử dụng dịch vụ dịch thuật AI.
keywords:
  - Dịch
  - Tài liệu
  - Tài liệu hướng dẫn
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# Dịch Tài Liệu

Lệnh `doc translate` tự động dịch các tệp tài liệu từ ngôn ngữ cơ sở sang các ngôn ngữ đích sử dụng dịch vụ dịch thuật AI.

## Điểm chính:

- Chia các tệp markdown lớn thành các phần vừa với cửa sổ ngữ cảnh của mô hình AI.
- Thử lại một phần khi định dạng đầu ra không đúng.
- Gửi ngữ cảnh ứng dụng của bạn và các phần xung quanh để tăng độ chính xác.
- Ghi đè các bản dịch hiện có. Dùng `--skip-if-exists` để giữ lại chúng.
- Xử lý tệp, phần và ngôn ngữ song song bằng hàng đợi.

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` và `--locales` là bắt buộc. Các ví dụ bên dưới lược bỏ chúng để mỗi lần chỉ minh họa một tùy chọn.

## Tham số:

**Tùy chọn danh sách tệp:**

- **`--doc-pattern [docPattern...]`**: Các mẫu glob để khớp với các tệp tài liệu cần dịch.

  > Ví dụ: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Các mẫu glob để loại trừ khỏi việc dịch.

  > Ví dụ: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Bỏ qua tệp nếu nó đã được sửa đổi trước thời gian cho trước.
  - Thời gian tuyệt đối, ví dụ "2025-12-05" (chuỗi hoặc Date)
  - Thời gian tương đối tính bằng ms, ví dụ `1 * 60 * 60 * 1000` (1 giờ)
  - Đọc thời gian cập nhật của tệp đã dịch bằng `fs.stat`, nên Git hoặc các công cụ sửa đổi tệp khác có thể ảnh hưởng đến nó.

  > Ví dụ: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Bỏ qua tệp nếu nó đã được sửa đổi trong khoảng thời gian cho trước.
  - Thời gian tuyệt đối, ví dụ "2025-12-05" (chuỗi hoặc Date)
  - Thời gian tương đối tính bằng ms, ví dụ `1 * 60 * 60 * 1000` (1 giờ)
  - Đọc thời gian cập nhật của tệp đã dịch bằng `fs.stat`, nên Git hoặc các công cụ sửa đổi tệp khác có thể ảnh hưởng đến nó.

  > Ví dụ: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Bỏ qua tệp nếu tệp đã tồn tại.

  > Ví dụ: `npx intlayer doc translate --skip-if-exists`

**Tùy chọn xuất đầu vào:**

- **`--locales [locales...]`**: Các ngôn ngữ đích để dịch tài liệu.

  > Ví dụ: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: Ngôn ngữ nguồn để dịch từ.

  > Ví dụ: `npx intlayer doc translate --base-locale en`

**Tùy chọn xử lý tệp:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Số phần được dịch đồng thời, tính trên tất cả tệp và ngôn ngữ. Mặc định: 20.

  > Ví dụ: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**Tùy chọn AI:**

- **`--model [model]`**: Mô hình AI được sử dụng để dịch (ví dụ: `gpt-3.5-turbo`).
- **`--provider [provider]`**: Nhà cung cấp AI được sử dụng để dịch.
- **`--temperature [temperature]`**: Thiết lập nhiệt độ cho mô hình AI.
- **`--api-key [apiKey]`**: Cung cấp khóa API riêng của bạn cho dịch vụ AI.
- **`--application-context [applicationContext]`**: Cung cấp ngữ cảnh bổ sung cho việc dịch AI.
- **`--data-serialization [dataSerialization]`**: Định dạng tuần tự hóa dữ liệu dùng cho các tính năng AI của Intlayer. Tùy chọn: `json` (tiêu chuẩn, đáng tin cậy), `toon` (ít token hơn, kém nhất quán hơn).
- **`--custom-prompt [prompt]`**: Tùy chỉnh prompt dịch cơ bản. Trong hầu hết trường hợp, nên dùng `--custom-instructions`.

  > Ví dụ: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "Ứng dụng của tôi là một cửa hàng mèo"`

**Tùy chọn biến môi trường:**

- **`--env`**: Chỉ định môi trường (ví dụ: `development`, `production`).
- **`--env-file [envFile]`**: Cung cấp tệp môi trường tùy chỉnh để tải biến.
- **`--base-dir`**: Chỉ định thư mục gốc cho dự án.
- **`--no-cache`**: Vô hiệu hóa bộ nhớ đệm.

  > Ví dụ: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Chạy lệnh trong mọi dự án Intlayer của monorepo (hoặc chỉ dự án hiện tại khi chạy từ thư mục dự án). Thông tin xác thực theo từng dự án có thể được đưa vào qua `INTLAYER_PROJECT_CREDENTIALS`, một đối tượng JSON ánh xạ đường dẫn dự án tới `{ "clientId", "clientSecret" }`.

  > Ví dụ: `npx intlayer doc translate --ci`

**Tùy chọn ghi log:**

- **`--verbose`**: Bật ghi log chi tiết để gỡ lỗi. (mặc định là true khi sử dụng CLI)

  > Ví dụ: `npx intlayer doc translate --verbose`

**Tùy chọn hướng dẫn tùy chỉnh:**

- **`--custom-instructions [customInstructions]`**: Hướng dẫn được thêm vào prompt, ví dụ quy tắc định dạng hoặc dịch URL.

  > Ví dụ: `npx intlayer doc translate --custom-instructions "Tránh dịch các URL, và giữ nguyên định dạng markdown"`

  > Ví dụ: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Tùy chọn Git:**

- **`--git-diff`**: Chỉ chạy trên các tệp thay đổi giữa cơ sở (mặc định `origin/main`) và nhánh hiện tại (mặc định `HEAD`).
- **`--git-diff-base`**: Chỉ định tham chiếu cơ sở cho git diff (mặc định `origin/main`).
- **`--git-diff-current`**: Chỉ định tham chiếu hiện tại cho git diff (mặc định: `HEAD`).
- **`--uncommitted`**: Bao gồm các thay đổi chưa được commit.
- **`--unpushed`**: Bao gồm các thay đổi chưa được đẩy lên.
- **`--untracked`**: Bao gồm các tệp chưa được theo dõi.

  > Ví dụ: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Ví dụ: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> Đường dẫn tệp đầu ra được tạo bằng cách thay thế các mẫu sau:
>
> - `/{{baseLocale}}/` thành `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` thành `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` thành `_{{locale}}.`
> - `{{baseLocale}}_` thành `{{locale}}_`
> - `.{{baseLocale}}.` thành `.{{locale}}.`
>
> Nếu không mẫu nào khớp, `.{{locale}}` được thêm vào trước phần mở rộng của tệp: `./my/file.md` trở thành `./my/file.fr.md` cho tiếng Pháp.
