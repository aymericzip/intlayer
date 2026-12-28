---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: dịch từ điển bằng AI"
description: "Bổ sung bản dịch còn thiếu, kiểm tra bản dịch hiện có và dịch từ điển Intlayer bằng AI từ CLI, cục bộ hoặc trong CI."
keywords:
  - Điền
  - Kiểm tra
  - Dịch
  - Từ điển
  - CLI
  - Intlayer
  - AI
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# Điền / kiểm tra / dịch từ điển

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill` kiểm tra các tệp khai báo nội dung của bạn để tìm bản dịch còn thiếu, không nhất quán về cấu trúc và không khớp kiểu dữ liệu, rồi ghi các cập nhật giữ cho từ điển của bạn nhất quán và đầy đủ.

<iframe title="Các file JSON i18n của bạn, được AI kiểm tra và điền" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Những Điểm Chính:

- Chia các tệp JSON lớn thành các chunks để duy trì trong giới hạn cửa sổ ngữ cảnh của mô hình AI.
- Thử lại dịch nếu định dạng đầu ra không chính xác.
- Kết hợp ngữ cảnh cụ thể cho ứng dụng và tệp để cải thiện độ chính xác của bản dịch.
- Với nội dung được compiler trích xuất, gửi kèm component nguồn cùng các string, để mỗi string được dịch khi biết nó hiển thị ở đâu (nút, tiêu đề, placeholder…).
- Ở chế độ `complete`, không bao giờ ghi đè các bản dịch hiện có.
- Xử lý các tệp, chunks và locales song song bằng cách sử dụng hệ thống queue để tăng tốc độ.

## Bí danh:

- `fill` không có alias: `intlayer dictionary` (`dictionaries`, `dic`) chỉ gồm `build`, `watch`, `pull` và `push`.

## Ví dụ về đầu ra:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## Tham số:

**Tùy chọn danh sách tệp:**

- **`-f, --file [files...]`**: Danh sách các tệp khai báo nội dung cụ thể để kiểm tra. Nếu không được cung cấp, tất cả các tệp `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` được phát hiện dựa trên cấu hình của bạn sẽ được kiểm tra.

  > Ví dụ: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: Lọc từ điển dựa trên các khóa. Nếu không được cung cấp, tất cả các từ điển sẽ được kiểm tra.

  > Ví dụ: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: Lọc từ điển dựa trên các khóa (bí danh của --keys).

  > Ví dụ: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: Loại bỏ các từ điển dựa trên các khóa. Nếu không được cung cấp, tất cả các từ điển sẽ được kiểm tra.

  > Ví dụ: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: Loại bỏ các từ điển dựa trên các khóa (bí danh của --excluded-keys).

  > Ví dụ: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: Lọc từ điển theo đường dẫn tệp. Đường dẫn được so khớp chính xác, tương đối với thư mục gốc: mẫu glob không được mở rộng.

  > Ví dụ: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**Tùy chọn xuất mục nhập:**

- **`--source-locale [sourceLocale]`**: Ngôn ngữ nguồn để dịch từ đó. Nếu không được chỉ định, ngôn ngữ mặc định từ cấu hình của bạn sẽ được sử dụng.

- **`--output-locales [outputLocales...]`**: Các ngôn ngữ đích để dịch sang. Nếu không được chỉ định, tất cả các ngôn ngữ từ cấu hình của bạn sẽ được sử dụng ngoại trừ ngôn ngữ nguồn.

- **`--mode [mode]`**: Chế độ dịch: `complete`, `review`. Mặc định là `complete`. `complete` sẽ điền tất cả nội dung còn thiếu, `review` sẽ điền nội dung còn thiếu và xem xét lại các khóa đã tồn tại.

**Tùy chọn Git:**

- **`--git-diff`**: Chỉ chạy trên các từ điển có thay đổi từ cơ sở (mặc định `origin/main`) đến nhánh hiện tại (mặc định: `HEAD`).
- **`--git-diff-base`**: Chỉ định tham chiếu cơ sở cho git diff (mặc định `origin/main`).
- **`--git-diff-current`**: Chỉ định tham chiếu hiện tại cho git diff (mặc định `HEAD`).
- **`--uncommitted`**: Bao gồm các thay đổi chưa được commit.
- **`--unpushed`**: Bao gồm các thay đổi chưa được đẩy lên.
- **`--untracked`**: Bao gồm các tệp chưa được theo dõi.

  > Ví dụ: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Ví dụ: `npx intlayer fill --uncommitted --unpushed --untracked`

**Tùy chọn AI:**

- **`--model [model]`**: Mô hình AI được sử dụng cho việc dịch (mặc định: `claude-haiku-5-5`). Chỉ áp dụng khi dùng API key của riêng bạn, hoặc với `ollama` / `lmstudio`.
- **`--provider [provider]`**: Nhà cung cấp AI được sử dụng cho việc dịch. Mặc định là `ai.provider` trong cấu hình của bạn, nếu không có thì là `anthropic`.
- **`--temperature [temperature]`**: Thiết lập nhiệt độ cho mô hình AI.
- **`--api-key [apiKey]`**: Cung cấp khóa API riêng của bạn cho dịch vụ AI.
- **`--custom-prompt [prompt]`**: Cung cấp một prompt tùy chỉnh cho hướng dẫn dịch của bạn.
- **`--application-context [applicationContext]`**: Cung cấp ngữ cảnh bổ sung cho việc dịch AI.
- **`--data-serialization [dataSerialization]`**: Định dạng tuần tự hóa dữ liệu cho các tính năng AI của Intlayer. Tùy chọn: `json` (chuẩn, đáng tin cậy), `toon` (ít token hơn, kém nhất quán hơn).

  > Ví dụ: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "Ứng dụng của tôi là một cửa hàng mèo"`

