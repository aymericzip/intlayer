---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "Intlayer Agent Skills cho agent lập trình AI"
description: "Trang bị kỹ năng Intlayer cho agent lập trình AI của bạn: hướng dẫn thiết lập nội dung, metadata, sitemap và server actions."
keywords:
  - Intlayer
  - Agent Skills
  - AI Agent
  - Quốc tế hóa
  - Tài liệu
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Agent Skills

## Thiết lập

### Sử dụng CLI

`intlayer init skills` là cách dễ nhất để thiết lập Agent Skills. Lệnh phát hiện môi trường của bạn và cài đặt các tập tin cấu hình mà nền tảng của bạn cần.

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Sử dụng SDK Vercel Skill

```bash
npx skills add aymericzip/intlayer-skills
```

### Sử dụng tiện ích mở rộng VS Code

1. Mở Command Palette (Ctrl+Shift+P hoặc Cmd+Shift+P).
2. Nhập `Intlayer: Setup AI Agent Skills`
3. Chọn nền tảng bạn sử dụng (ví dụ: `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, v.v.).
4. Chọn các Agent Skills bạn muốn cài đặt (ví dụ: `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Nhấn Enter.

## Danh sách Agent Skills

**intlayer-config**

- Cho agent biết cài đặt i18n của dự án, để cấu hình chính xác ngôn ngữ, mẫu định tuyến và chiến lược dự phòng.

**intlayer-cli**

- Cho phép agent tự quản lý bản dịch từ dòng lệnh: kiểm tra bản dịch còn thiếu, build từ điển và đồng bộ nội dung.

**intlayer-angular**

- Hướng dẫn agent triển khai các mẫu i18n phản ứng và signals theo thực hành tốt nhất của Angular.

**intlayer-astro**

- Bao gồm dịch phía máy chủ và các mẫu định tuyến bản địa hóa riêng của Astro.

**intlayer-content**

- Hướng dẫn agent xây dựng từ điển phong phú, động, đã bản địa hóa với các node nội dung như số nhiều, điều kiện và markdown.

**intlayer-next-js**

- Bao gồm i18n trong Server và Client components của Next.js, kèm tối ưu SEO và định tuyến bản địa hóa.

**intlayer-react**

- Bao gồm các component và hook i18n khai báo trong mọi môi trường dựa trên React.

**intlayer-preact**

- Hướng dẫn agent viết các component Preact nhẹ, đã bản địa hóa với hook `useIntlayer`.

**intlayer-solid**

- Tận dụng khả năng phản ứng chi tiết của SolidJS cho nội dung bản địa hóa hiệu suất cao.

**intlayer-svelte**

- Hướng dẫn agent dùng Svelte stores và cú pháp đặc trưng cho nội dung bản địa hóa phản ứng, an toàn kiểu trong ứng dụng Svelte và SvelteKit.

**intlayer-remote-content**

- Cho phép agent tích hợp và quản lý nội dung từ xa, gồm đồng bộ trực tiếp và dịch từ xa qua Intlayer Studio.

**intlayer-usage**

- Hướng dẫn agent cấu trúc dự án và quy trình khai báo nội dung hiệu quả nhất cho i18n.

**intlayer-vue**

- Bao gồm các mẫu của Vue, gồm Composables và hỗ trợ Nuxt, cho ứng dụng web bản địa hóa.

**intlayer-compiler**

- Agent viết các string cần dịch ngay trong mã của bạn: nội dung được trích xuất tự động, không cần tập tin từ điển thủ công.

**intlayer-bundle-optimization**

- Hướng dẫn agent giảm kích thước bundle bằng cách loại bỏ các trường không dùng trong từ điển với `build.purge`, rút ngắn tên khóa với `build.minify` và chọn cách tải từ điển với `importMode`.

**intlayer-dynamic-dictionaries**

- Hướng dẫn agent nhóm nhiều tệp nội dung dưới cùng một khóa từ điển và dùng `useIntlayer` để chọn một phần tử trong bộ sưu tập bằng `item` hoặc một biến thể nội dung bằng `variant`.

**intlayer-lit**

- Hướng dẫn agent dịch các web component Lit bằng các ReactiveController `useIntlayer` và `useLocale`.

**intlayer-vanilla**

- Cho phép agent bản địa hóa các trang JavaScript / TypeScript thuần bằng `vanilla-intlayer`, có hoặc không có bundler.

**intlayer-remix**

- Cung cấp cho agent middleware router của Remix 3 và các hook `useIntlayer` / `useLocale` theo phạm vi request.

**intlayer-backend**

- Trang bị cho agent khả năng dịch các phản hồi server trong Express, Fastify, Hono, NestJS, AdonisJS và Elysia thông qua một mẫu chung middleware + `t` / `getIntlayer`.

**intlayer-dev-tools**

- Cho phép agent thiết lập bộ công cụ Intlayer xung quanh mã của bạn: quy tắc ESLint cho các chuỗi hardcode, Language Server, các tiện ích mở rộng VS Code và Chrome, máy chủ MCP và các kiểm tra bản dịch trong CI/CD.

**intlayer-markdown**

- Hướng dẫn agent khai báo nội dung Markdown (`md()`, tệp `.content.md`, tệp bên ngoài) và render nó bằng các component MDX, một `MarkdownProvider` toàn cục, Suspense và phân tích cú pháp phía server.

**intlayer-compat**

- Hướng dẫn agent di chuyển từ i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n hoặc Lingui bằng các adapter tương thích giữ nguyên API gốc, để không cần viết lại các lời gọi dịch.

**intlayer-database**

- Hướng dẫn agent khai báo bảng đa ngôn ngữ bằng Zod, đọc và ghi dữ liệu bằng `@intlayer/db`, dùng Auto Fill để dịch các trường đa ngôn ngữ và cho phép người dùng chỉnh sửa bản ghi của mình trên trình duyệt.

**intlayer-analytics**

- Hướng dẫn agent theo dõi lượt xem trang và nội dung được hiển thị bằng `@intlayer/analytics`, theo dõi goal với `useTracker`, rồi đọc kết quả A/B test theo từng biến thể.

**intlayer-feature-flags**

- Hướng dẫn agent khai báo feature flag có kiểu dữ liệu trong `intlayer.config.ts`, đọc giá trị bằng `useFlag` hoặc `getFlag` trong mọi framework và thay đổi giá trị từ Studio qua Live Content mà không cần build lại.

**intlayer-ab-testing**

- Hướng dẫn agent chạy A/B test trên nội dung hoặc code: khai báo thử nghiệm, viết một biến thể cho mỗi nhóm, nhắm mục tiêu khách truy cập, theo dõi mục tiêu và kết thúc thử nghiệm.

**intlayer-live-content**

- Hướng dẫn agent thiết lập, triển khai và gỡ lỗi `intlayer live`, để thay đổi từ Studio đến được ứng dụng đang chạy mà không cần build lại.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Những AI coding agent nào dùng được Intlayer Agent Skills?">

`intlayer init skills` hỗ trợ Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro và các công cụ khác. Lệnh sẽ tự phát hiện nền tảng của bạn khi có thể. Nếu không, hãy tự chỉ định:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Các skill của Intlayer được cài ở đâu trong dự án?">

Mỗi skill là một thư mục chứa tệp `SKILL.md`, đặt trong thư mục skills của agent: `.claude/skills` cho Claude Code, `.cursor/skills` cho Cursor, `.windsurf/skills` cho Windsurf, `.github/skills` cho GitHub Copilot. Hãy commit chúng nếu bạn muốn agent của cả nhóm tuân theo cùng một hướng dẫn.

</Question>

<Question title="Làm thế nào để cập nhật Intlayer Agent Skills sau khi nâng cấp Intlayer?">

Chạy `npx intlayer upgrade`. Cùng với việc migrate package và cấu hình, lệnh này làm mới các skill Intlayer đã cài trong dự án và các workspace. Bạn cũng có thể chạy lại `npx intlayer init skills` để thêm những skill chưa chọn lần đầu. Xem [lệnh upgrade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/upgrade.md).

</Question>

</FAQ>
