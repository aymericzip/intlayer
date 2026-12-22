<p align="center">
  <a href="https://intlayer.org" rel="">
    <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/cover.webp" width="60%" alt="Logo Intlayer" />
  </a>
</p>

<h1 align="center">
  <strong>i18n theo từng component</strong>
</h1>
<h2 align="center">
  <strong>Dịch thuật hỗ trợ bởi AI. Trình chỉnh sửa trực quan. Intlayer Studio.</strong>
</h2>

<br />

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md" rel="">Docs</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md" rel="">Next.js</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md" rel="">React + Vite</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md" rel="">Studio</a> •
  <a href="https://discord.gg/7uxamYVeCk" rel="noopener noreferrer nofollow">Discord</a>
</p>
<p align="center" style="margin-top:15px;">
  <a href="https://www.npmjs.com/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/v/intlayer?style=for-the-badge&labelColor=FFFFFF&color=000000&logoColor=FFFFFF" alt="phiên bản npm" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/stargazers" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logo=github&logoColor=FFD700" alt="GitHub Stars" height="24"/></a>
  <a href="https://www.npmjs.org/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/dm/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="lượt tải hàng tháng" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/license/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="giấy phép"/></a>
  <a href="https://github.com/aymericzip/intlayer/commits/main" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="lần cam kết cuối cùng"/>
  </a>
</p>