**Tùy chọn biến môi trường:**

- **`-e, --env`**: Chỉ định môi trường (ví dụ: `development`, `production`).
- **`--env-file [envFile]`**: Cung cấp một file môi trường tùy chỉnh để tải các biến.

  > Ví dụ: `npx intlayer fill --env-file .env.production.local`

  > Ví dụ: `npx intlayer fill --env production`

**Tùy chọn cấu hình:**

- **`--base-dir`**: Chỉ định thư mục gốc cho dự án.

  > Ví dụ: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: Vô hiệu hóa bộ nhớ đệm.

  > Ví dụ: `npx intlayer fill --no-cache`

- **`--ci`**: Chạy lệnh trong mọi dự án Intlayer của monorepo (hoặc chỉ dự án hiện tại khi chạy từ thư mục dự án). Thông tin xác thực theo từng dự án có thể được đưa vào qua `INTLAYER_PROJECT_CREDENTIALS`, một đối tượng JSON ánh xạ đường dẫn dự án tới `{ "clientId", "clientSecret" }`.

  > Ví dụ: `npx intlayer fill --ci`

**Tùy chọn chuẩn bị:**

- **`--build`**: Buộc build từ điển trước khi điền, `--build false` bỏ qua. Không có cờ này thì bộ nhớ đệm build được dùng.

- **`--skip-metadata`**: Bỏ qua việc điền các metadata còn thiếu (mô tả, tiêu đề, thẻ) cho các từ điển.

- **`--no-component-context`**: Không gửi component nguồn của các từ điển do compiler trích xuất cho AI. Theo mặc định, mã component (cắt còn 30.000 ký tự) được đính kèm vào yêu cầu dịch làm ngữ cảnh.

**Tùy chọn ghi log:**

- **`--verbose`**: Bật ghi log chi tiết để gỡ lỗi. (mặc định là true khi sử dụng CLI)

## Dịch bằng Claude Code, Codex hoặc OpenCode

Nếu bạn đã đăng nhập vào một coding agent, `intlayer fill` có thể dịch bằng agent đó. Không cần API key:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

Để dùng mặc định, hãy đặt provider trong cấu hình:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Cài CLI của agent và đăng nhập, sau đó cài `@intlayer/ai` trong dự án.
- Intlayer chạy CLI trên máy của bạn và không bao giờ đọc thông tin đăng nhập của nó. Mức sử dụng được tính vào tài khoản của bạn và giới hạn của tài khoản đó.
- `claude-code` mặc định dùng model `haiku`, `codex` và `opencode` tự chọn model của mình. Thay đổi bằng `--model`.
- Nếu `ANTHROPIC_API_KEY` được đặt trong môi trường, Claude Code dùng key đó thay cho gói đăng ký của bạn.
- Các provider này chỉ hoạt động trong CLI, không hoạt động trong Studio. `--temperature` không có tác dụng với chúng.

## Ví dụ:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

Lệnh này sẽ dịch nội dung từ tiếng Anh sang tiếng Pháp và tiếng Tây Ban Nha cho tất cả các file khai báo nội dung trong thư mục `src/home/` sử dụng mô hình Claude Haiku 5.5.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có cần tài khoản Intlayer để dịch bằng intlayer fill không?">

Không. Với API key của nhà cung cấp AI riêng (`--api-key` hoặc `ai.apiKey` trong cấu hình) và package `@intlayer/ai` đã cài, việc dịch chạy trên máy của bạn và bạn trả phí cho nhà cung cấp. Ollama không cần key. Nếu không có key cục bộ, lệnh sẽ đi qua backend Intlayer, yêu cầu thông tin đăng nhập Studio (`npx intlayer login`).

</Question>

<Question title="intlayer fill hỗ trợ những nhà cung cấp AI nào?">

Mặc định là Anthropic. Bạn cũng có thể đặt `ai.provider` hoặc `--provider` thành OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI hoặc một model cục bộ với Ollama, cùng nhiều lựa chọn khác. [Tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md) liệt kê mọi giá trị được chấp nhận. Chọn model bằng `ai.model` hoặc `--model`.

</Question>

<Question title="Làm thế nào để chỉ dịch nội dung thay đổi trong một pull request?">

Chạy `fill` với `--git-diff`. Tùy chọn này giới hạn lượt chạy ở các từ điển có thay đổi giữa ref gốc và ref hiện tại, mặc định là `origin/main` và `HEAD`:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

Trong CI, hãy fetch đủ lịch sử git để branch gốc có sẵn.

</Question>

</FAQ>
