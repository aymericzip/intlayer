---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: rà soát tài liệu đã dịch"
description: Tìm hiểu cách đánh giá các tệp tài liệu về chất lượng, tính nhất quán và độ đầy đủ trên các ngôn ngữ khác nhau.
keywords:
  - Đánh Giá
  - Tài Liệu
  - Tài Liệu Hướng Dẫn
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Thêm cờ `--ci`"
  - version: 9.0.0
    date: 2026-06-17
    changes: "Thêm tùy chọn --log"
author: aymericzip
---

# Đánh Giá Tài Liệu

Lệnh `doc review` phân tích các tệp tài liệu về chất lượng, tính nhất quán và độ đầy đủ trên các ngôn ngữ khác nhau.

## Điểm chính:

- Chia các tệp markdown lớn thành các chunk vừa với context window của mô hình AI.
- Bỏ qua các chunk đã được dịch và không thay đổi.
- Xử lý song song các tệp và locale bằng hàng đợi.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` và `--locales` là bắt buộc. Các ví dụ bên dưới lược bỏ chúng để mỗi ví dụ chỉ minh họa một tùy chọn.

Dùng lệnh này để kiểm tra các tệp đã dịch có chính xác không. Trong hầu hết trường hợp:

- Dùng `doc translate` khi tệp bản dịch chưa tồn tại.
- Dùng `doc review` khi tệp đã tồn tại.

> Đánh giá toàn bộ một tệp tốn nhiều token đầu vào hơn dịch nó, nhưng `doc review` bỏ qua các phần không thay đổi.

## Tham số:

**Tùy chọn danh sách tệp:**

- **`--doc-pattern [docPattern...]`**: Các mẫu glob của tệp cần đánh giá.

  > Ví dụ: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Các mẫu glob của tệp cần loại trừ.

  > Ví dụ: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Bỏ qua tệp nếu nó đã được sửa đổi trước thời gian cho trước.
  - Thời điểm tuyệt đối, ví dụ "2025-12-05" (string hoặc Date)
  - Thời gian tương đối tính bằng ms, ví dụ `1 * 60 * 60 * 1000` (1 giờ)
  - Đọc thời điểm cập nhật tệp bằng `fs.stat`, nên Git hoặc công cụ khác sửa tệp có thể ảnh hưởng đến kết quả.

  > Ví dụ: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Bỏ qua tệp nếu nó đã được sửa đổi trong khoảng thời gian cho trước.
  - Thời điểm tuyệt đối, ví dụ "2025-12-05" (string hoặc Date)
  - Thời gian tương đối tính bằng ms, ví dụ `1 * 60 * 60 * 1000` (1 giờ)
  - Đọc thời điểm cập nhật tệp bằng `fs.stat`, nên Git hoặc công cụ khác sửa tệp có thể ảnh hưởng đến kết quả.

  > Ví dụ: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Bỏ qua tệp nếu tệp đã tồn tại.

  > Ví dụ: `npx intlayer doc review --skip-if-exists`

**Tùy chọn chế độ đánh giá:**

- **`--mode [mode]`**: Cách chạy đánh giá. Mặc định là `apply`.

  - `apply`: dịch các khối khác biệt bằng AI và ghi tệp.
  - `report`: không gọi AI. Ghi log các khối cần lưu ý (số dòng và nội dung, locale gốc và đích), để một agent khác viết bản dịch.
  - `synthesis`: không gọi AI và không xuất theo từng khối. Chỉ ghi log bản tổng kết cuối.

  > Ví dụ: `npx intlayer doc review --mode report`

  > Ví dụ: `npx intlayer doc review --mode synthesis`

Chế độ nào cũng kết thúc bằng một bản tổng hợp: các tài liệu khớp với tài liệu gốc và các tài liệu còn khối cần sửa.

**Tùy chọn xuất đầu vào:**

- **`--locales [locales...]`**: Các locale đích cần đánh giá.

  > Ví dụ: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: Ngôn ngữ nguồn (tài liệu cơ sở) để so sánh.

  > Ví dụ: `npx intlayer doc review --base-locale en`

**Tùy chọn xử lý tệp:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Số lượt đánh giá (một tệp trong một locale) chạy đồng thời. Mặc định: 3, tối đa: 10.

  > Ví dụ: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**Tùy chọn AI:**

- **`--model [model]`**: Mô hình AI (ví dụ `gpt-3.5-turbo`).
- **`--provider [provider]`**: Nhà cung cấp AI.
- **`--temperature [temperature]`**: Temperature của mô hình AI.
- **`--api-key [apiKey]`**: API key của riêng bạn cho dịch vụ AI.
- **`--application-context [applicationContext]`**: Ngữ cảnh bổ sung cho AI.
- **`--data-serialization [dataSerialization]`**: Định dạng dữ liệu của các tính năng AI: `json` (chuẩn, đáng tin cậy), `toon` (ít token hơn, kém nhất quán hơn).
- **`--custom-prompt [prompt]`**: Tùy chỉnh prompt đánh giá gốc. Trong hầu hết trường hợp, nên dùng `--custom-instructions`.

  > Ví dụ: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "Ứng dụng của tôi là một cửa hàng mèo"`