![Xem video](https://github.com/aymericzip/intlayer/blob/main/docs/assets/demo_video.gif)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Bắt_đầu-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## Intlayer là gì?

Hầu hết các thư viện i18n đều quá phức tạp, quá cứng nhắc hoặc không được xây dựng cho các framework hiện đại.

Intlayer là một **giải pháp i18n hiện đại** dành cho các ứng dụng web và di động.  
Intlayer hoạt động với nhiều framework, hỗ trợ **dịch bằng AI** và cung cấp **trình chỉnh sửa trực quan** miễn phí.

Với **các tệp nội dung theo từng locale**, **tự động hoàn thành TypeScript**, **từ điển có thể tree-shake**, và **tích hợp CI/CD**, Intlayer giúp việc quốc tế hóa trở nên **nhanh hơn, sạch hơn và thông minh hơn**.

## Các lợi ích chính của Intlayer:

| Tính năng                                                                                                                                 | Mô tả                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/frameworks.svg" alt="Hỗ trợ" width="1100">        | **Hỗ trợ đa Framework**<br><br>Intlayer tương thích với tất cả các framework và thư viện lớn, bao gồm Next.js, React, Solid, Remix, Vue.js, Nuxt, Preact, Express và nhiều hơn nữa.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/content.svg" alt="JavaScript" width="1100">       | **Quản lý nội dung bằng JavaScript**<br><br>Khai thác sự linh hoạt của JavaScript để định nghĩa và quản lý nội dung của bạn một cách hiệu quả. <br><br> - [Khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/compiler.svg" alt="Compiler" width="1100">        | **Trình biên dịch**<br><br>Trình biên dịch Intlayer tự động trích xuất nội dung từ các component và tạo ra các tệp từ điển.<br><br> - [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/autocomplete.svg" alt="TypeScript" width="1100">  | **Môi Trường An Toàn Kiểu**<br><br>Tận dụng TypeScript để đảm bảo định nghĩa nội dung và mã của bạn không có lỗi, đồng thời hưởng lợi từ tính năng tự động hoàn thành trong IDE.<br><br> - [Cấu hình TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                                                                                                |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/config.svg" alt="Cấu hình" width="1100">          | **Cài Đặt Đơn Giản Hóa**<br><br>Bắt đầu nhanh chóng với cấu hình tối thiểu. Dễ dàng điều chỉnh các thiết lập cho quốc tế hóa, định tuyến, AI, build và xử lý nội dung.<br><br> - [Khám phá tích hợp Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/hook.svg" alt="Truy xuất" width="1100">           | **Truy Xuất Nội Dung Đơn Giản Hóa**<br><br>Không cần gọi hàm `t` cho từng phần nội dung. Truy xuất toàn bộ nội dung của bạn trực tiếp bằng một hook duy nhất.<br><br> - [Tích hợp React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/server.svg" alt="Server Component" width="1100">  | **Triển Khai Thành Phần Server Nhất Quán**<br><br>Phù hợp hoàn hảo cho các thành phần server của Next.js, sử dụng cùng một triển khai cho cả thành phần client và server, không cần truyền hàm `t` của bạn qua từng thành phần server.<br><br> - [Thành phần Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                                                                              |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/files.svg" alt="Cấu trúc" width="1100">           | **Codebase Có Tổ Chức**<br><br>Giữ cho codebase của bạn có tổ chức hơn: 1 component = 1 từ điển trong cùng một thư mục. Các bản dịch gần với các component tương ứng, nâng cao khả năng bảo trì và sự rõ ràng.<br><br> - [Cách Intlayer hoạt động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/routing.svg" alt="Routing" width="1100">          | **Định Tuyến Nâng Cao**<br><br>Hỗ trợ đầy đủ định tuyến ứng dụng, thích nghi mượt mà với các cấu trúc ứng dụng phức tạp, dành cho Next.js, React, Vite, Vue.js, v.v.<br><br> - [Khám phá tích hợp Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/markdown.svg" alt="Markdown" width="1100">        | **Hỗ Trợ Markdown**<br><br>Nhập và giải thích các tệp locale và Markdown từ xa cho nội dung đa ngôn ngữ như chính sách bảo mật, tài liệu, v.v. Giải thích và làm cho metadata của Markdown có thể truy cập trong mã của bạn.<br><br> - [Tệp nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/file.md)                                                                                                                                                                                                                                                                                                                                                                                                                         |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/editor.svg" alt="Feature" width="1100">           | **Trình chỉnh sửa trực quan miễn phí**<br><br>Nhấp vào văn bản trong ứng dụng để chỉnh sửa bản dịch theo ngữ cảnh. Lưu thay đổi vào các tệp nội dung và xem lại trong Git.<br><br> - [Trình Soạn Thảo Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/studio.svg" alt="Intlayer Studio" width="1100">   | **Intlayer Studio**<br><br>Quản lý cơ sở dữ liệu đa ngôn ngữ, tự động hóa việc dịch, chạy thử nghiệm A/B và theo dõi lượt chuyển đổi theo ngôn ngữ. Bạn có thể dùng Studio do Intlayer lưu trữ hoặc tự triển khai.<br><br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) <br> - [Cơ sở dữ liệu (bản xem trước)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_database.md) <br> - [Thử nghiệm A/B (bản xem trước)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md) <br> - [Phân tích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md)                                                                                 |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/self-hosting.svg" alt="Tự lưu trữ" width="1100">  | **Tự lưu trữ**<br><br>Chạy Studio và API trên hạ tầng của bạn bằng Docker hoặc Docker Compose mà không cần tài khoản Intlayer Cloud.<br><br> - [Hướng dẫn thiết lập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md) <br> - [`intlayer init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/infra.md)                                                                                                                                                                                                                                                                                                                                                                                                  |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/ai.svg" alt="AI" width="1100">                    | **Dịch thuật dựa trên AI**<br><br>Kết nối tác nhân AI bạn chọn để dịch sang 231 ngôn ngữ. Khi dùng khóa API riêng, bạn chỉ trả tiền token theo đơn giá của nhà cung cấp. Intlayer không thu thêm phí dịch thuật.<br><br> - [Tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md) <br> - [CLI của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) <br> - [Tự động điền](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/autoFill.md)                                                                                                                                                                                                                                      |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/mcp.svg" alt="MCP" width="1100">                  | **Dành cho tác nhân AI**<br><br>Các kỹ năng của Intlayer hướng dẫn những tác nhân như Claude Code thiết lập dự án. Qua máy chủ MCP, tác nhân có thể tạo từ điển và bổ sung các bản dịch còn thiếu. Plugin LSP giúp Claude Code tìm nơi định nghĩa và sử dụng từng khóa.<br><br> - [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md) <br> - [Máy Chủ MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md) <br> - [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)                                                                                                                                                                                            |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/vscode.svg" alt="VS Code" width="1100">           | **Tiện ích mở rộng VS Code**<br><br>Đặt con trỏ lên khóa từ điển hoặc trường rồi nhấn `F12` để chuyển đến định nghĩa trong tệp `.content.ts`.<br><br> - [Tiện Ích Mở Rộng VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/interop.svg" alt="Interoperability" width="1100"> | **Khả năng tương tác**<br><br>Cho phép tương thích liên vận với react-i18next, next-i18next, next-intl, react-intl, vue-i18n. <br><br> - [Intlayer và react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_react-intl.md) <br> - [Intlayer và next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_next-intl.md) <br> - [Intlayer và next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_next-i18next.md) <br> - [Intlayer và vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_vue-i18n.md) <br> - [Compat adapter của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) |

| Bundle gọn nhẹ                                                                                                                                                                                                                                                                                                             | Hiệu năng và benchmark                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle.svg" alt="Next.js · Gzip (KiB)" width="1100">                                                                                                                                                                               | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark.svg" alt="Next.js · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-react.svg" alt="TanStack Start (React) · Gzip (KiB)" width="1100">                                                                                                                                                          | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-react.svg" alt="TanStack Start (React) · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-vue.svg" alt="Vue · Gzip (KiB)" width="1100">                                                                                                                                                                               | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-vue.svg" alt="Vue · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-svelte.svg" alt="Svelte · Gzip (KiB)" width="1100">                                                                                                                                                                         | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-svelte.svg" alt="Svelte · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Intlayer tải bản dịch theo từng component và loại các từ điển không dùng khỏi bundle.<br><br> - [Tối ưu hóa bản build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md#tối-ưu-hóa-build-ứng-dụng) <br> - [intlayer-org/benchmark-i18n](https://github.com/intlayer-org/benchmark-i18n) | So sánh thời gian tải trang và chuyển ngôn ngữ của bốn thư viện i18n trên mỗi framework.<br><br> - [Tất cả điểm chuẩn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md) <br> - [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md) · [TanStack Start (React)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md) · [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md) · [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md) · [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/svelte.md) |

## 📦 Cài Đặt

Bắt đầu hành trình với Intlayer ngay hôm nay và trải nghiệm một cách tiếp cận quốc tế hóa mượt mà và mạnh mẽ hơn.

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Bắt_đầu-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

⚡ Bắt đầu nhanh (React)

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```ts fileName="app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const content = {
  key: "home",
  content: {
    title: t({
      en: "Home",
      fr: "Accueil",
      es: "Inicio",
    }),
  },
} satisfies Dictionary;

export default content;
```

```tsx fileName="app/page.tsx"
import { useIntlayer } from "react-intlayer";

const HomePage = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md"> Xem hướng dẫn đầy đủ → </a>

## 🎥 Video hướng dẫn trên YouTube

[![Cách quốc tế hóa ứng dụng của bạn bằng Intlayer](https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/tutorial.svg)](https://youtu.be/e_PPG7PTqGU?si=GyU_KpVhr61razRw)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/Bắt_đầu-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## Mục lục

Khám phá tài liệu toàn diện của chúng tôi để bắt đầu với Intlayer và học cách tích hợp nó vào các dự án của bạn.

<details open>
<summary style="font-size:16px; font-weight:bold;">📘 Bắt đầu</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md" rel=''>Tại sao chọn Intlayer?</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/introduction.md" rel=''>Giới thiệu</a></li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🧩 Sản phẩm Intlayer</summary>
<ul>
  <li><a href="https://intlayer.org/vi/tms" rel=''>TMS</a></li>
  <li><a href="https://intlayer.org/vi/ab-testing" rel=''>Kiểm thử A/B</a></li>
  <li><a href="https://intlayer.org/vi/database" rel=''>Cơ sở dữ liệu</a></li>
  <li><a href="https://intlayer.org/vi" rel=''>Thư viện i18n</a></li>
  <li><a href="https://intlayer.org/vi/translate" rel=''>CLI</a></li>
  <li><a href="https://intlayer.org/vi/markdown" rel=''>Markdown</a></li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">⚙️ Khái niệm</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md" rel=''>Cách Intlayer hoạt động</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md" rel=''>Cấu hình</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md" rel=''>Intlayer CLI</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md" rel=''>Trình biên dịch</a></li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md" rel=''>Intlayer Editor</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md" rel=''>Intlayer Studio</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md">Tự lưu trữ</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md" rel=''>Từ điển</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md" rel=''>Tệp khai báo nội dung theo mỗi locale</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/translation.md" rel=''>Dịch thuật</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/enumeration.md" rel=''>Liệt kê</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/condition.md" rel=''>Điều kiện</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/nesting.md" rel=''>Lồng nhau</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md" rel=''>Markdown</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/function_fetching.md" rel=''>Lấy dữ liệu từ hàm</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md" rel=''>Chèn</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/file.md" rel=''>Tệp</a></li>
    </ul>
  </li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🌐 Môi trường</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md" rel=''>Intlayer với Next.js 16</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md" rel=''>Next.js 15</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_14.md" rel=''>Next.js 14 (App Router)</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_page_router.md" rel=''>Next.js Page Router</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md" rel=''>Next.js sử dụng trình biên dịch</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md" rel=''>React CRA</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md" rel=''>Vite + React</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md" rel=''>Vite + React sử dụng trình biên dịch</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_react_router_v7.md" rel=''>React-router-v7</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_remix_3.md" rel=''>Remix 3</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_tanstack.md" rel=''>Tanstack start</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_tanstack+solid.md" rel=''>Solid</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro.md" rel=''>Astro</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_react.md" rel=''>React</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_vue.md" rel=''>Vue</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_svelte.md" rel=''>Svelte</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_solid.md" rel=''>Solid</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro_lit.md" rel=''>Lit</a></li>
    </ul>
  </li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_react_native+expo.md" rel=''>React Native</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+svelte.md" rel=''>Vite + Svelte</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_svelte_kit.md" rel=''>SvelteKit</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+preact.md" rel=''>Vite + Preact</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+vue.md" rel=''>Vite + Vue</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nuxt.md" rel=''>Vite + Nuxt</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+solid.md" rel=''>Vite + Solid</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_solid_start.md" rel=''>Solid Start</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_angular_21.md" rel=''>Angular</a></li>  <li>
     <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_express.md" rel=''>Backend</a>
     <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_express.md" rel=''>Express</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nestjs.md" rel=''>NestJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_fastify.md" rel=''>Fastify</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_adonisjs.md" rel=''>AdonisJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_hono.md" rel=''>Hono</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_elysia.md" rel=''>Elysia</a></li>
    </ul>
  </li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📊 Benchmark</summary>
<table>
  <tr>
    <th width="50%">Bundle gọn nhẹ</th>
    <th width="50%">Hiệu năng và benchmark</th>
  </tr>
  <tr>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md#tối-ưu-hóa-build-ứng-dụng">Tối ưu hóa bản build</a><br><a href="https://github.com/intlayer-org/benchmark-i18n">intlayer-org/benchmark-i18n</a></td>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md">Tất cả điểm chuẩn</a><br><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md">Next.js</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md">TanStack Start (React)</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md">Vue</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md">Solid</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/svelte.md">Svelte</a></td>
  </tr>
</table>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📰 Blog</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/what_is_internationalization.md" rel=''>i18n là gì</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/internationalization_and_SEO.md" rel=''>i18n và SEO</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_next-i18next.md" rel=''>Intlayer và i18next</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_react-i18next.md" rel=''>Intlayer và react-intl</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_next-intl.md" rel=''>Intlayer và next-intl</a></li>
</ul>
</details>

## Intlayer Studio

Quản lý nội dung và cờ tính năng ở cùng một nơi. Tự động dịch mô tả sản phẩm, sau đó thử hai tiêu đề để xem tiêu đề nào mang lại nhiều lượt chuyển đổi hơn ở từng ngôn ngữ.

[Intlayer Studio](https://studio.intlayer.org) · [Hệ thống quản lý nội dung đa ngôn ngữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

![Studio Preview](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp?raw=true)

### Tự lưu trữ

Dùng một container Docker để thử Studio hoặc dùng Docker Compose để chạy riêng từng dịch vụ. Khởi động trình hướng dẫn thiết lập và chọn một trong các tùy chọn Docker.

```bash
npx intlayer init infra
```

Nhập tên miền của bạn vào trình hướng dẫn. Ví dụ, nếu bạn nhập `example.com`, trình hướng dẫn sẽ đề xuất địa chỉ `studio.example.com` cho Studio.

[Hướng dẫn thiết lập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

## 🌐 Readme bằng các ngôn ngữ khác

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/README.md">English</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/readme.md">简体中文</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/readme.md">Русский</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/readme.md">日本語</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/readme.md">Français</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/readme.md">한국어</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/readme.md">Español</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/readme.md">Deutsch</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/readme.md">العربية</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/readme.md">Italiano</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/readme.md">English (UK)</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/readme.md">Português</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/readme.md">हिन्दी</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/readme.md">Türkçe</a>
</p>

## 🤝 Cộng đồng

Intlayer được xây dựng bởi và dành cho cộng đồng và chúng tôi rất mong nhận được ý kiến đóng góp của bạn!

- Có đề xuất? [Mở một issue](https://github.com/aymericzip/intlayer/issues)
- Phát hiện lỗi hoặc cải tiến? [Gửi PR](https://github.com/aymericzip/intlayer/pulls)
- Cần trợ giúp hoặc muốn kết nối? [Tham gia Discord của chúng tôi](https://discord.gg/7uxamYVeCk)

Bạn cũng có thể theo dõi chúng tôi trên:

  <div>
    <br/>
    <p align="center">
      <a href="https://discord.gg/528mBV4N" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/discord-5865F2.svg?style=for-the-badge&logo=discord&logoColor=white"
         alt="Intlayer Discord" height="30"/></a>
      <a href="https://www.linkedin.com/company/intlayerorg" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/linkedin-%231DA1F2.svg?style=for-the-badge&logo=linkedin&logoColor=white"
         alt="Intlayer LinkedIn" height="30"/></a>
      <a href="https://www.instagram.com/intlayer/" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/instagram-%23E4405F.svg?style=for-the-badge&logo=Instagram&logoColor=white"
         alt="Intlayer Instagram" height="30"/></a>
      <a href="https://x.com/Intlayer183096" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/x-1DA1F2.svg?style=for-the-badge&logo=x&logoColor=white"
         alt="Intlayer X" height="30"/></a>
      <a href="https://www.youtube.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/youtube-FF0000.svg?style=for-the-badge&logo=youtube&logoColor=white"
         alt="Intlayer YouTube" height="30"/></a>
      <a href="https://www.tiktok.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/tiktok-000000.svg?style=for-the-badge&logo=tiktok&logoColor=white"
         alt="Intlayer TikTok" height="30"/></a>
      <br>
    </p>
</div>

### Đóng góp

Để biết hướng dẫn chi tiết hơn về cách đóng góp cho dự án này, vui lòng tham khảo tệp [`CONTRIBUTING.md`](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md). Nó chứa thông tin quan trọng về quy trình phát triển, quy ước tin nhắn commit và quy trình phát hành của chúng tôi. Những đóng góp của bạn rất quý giá đối với chúng tôi, và chúng tôi đánh giá cao nỗ lực của bạn trong việc làm cho dự án này tốt hơn!

Đóng góp trên [GitHub](https://github.com/aymericzip/intlayer), [GitLab](https://gitlab.com/ay.pineau/intlayer) hoặc [Bitbucket](https://bitbucket.org/intlayer/intlayer/).

### Cảm ơn sự ủng hộ của bạn

Nếu bạn thích Intlayer, hãy cho chúng tôi một ⭐ trên GitHub. Điều này giúp người khác khám phá dự án! [Xem tại sao GitHub Stars quan trọng](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md#why-github-stars-matter-).

[![Star History Chart](https://api.star-history.com/svg?repos=aymericzip/intlayer&type=Date)](https://star-history.com/#aymericzip/intlayer&Date)
