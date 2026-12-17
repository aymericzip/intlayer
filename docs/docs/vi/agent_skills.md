---
createdAt: 2026-02-09
updatedAt: 2026-12-17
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

Lệnh `intlayer init skills` là cách dễ nhất để thiết lập Agent Skills trong dự án của bạn. Nó phát hiện môi trường và cài đặt các tập tin cấu hình cần thiết cho các nền tảng bạn ưu tiên.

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
4. Chọn các Agent Skills bạn muốn cài đặt (ví dụ: `Next.js`, `React`, `Vite`, `Compiler`, `Configuration`).
5. Nhấn Enter.

## Danh sách Agent Skills

**intlayer-config**

- Hiệu quả hóa việc truyền đạt cho agent hiểu các cấu hình i18n cụ thể cho dự án của bạn, cho phép nó định cấu hình chính xác các ngôn ngữ (locales), mẫu định tuyến và chiến lược dự phòng.

**intlayer-cli**

- Cho phép agent tự động quản lý vòng đời dịch thuật của bạn, bao gồm kiểm tra các bản dịch bị thiếu, xây dựng từ điển và đồng bộ hóa nội dung qua dòng lệnh.

**intlayer-angular**

- Trang bị cho agent chuyên môn cụ thể về framework để triển khai chính xác các mẫu i18n phản ứng và tín hiệu (signals) theo các phương pháp hay nhất của Angular.

**intlayer-astro**

- Cung cấp cho agent kiến thức để xử lý các bản dịch phía máy chủ và các mẫu định tuyến được bản địa hóa duy nhất cho hệ sinh thái Astro.

**intlayer-content**

- Dạy agent cách sử dụng các nút nội dung nâng cao-như số nhiều, điều kiện và markdown-để xây dựng các từ điển phong phú, động và được bản địa hóa.

**intlayer-next-js**

- Mang lại cho agent chiều sâu kiến thức để triển khai i18n trên các thành phần Server và Client của Next.js, đảm bảo tối ưu hóa SEO và định tuyến bản địa hóa liền mạch.

**intlayer-react**

- Cung cấp kiến thức chuyên sâu để agent triển khai hiệu quả các thành phần và hook i18n khai báo (declarative) trong bất kỳ môi trường nào dựa trên React.

**intlayer-preact**

- Tối ưu hóa khả năng của agent trong việc triển khai i18n cho Preact, cho phép nó viết các thành phần bản địa hóa nhẹ nhàng bằng cách sử dụng các tín hiệu và mẫu phản ứng hiệu quả.

**intlayer-solid**

- Cho phép agent tận dụng khả năng phản ứng tinh vi của SolidJS để quản lý nội dung bản địa hóa hiệu suất cao.

**intlayer-svelte**

- Dạy agent sử dụng các store của Svelte và cú pháp đặc trưng cho nội dung được bản địa hóa an toàn về kiểu dữ liệu và phản ứng trên các ứng dụng Svelte và SvelteKit.

**intlayer-remote-content**

- Cho phép agent tích hợp và quản lý nội dung từ xa, cho phép nó xử lý việc đồng bộ hóa trực tiếp và quy trình dịch thuật từ xa thông qua Intlayer CMS.

**intlayer-usage**

- Tiêu chuẩn hóa phương pháp tiếp cận của agent đối với cấu trúc dự án và khai báo nội dung, đảm bảo nó tuân theo các quy trình làm việc hiệu quả nhất cho dự án i18n của bạn.

**intlayer-vue**

- Trang bị cho agent các mẫu cụ thể của Vue-bao gồm Composables và hỗ trợ Nuxt-để xây dựng các ứng dụng web hiện đại, được bản địa hóa.

**intlayer-compiler**

- Đơn giản hóa quy trình làm việc của agent bằng cách cho phép trích xuất nội dung tự động, cho phép nó viết các chuỗi có thể dịch trực tiếp trong mã của bạn mà không cần các tệp từ điển thủ công.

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

- Hướng dẫn agent đo lượt xem trang và nội dung được hiển thị bằng `@intlayer/analytics`, chạy A/B test trên các biến thể nội dung với `useExperiment` và `useConversion`, rồi đọc kết quả theo từng biến thể.

**intlayer-feature-flags**

- Hướng dẫn agent khai báo feature flag có kiểu dữ liệu trong `intlayer.config.ts`, đọc giá trị bằng `useFlag` hoặc `getFlag` trong mọi framework và thay đổi giá trị từ CMS qua Live Sync mà không cần build lại.