**Tùy chọn biến môi trường:**

- **`--env`**: Chỉ định môi trường (ví dụ: `development`, `production`).
- **`--env-file [envFile]`**: Cung cấp tệp môi trường tùy chỉnh để tải biến.
- **`--base-dir`**: Chỉ định thư mục gốc cho dự án.
- **`--no-cache`**: Vô hiệu hóa bộ nhớ đệm.

  > Ví dụ: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Chạy lệnh trong mọi dự án Intlayer của monorepo (hoặc chỉ dự án hiện tại khi chạy từ thư mục dự án). Thông tin xác thực theo từng dự án có thể được đưa vào qua `INTLAYER_PROJECT_CREDENTIALS`, một đối tượng JSON ánh xạ đường dẫn dự án tới `{ "clientId", "clientSecret" }`.

  > Ví dụ: `npx intlayer doc review --ci`

**Tùy chọn ghi log:**

- **`--verbose`**: Bật ghi log chi tiết để gỡ lỗi. (mặc định là true khi sử dụng CLI)

  > Ví dụ: `npx intlayer doc review --verbose`

**Tùy chọn hướng dẫn tùy chỉnh:**

- **`--custom-instructions [customInstructions]`**: Chỉ dẫn được thêm vào prompt, ví dụ quy tắc định dạng hoặc dịch URL.

  > Ví dụ: `npx intlayer doc review --custom-instructions "Tránh dịch các URL, và giữ nguyên định dạng markdown"`

  > Ví dụ: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Tùy chọn Git:**

- **`--git-diff`**: Chỉ chạy trên các tệp thay đổi giữa base (mặc định `origin/main`) và nhánh hiện tại (mặc định `HEAD`).
- **`--git-diff-base`**: Chỉ định tham chiếu cơ sở cho git diff (mặc định `origin/main`).
- **`--git-diff-current`**: Chỉ định tham chiếu hiện tại cho git diff (mặc định: `HEAD`).
- **`--uncommitted`**: Bao gồm các thay đổi chưa được commit.
- **`--unpushed`**: Bao gồm các thay đổi chưa được đẩy lên.
- **`--untracked`**: Bao gồm các tệp chưa được theo dõi.

  > Ví dụ: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Ví dụ: `npx intlayer doc review --uncommitted --unpushed --untracked`

> Đường dẫn tệp đầu ra được tạo bằng cách thay thế các mẫu sau:
>
> - `/{{baseLocale}}/` thành `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` thành `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` thành `_{{locale}}.`
> - `{{baseLocale}}_` thành `{{locale}}_`
> - `.{{baseLocale}}.` thành `.{{locale}}.`
>
> Nếu không mẫu nào khớp, `.{{locale}}` được thêm vào trước phần mở rộng tệp: `./my/file.md` thành `./my/file.fr.md` cho tiếng Pháp.
