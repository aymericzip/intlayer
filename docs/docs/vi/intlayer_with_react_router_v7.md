---
createdAt: 2025-09-04
updatedAt: 2026-12-23
priority: 10
title: "React Router v7 i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn"
description: "Thiết lập Intlayer trong React Router v7: phân đoạn route bản địa hóa, loader và component đã dịch, hreflang và sitemap đa ngôn ngữ."
keywords:
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - React Router v7
  - React
  - i18n
  - TypeScript
  - Định tuyến theo Locale
slugs:
  - doc
  - environment
  - vite-and-react
  - react-router-v7
applicationTemplate: https://github.com/aymericzip/intlayer-react-router-v7-template
applicationShowcase: https://react-router-v7.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Dùng content rules thay vì `contentDir` và `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Dùng `localize` cho link và điều hướng đã bản địa hóa"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Cập nhật cách sử dụng API useIntlayer của Solid sang truy cập thuộc tính trực tiếp"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Thêm lệnh init"
  - version: 7.5.6
    date: 2025-12-27
    changes: "Cập nhật Layout và xử lý 404"
  - version: 6.1.5
    date: 2025-10-03
    changes: "Cập nhật tài liệu"
  - version: 5.8.2
    date: 2025-09-04
    changes: "Thêm cho React Router v7"
author: aymericzip
---

# Dịch trang web React Router v7 của bạn bằng Intlayer

Thêm Intlayer vào ứng dụng React Router v7: mỗi ngôn ngữ một URL (`/about`, `/fr/about`), trang và metadata đã dịch, và bộ chuyển đổi ngôn ngữ. Nội dung được định kiểu bằng TypeScript.

Mỗi bước đều có phần định tuyến dựa trên cấu hình (`routes.ts`) và định tuyến dựa trên hệ thống tệp (`@react-router/fs-routes`).

## Mục lục

<TOC/>

## Tại sao nên chọn Intlayer thay vì các giải pháp thay thế?

Intlayer khác `react-i18next` và `i18next` ở điểm nào:

<AccordionGroup>
<Accordion header="Phạm vi phủ sóng đầy đủ của Bộ định tuyến React">

Intlayer được tối ưu hóa để hoạt động hoàn hảo với React Router bằng cách cung cấp **định tuyến nhận biết ngôn ngữ**, **phần mềm trung gian để phát hiện ngôn ngữ** và tất cả các tính năng cần thiết để mở rộng quy mô quốc tế hóa (i18n).

</Accordion>
<Accordion header="Kích thước bundle">

Một trang chỉ tải nội dung mà các component của nó dùng, không tải cả tệp JSON. Nhờ đó kích thước bundle và trang của bạn giảm xuống.

</Accordion>
<Accordion header="Khả năng bảo trì">

Xác định phạm vi nội dung ứng dụng của bạn **tạo điều kiện bảo trì** cho các ứng dụng quy mô lớn. Bạn có thể sao chép hoặc xóa một thư mục tính năng mà không phải lo lắng về việc xem lại toàn bộ cơ sở mã nội dung của mình. Ngoài ra, Intlayer **được nhập đầy đủ** để đảm bảo tính chính xác cho nội dung của bạn.

</Accordion>
<Accordion header="Đại lý AI">

Nội dung cùng định vị **giảm ngữ cảnh cần thiết** của Mô hình ngôn ngữ lớn (LLM). Intlayer cũng đi kèm một bộ công cụ, chẳng hạn như **CLI** để kiểm tra các bản dịch bị thiếu,**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)** và **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**, để giúp trải nghiệm của nhà phát triển (DX) trở nên mượt mà hơn nữa đối với các tác nhân AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)

</Accordion>
<Accordion header="Tự động hóa">

`intlayer fill` dịch nội dung còn thiếu, kể cả trong CI/CD, bằng LLM bạn chọn: bạn chỉ trả tiền cho nhà cung cấp AI của mình. Trình biên dịch trích xuất văn bản của các component, và Intlayer Studio dịch ở chế độ nền:

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Việc kết nối các tệp JSON lớn với các thành phần có thể dẫn đến các vấn đề về hiệu suất và khả năng phản hồi. Intlayer tối ưu hóa việc tải nội dung của bạn tại thời điểm build.

</Accordion>
<Accordion header="Mở rộng quy mô không có nhà phát triển">

Không chỉ là giải pháp i18n, Intlayer còn cung cấp **[trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)** và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** để giúp bạn quản lý nội dung đa ngôn ngữ của mình trong **thời gian thực**, giúp việc cộng tác với người dịch, người viết quảng cáo và các thành viên khác trong nhóm trở nên liền mạch. Nội dung có thể được lưu trữ cục bộ và/hoặc từ xa.

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![Kích thước thư viện trên TanStack Start (React), nén gzip: 4,8 KiB cho react-intlayer, 3,7 cho lingui, 13,0 cho use-intl và 20,0 cho react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Đo trên TanStack Start, với cùng gói `react-intlayer` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)). Để so sánh từng tính năng, xem [tại sao chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md).

## Hướng dẫn từng bước để thiết lập Intlayer trong ứng dụng React Router v7

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="How to translate a React Router v7 app using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Mã nguồn (dựa trên cấu hình)" value="code-config">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (Config-based)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Mã nguồn (định tuyến dựa trên hệ thống tệp)" value="code-fs">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-fs-routes-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (File-System Routes)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Bản demo (dựa trên cấu hình)" value="demo">

<iframe
  src="https://react-router-v7.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Bản demo Intlayer React Router v7 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Xem [Template định tuyến dựa trên cấu hình](https://github.com/aymericzip/intlayer-react-router-v7-template) hoặc [Template các tuyến đường dựa trên hệ thống tệp](https://github.com/aymericzip/intlayer-react-router-v7-fs-routes-template) trên GitHub.

<Steps>
<Step number={1} title="Thiết lập nhanh với `intlayer init`">

Chạy lệnh `init` tại thư mục gốc của dự án:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Lệnh này phát hiện framework và trình quản lý gói của bạn, sau đó:

- cài đặt các gói Intlayer phù hợp với stack của bạn
- tạo tệp cấu hình `intlayer.config.ts`
- thêm các kiểu của Intlayer vào `tsconfig.json` và `.intlayer` vào `.gitignore`
- thêm plugin `intlayer()` vào `vite.config.ts`
- đăng ký các plugin lint và Prettier của Intlayer nếu dự án của bạn dùng ESLint, oxlint hoặc Prettier

Với `--interactive`, lệnh còn hỏi locale xuất hiện thế nào trong URL và bạn khai báo nội dung ra sao, sau đó cho phép bạn thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo và thêm các locale của bạn vào `intlayer.config.ts`, sau đó tiếp tục với bước 5.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói bằng trình quản lý gói của bạn:

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  Gói cốt lõi cung cấp các công cụ quốc tế hóa cho quản lý cấu hình, dịch thuật, [khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md), biên dịch lại, và các [lệnh CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md).

- **react-intlayer**
  Gói tích hợp Intlayer với ứng dụng React. Nó cung cấp các context provider và hook cho việc quốc tế hóa trong React.

- **vite-intlayer**
  Bao gồm plugin Vite để tích hợp Intlayer với [trình đóng gói Vite](https://vite.dev/guide/why.html#why-bundle-for-production), cũng như middleware để phát hiện ngôn ngữ ưu tiên của người dùng, quản lý cookie và xử lý chuyển hướng URL.

</Step>
<Step number={3} title="Cấu hình dự án của bạn">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

### Kiến trúc

Trong kiến trúc này, các tuyến đường được định nghĩa theo chương trình trong `app/routes.ts` với các đoạn động `/:locale?` tùy chọn. Các trang đã bản địa hóa, bố cục và khai báo nội dung được tổ chức trong thư mục `app/`:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── about
│   │   │   ├── page.content.ts
│   │   │   └── page.tsx
│   │   ├── page.content.ts
│   │   └── page.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Cấu hình

Khai báo các ngôn ngữ của ứng dụng:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

### Kiến trúc

`flatRoutes` đọc các route từ tên tệp: dấu chấm ngăn cách hai phân đoạn URL, và `($locale)` là locale tùy chọn:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── ($locale)._index.content.ts
│   │   ├── ($locale)._index.tsx
│   │   ├── ($locale).about.content.ts
│   │   └── ($locale).about.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file using flatRoutes
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Cấu hình

Khai báo các ngôn ngữ của ứng dụng:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
</Tabs>

> Thông qua tệp cấu hình này, bạn có thể thiết lập URL theo ngôn ngữ, chuyển hướng middleware, tên cookie, vị trí và phần mở rộng của các khai báo nội dung, tắt các log của Intlayer trên console, và nhiều hơn nữa. Để xem danh sách đầy đủ các tham số có sẵn, hãy tham khảo [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Step>
<Step number={4} title="Tích hợp Intlayer vào cấu hình Vite của bạn">

Thêm plugin `intlayer()`:

```typescript fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [reactRouter(), intlayer()],
});
```

> Plugin Vite `intlayer()` được sử dụng để tích hợp Intlayer với Vite. Nó đảm bảo việc xây dựng các tệp khai báo nội dung và giám sát chúng trong chế độ phát triển. Nó định nghĩa các biến môi trường Intlayer trong ứng dụng Vite. Ngoài ra, nó còn cung cấp các alias để tối ưu hiệu suất.

</Step>
<Step number={5} title="Cấu hình các Route của React Router v7">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

Bắt đầu mỗi route bằng phân đoạn `/:locale?` tùy chọn:

```typescript fileName="app/routes.ts"
import { route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("/:locale?", "routes/page.tsx"), // Trang chủ đã được bản địa hóa
  route("/:locale?/about", "routes/about/page.tsx"), // Trang giới thiệu đã được bản địa hóa
] satisfies RouteConfig;
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

Để `flatRoutes` đọc tên tệp:

```typescript fileName="app/routes.ts"
import type { RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

const routes: RouteConfig = flatRoutes({
  // Bỏ qua các tệp khai báo nội dung để không bị coi là các tuyến đường
  ignoredRouteFiles: ["**/*.content.*"],
});

export default routes;
```

> Hàm `flatRoutes` từ `@react-router/fs-routes` kích hoạt định tuyến dựa trên hệ thống tệp, trong đó cấu trúc tệp trong thư mục `routes/` xác định các tuyến đường của ứng dụng của bạn. Tùy chọn `ignoredRouteFiles` đảm bảo rằng các tệp khai báo nội dung Intlayer (`.content.ts`, v.v.) không bị coi là tệp tuyến đường.

</Tab>
</Tabs>

</Step>
<Step number={6} title="Tạo các Component Layout">

Loader gốc đọc locale từ URL, và `Layout` truyền nó cho `IntlayerProvider`.

#### Layout gốc

```tsx fileName="app/root.tsx"
import { getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "react-intlayer";
import {
  data,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import type { Route } from "./+types/root";

// ... Unchanged App, links and ErrorBoundary code

export async function loader({ request }: Route.LoaderArgs) {
  const locale = getLocaleFromPath(request.url);

  if (!locale) {
    throw data("Language not supported", { status: 404 });
  }

  return { locale };
}

export function Layout({
  children,
}: { children: React.ReactNode } & Route.ComponentProps) {
  const data = useLoaderData<typeof loader>();
  const { locale } = data ?? {};

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <Meta />
        <Links />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={7} title="Khai báo Nội dung của bạn">

Khai báo văn bản của trang trong một tệp ngay bên cạnh, bằng mọi ngôn ngữ:

```tsx fileName="app/routes/page.content.ts"
import { t, type Dictionary } from "intlayer";

const pageContent = {
  key: "page",
  content: {
    title: t({
      vi: "Chào mừng bạn đến với React Router v7 + Intlayer",
      en: "Welcome to React Router v7 + Intlayer",
      es: "Bienvenido a React Router v7 + Intlayer",
      fr: "Bienvenue sur React Router v7 + Intlayer",
    }),
    description: t({
      vi: "Xây dựng các ứng dụng đa ngôn ngữ một cách dễ dàng sử dụng React Router v7 và Intlayer.",
      en: "Build multilingual applications with ease using React Router v7 and Intlayer.",
      es: "Cree aplicaciones multilingües fácilmente usando React Router v7 y Intlayer.",
      fr: "Créez des applications multilingues facilement với React Router v7 và Intlayer.",
    }),
    aboutLink: t({
      vi: "Tìm hiểu về chúng tôi",
      en: "Learn About Us",
      es: "Aprender Sobre Nosotros",
      fr: "En savoir plus sur nous",
    }),
    homeLink: t({
      vi: "Trang chủ",
      en: "Home",
      es: "Inicio",
      fr: "Accueil",
    }),
  },
} satisfies Dictionary;

export default pageContent;
```

> Khai báo nội dung có thể được định nghĩa ở bất kỳ đâu trong ứng dụng: tất cả file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` của dự án đều được đọc. Để giới hạn nơi tìm kiếm, hãy dùng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).

> Với định tuyến dựa trên hệ thống tệp, đặt tên tệp này là `app/routes/($locale)._index.content.ts`.

> Để biết thêm chi tiết, hãy tham khảo [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

- [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

</Step>
<Step number={8} title="Tạo các thành phần nhận biết ngôn ngữ">

Chọn một trong ba cách: một component nhỏ (nhẹ nhất), `localize()` (giữ nguyên kiểu của router) hoặc tùy chọn `navigation` của plugin (không cần đổi import, phù hợp với ứng dụng có sẵn).

<Tabs group="localized-link">
  <Tab label="Component" value="component">

Một component bản địa hóa đích đến bằng `localizeHref`:

```tsx fileName="app/components/localized-link.tsx"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { Link, type LinkProps } from "react-router";

export const LocalizedLink = ({ to, ...props }: LinkProps) => {
  const { locale } = useLocale();

  return <Link {...props} to={localizeHref(to, locale)} />;
};
```

- Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.

Trong code, bản địa hóa đích đến theo cùng cách. Với hook bên dưới, `navigate("/about")` sẽ đi tới `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { type NavigateOptions, type To, useNavigate } from "react-router";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: To, options?: NavigateOptions) =>
    navigate(localizeHref(to, locale), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Bọc `Link` (`react-router`) bằng `localize`: props và kiểu dữ liệu được giữ nguyên, còn các URL nội bộ được bản địa hóa theo locale hiện tại. Người dùng nói tiếng Pháp nhấp vào `/about` sẽ đến `/fr/about`.

```tsx fileName="app/components/localized-link.tsx"
import { localize } from "react-intlayer/navigation";
import { Link } from "react-router";

export const LocalizedLink = localize(Link);
```

- Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.
- Truyền `locale` để liên kết tới locale khác: `<LocalizedLink to="/about" locale="es">` trỏ tới `/es/about`.

`localize` cũng bọc các hook điều hướng. Với hook bên dưới, `navigate("/about")` sẽ đi tới `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localize } from "react-intlayer/navigation";
import { useNavigate } from "react-router";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

Tùy chọn `navigation` bản địa hóa `Link`, `NavLink`, `Navigate`, `useNavigate` (`react-router`) lúc build, chỉ trong code của bạn: import giữ nguyên và `<Link to="/about">` sẽ đi tới `/fr/about`.

```ts fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { reactRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [reactRouter(), intlayer({ navigation: reactRouterNavigation() })],
});
```

Với plugin, link sẽ theo ngôn ngữ hiện tại. Với link sang ngôn ngữ khác, như trong bộ chuyển ngôn ngữ, hãy dùng `localize()` và prop `locale` của nó (tab trước).

  </Tab>
</Tabs>

</Step>
<Step number={9} title="Sử dụng Intlayer trong các Trang của Bạn">

Đọc nội dung bằng `useIntlayer` trong component, và bằng `getIntlayer` trong `meta`. Nhờ `validatePrefix`, loader trả về 404 cho ngôn ngữ bạn không hỗ trợ, chẳng hạn `/xx`.

#### Trang Chủ Đã Được Địa Phương Hóa

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/routes/page.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/page";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/routes/($locale)._index.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/($locale)._index";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
</Tabs>

> Để tìm hiểu thêm về hook `useIntlayer`, hãy tham khảo [tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useIntlayer.md).

- [Tài liệu Hook useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useIntlayer.md)

> Nếu ứng dụng của bạn đã tồn tại, bạn có thể sử dụng [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) kết hợp với [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md) để chuyển đổi hàng nghìn component chỉ trong một giây.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)
- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

</Step>
<Step number={10} title="Tạo Thành Phần Chuyển Đổi Ngôn Ngữ">

Mỗi liên kết mở trang hiện tại bằng một ngôn ngữ khác, và `setLocale` lưu lựa chọn cho lần truy cập sau. Component đọc một tệp nội dung `locale-switcher` chỉ có một trường, `localeSwitcherLabel`:

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* Ngôn ngữ - ví dụ: FR */}
              {localeItem}
            </span>
            <span>
              {/* Ngôn ngữ theo Locale hiện tại - ví dụ: Francés với locale hiện tại được đặt là Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Ngôn ngữ theo Locale riêng của nó - ví dụ: Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Ngôn ngữ bằng tiếng Anh - ví dụ: French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            reloadDocument // Tải lại trang để áp dụng ngôn ngữ mới
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* Ngôn ngữ - ví dụ: FR */}
              {localeItem}
            </span>
            <span>
              {/* Ngôn ngữ theo Locale hiện tại - ví dụ: Francés với locale hiện tại được đặt là Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Ngôn ngữ theo Locale riêng của nó - ví dụ: Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Ngôn ngữ bằng tiếng Anh - ví dụ: French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
</Tabs>

> Để tìm hiểu thêm về hook `useLocale`, tham khảo [tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useLocale.md).

- [Tài liệu Hook useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Thêm quản lý thuộc tính HTML">

Hook này cập nhật `lang` và `dir` trên thẻ `<html>` khi ngôn ngữ thay đổi. `dir` quan trọng với các ngôn ngữ viết từ phải sang trái như tiếng Ả Rập:

```tsx fileName="app/hooks/useI18nHTMLAttributes.tsx"
import { getHTMLTextDir } from "intlayer";
import { useEffect } from "react";
import { useLocale } from "react-intlayer";

export const useI18nHTMLAttributes = () => {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale; // đặt thuộc tính lang của thẻ gốc theo locale hiện tại
    document.documentElement.dir = getHTMLTextDir(locale); // đặt thuộc tính dir của thẻ gốc theo locale hiện tại
  }, [locale]);
};
```

Gọi hook trong component `App` của `app/root.tsx`:

```tsx fileName="app/root.tsx"
import { Outlet } from "react-router";
import { useI18nHTMLAttributes } from "./hooks/useI18nHTMLAttributes";

export default function App() {
  useI18nHTMLAttributes();

  return <Outlet />;
}
```

</Step>
<Step number={12} title="Thêm middleware">

Từ v9, plugin `intlayer()` đã bao gồm một proxy. Với URL không có locale, proxy đọc cookie locale, rồi đến ngôn ngữ của trình duyệt, và chuyển hướng tới đúng ngôn ngữ. Dùng `ignore` để không đụng tới các route API. Proxy đọc locale từ URL và đặt cookie locale. Nếu không phát hiện được locale nào, nó chuyển hướng về locale mặc định.

> `react-router-serve` không chạy proxy: các URL đã bản địa hóa vẫn hoạt động, nhưng khách truy cập không được chuyển hướng. Để chuyển hướng khách truy cập cả trên production, hãy dùng bản build Nitro, vốn đã bao gồm proxy. Trên máy chủ Node.js của riêng bạn, gắn [`createIntlayerProxyHandler()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/vite-intlayer/intlayerProxy.md) từ `vite-intlayer` làm middleware và chuyển gói này sang `dependencies`.

> Để tắt proxy, đặt `routing.enableProxy` thành `false` trong `intlayer.config.ts`. Đăng ký `intlayerProxy()` riêng là tùy chọn: cách này được giữ lại để tương thích ngược và cho các cấu hình cần kiểm soát thứ tự plugin.

- [ghi chú phát hành v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/releases/v9.md)

```typescript {10,11,12} fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    reactRouter(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={13} title="Trích xuất nội dung các thành phần của bạn" isOptional={true}>

Nếu bạn có một cơ sở mã hiện có, việc chuyển đổi hàng nghìn tệp có thể tốn nhiều thời gian.

`intlayer extract` lấy văn bản ra khỏi các component và ghi một tệp `.content` bên cạnh mỗi component. Trình biên dịch làm điều tương tự ở mỗi lần build.

- [trình biên dịch](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)
- [trình trích xuất](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Các tùy chọn nằm trong mục `compiler` của `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Phần còn lại của cấu hình
  compiler: {
    /**
     * Cho biết trình biên dịch có nên được bật hay không.
     */
    enabled: true,

    /**
     * Cho biết các thành phần có nên được lưu sau khi chuyển đổi hay không. Bằng cách đó, trình biên dịch có thể được chạy chỉ một lần để chuyển đổi ứng dụng, sau đó có thể được gỡ bỏ.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Lệnh trích xuất'>

Chạy trình trích xuất để chuyển đổi các thành phần và trích xuất nội dung

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value='Trình biên dịch Babel'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

 </Tab>
 <Tab value='intlayer < 9'>

Cập nhật `vite.config.ts` của bạn để bao gồm plugin `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

Build ứng dụng của bạn để chuyển đổi các thành phần và trích xuất nội dung

```bash packageManager="npm"
npm run build # Hoặc npm run dev
```

```bash packageManager="pnpm"
pnpm run build # Or pnpm run dev
```

```bash packageManager="yarn"
yarn build # Or yarn dev
```

```bash packageManager="bun"
bun run build # Or bun run dev
```

 </Tab>
</Tabs>

</Step>

</Steps>

## Cấu hình TypeScript

Intlayer uses module augmentation to get benefits of TypeScript and make your codebase stronger. Thêm các kiểu được tạo tự động để có tự động hoàn thành và lỗi kiểu cho nội dung.

`intlayer init` làm việc này cho bạn:

```json5 fileName="tsconfig.json"
{
  // ... your existing configurations
  include: [
    // ... your existing includes
    ".intlayer/**/*.ts", // Include the auto-generated types
  ],
}
```

## Cấu hình Git

Thư mục `.intlayer` được tạo từ các tệp nội dung, vì vậy hãy để nó ngoài Git.

`intlayer init` làm việc này cho bạn:

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Tiện ích VS Code

To improve your development experience with Intlayer, you can install the official **Intlayer VS Code Extension**.

- [Cài đặt từ VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![Nhấn F12 trên useIntlayer trong Home.tsx để mở tệp nội dung home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Tiện ích này cung cấp:

- **Tự động hoàn thành** khóa dịch.
- **Phát hiện lỗi theo thời gian thực** khi thiếu bản dịch.
- **Xem trước ngay trong trình soạn thảo** nội dung đã dịch.
- **Thao tác nhanh** để tạo và cập nhật bản dịch.

Tiện ích còn trích xuất văn bản của một component, và chạy `build`, `fill` và `test` từ tab riêng. Trong các trình soạn thảo khác, [máy chủ LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md) cung cấp điều hướng và tự động hoàn thành.

- [Tiện ích VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

## Đi xa hơn

Người dịch có thể sửa văn bản ngay trong ứng dụng đang chạy, hoặc bên ngoài mã nguồn trong Intlayer Studio:

![Trình soạn thảo trực quan: một văn bản được chọn trong ứng dụng, với giá trị tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha ở bảng bên cạnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

## Tham khảo Tài liệu

- [Tài liệu Intlayer](https://intlayer.org)
- [Tài liệu React Router v7](https://reactrouter.com/)
- [useIntlayer hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useIntlayer.md)
- [useLocale hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useLocale.md)
- [Khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)
- [Cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

Ứng dụng React Router v7 của bạn giờ có một URL cho mỗi ngôn ngữ, nội dung có kiểu và bộ chuyển đổi ngôn ngữ.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng React Router v7?">

React Router v7 không cung cấp lớp thông báo nào, vì vậy bạn kết hợp nó với một thư viện i18n:

- **`react-i18next`**: Trưởng thành, nhưng mặc định không có kiểu và tải nguyên cả namespace. Các namespace JSON được tải lúc runtime, kèm một bộ phát hiện locale riêng phải nối vào router.
- **`react-intl`**: Bundle nhẹ hơn và có kiểu một phần, nhưng catalog vẫn tập trung. Chúng dùng thông điệp ICU với một bước trích xuất.
- **`Intlayer`**: nội dung đặt cạnh từng component hoặc [tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md), biên dịch lúc build, có key được định kiểu, routing bản địa hóa, sitemap, dịch bằng AI, trình chỉnh sửa trực quan và Intlayer Studio.

Xem [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md).

- [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)

</Question>
<Question title="i18n làm tăng kích thước bundle React Router của tôi bao nhiêu?">

Trên TanStack Start, thư viện nặng 4,8 KB khi nén gzip, so với 13,0 KB của `use-intl` và 20,0 KB của `react-i18next` ([benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)). Con số đó nhỏ hơn nhiều so với cấu hình dựa trên namespace: markup render phía máy chủ lấy nội dung ngay trên máy chủ, còn key và ngôn ngữ không dùng bị loại bỏ. Phần còn lại là văn bản của bạn: tải từng ngôn ngữ một với [dictionary động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md), và loại bỏ các trường không dùng bằng tùy chọn `purge` ([tối ưu bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)).

- [Từ điển động: collection và biến thể](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [Benchmark thư viện i18n: bundle và hiệu năng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)

</Question>
<Question title="Tôi có thể di chuyển từ react-i18next hoặc react-intl mà không cần viết lại component không?">

Có. Các [adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) cung cấp cùng API với `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` và `Lingui`, nhưng đọc dictionary của Intlayer. Component của bạn giữ nguyên. Để chuyển dần sang `useIntlayer`, hãy làm theo các [hướng dẫn di chuyển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration.md). Chỉ các import thay đổi.

- [hướng dẫn di chuyển react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_react-i18next_to_intlayer.md)
- [Chuyển từ i18next sang Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md)
- [Adapter tương thích Intlayer cho các thư viện i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Trỏ một [quy tắc nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) tới các tệp JSON hoặc gettext PO của bạn, Intlayer sẽ đọc và ghi chúng tại chỗ. Ở v9, hãy dùng plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) và [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md). Các tệp `.content` cũng có thể được tách [theo ngôn ngữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md). Với plugin sync JSON, các file `/messages/{locale}/{namespace}.json` của bạn vẫn là nguồn dữ liệu gốc, theo cả hai chiều.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md) lấy văn bản ra khỏi component và ghi một tệp `.content` bên cạnh mỗi component. Bạn xem lại một diff thay vì chép từng chuỗi vào catalog. Bước 13 của hướng dẫn này trình bày chi tiết.

[Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) làm điều tương tự ở mỗi lần build. Nó quét mã nguồn JSX, TSX, Vue và Svelte sau mỗi thay đổi, tạo từ điển và đồng bộ qua hot module replacement, nên không có key nào phải duy trì thủ công.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

Văn bản chỉ tồn tại lúc runtime, như thông báo từ API, vẫn phải được khai báo. Compiler cũng phải phân biệt văn bản người dùng nhìn thấy với logic như `className="active"` hay mã trạng thái, nên codebase lớn cần thêm một số annotation. [Lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md) tránh được điều này vì bạn là người duyệt kết quả.

- [Lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

</Question>
<Question title="Có những công cụ editor và AI agent nào có sẵn?">

Năm công cụ, tất cả đều là tùy chọn:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)**: nhảy từ khóa `useIntlayer` đến tệp nội dung khai báo nó, trích xuất nội dung từ component, và chạy build, fill, test, push và pull từ command palette hoặc tab Intlayer.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**: trải nghiệm tương tự trong bất kỳ trình soạn thảo nào hỗ trợ LSP, với go to definition, xem trước giá trị bản dịch khi hover, tự động hoàn thành khóa, và cảnh báo khi khóa chưa được khai báo. Hỗ trợ cả các lệnh gọi `i18next`, `react-i18next`, `next-intl` và `use-intl`. Nó còn hỗ trợ tìm mọi tham chiếu, rất hữu ích trong lúc chuyển đổi.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)**: cung cấp tài liệu và CLI Intlayer cho Cursor, VS Code, Claude Desktop, Claude Code và ChatGPT. Nhờ đó trợ lý trả lời dựa trên tài liệu hiện hành thay vì đoán, và có thể tự chạy các lệnh như `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**: các kỹ năng chuyên biệt như `intlayer-config`, `intlayer-cli` và `intlayer-content`. Ngoài ra còn có một skill cho mỗi framework, giúp agent hiểu cấu hình routing của bạn và các loại content node.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)**: quy tắc `no-raw-text` phát hiện các chuỗi chưa được bản địa hóa. Các quy tắc khác kiểm tra key từ điển tĩnh và nội dung không dùng đến.

</Question>
<Question title="Làm cách nào để thêm phân đoạn locale vào các tuyến đường?">

Bắt đầu route bằng `/:locale?`, hoặc đặt tên tệp là `($locale).about.tsx` với định tuyến dựa trên hệ thống tệp (bước 5). Trong loader, `validatePrefix` cho phép bạn trả về 404 cho ngôn ngữ không được hỗ trợ (bước 9). `getLocalizedUrl` viết lại mọi đường dẫn sang ngôn ngữ đích, còn 404 ngăn việc render một trang trùng lặp.

</Question>
<Question title="Tôi có bắt buộc phải đưa locale vào URL không?">

Không. `routing.mode` chấp nhận `"prefix-no-default"` (mặc định: `/about` và `/fr/about`), `"prefix-all"`, `"no-prefix"` và `"search-params"`. Mỗi ngôn ngữ cũng có thể có [domain riêng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/custom_domains.md). Trong mọi trường hợp, `getMultilingualUrls` tạo các liên kết `hreflang`. Xem [cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md). `prefix-all` cho `/en/about`, `search-params` cho `/about?locale=fr`, còn `no-prefix` xác định ngôn ngữ từ cookie, header hoặc domain. `routing.domains` ánh xạ một ngôn ngữ tới domain của nó. Ở mọi chế độ, locale đều được lưu trong cookie.

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Question>
<Question title="Tính năng này có hoạt động trong chế độ framework của React Router với SSR và loaders không?">

Có. Nội dung nằm trong HTML do máy chủ gửi về. Trong loader hoặc action, truyền `params.locale` cho `getIntlayer`, như `meta` làm ở bước 9. Khi điều hướng phía client, `LocalizedLink` giữ nguyên ngôn ngữ. Locale đang dùng có sẵn trong loader và action, nên dữ liệu máy chủ được bản địa hóa cùng lượt với trang, và điều hướng phía client giữ nguyên locale mà không tải lại toàn bộ.

</Question>
<Question title="Làm cách nào để thêm thẻ hreflang cho SEO?">

Tạo các URL bằng `getMultilingualUrls`, và trả về chúng từ hàm `meta` của route kèm một mục `x-default`. Với sitemap, `generateSitemap` ghi cùng các liên kết đó. Khai báo route của nó bằng `route("/sitemap.xml", "routes/sitemap.ts")`.

</Question>
<Question title="Làm cách nào để tạo bộ chuyển đổi ngôn ngữ giữ nguyên trang hiện tại?">

Bỏ locale khỏi đường dẫn hiện tại bằng `getPathWithoutLocale`, rồi truyền đường dẫn cho `getLocalizedUrl` (bước 10). Để giữ query string, thêm `search` từ `useLocation` vào đường dẫn. Để giữ vị trí cuộn, thêm `preventScrollReset` vào `Link`. Người dùng ở lại đúng trang đó thay vì bị đưa về trang chủ. `useLocale` trả về locale hiện tại và các locale có sẵn.

</Question>
<Question title="Làm cách nào tôi có thể dịch ứng dụng tự động bằng AI?">

Chạy [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md). Lệnh này dịch nội dung còn thiếu bằng nhà cung cấp AI và API key của chính bạn. Trong [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md), thêm `--git-diff` để chỉ dịch những gì đã thay đổi trên branch.

- [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)
- [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md)

</Question>
<Question title="Intlayer có hỗ trợ dạng số nhiều, giới tính và rich text không?">

Có: [dạng số nhiều (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md), [nội dung dựa trên giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md), điều kiện, [chèn (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md), và [định dạng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md) cho số, ngày tháng và tiền tệ.

- [dạng số nhiều (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md)
- [nội dung dựa trên giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md)
- [chèn (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md)
- [định dạng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md)

</Question>
<Question title="Làm thế nào người dịch có thể chỉnh sửa nội dung mà không cần chạm vào mã nguồn?">

Trong [trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), họ nhấp vào một văn bản của ứng dụng đang chạy, và thay đổi được ghi vào tệp nội dung của bạn. Trong [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md), nội dung được quản lý bên ngoài code, và [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md) cập nhật ứng dụng mà không cần deploy. Bạn có thể tự host trình chỉnh sửa trực quan trên hạ tầng của mình.

- [Trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Question>
<Question title="Chi phí của trình chỉnh sửa trực quan là bao nhiêu? Nó có dư thừa nếu tôi không cần đến không?">

[Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) có **chi phí bằng không** đối với ứng dụng của bạn nếu không được thiết lập. Logic bổ sung chỉ được tải nếu được bật rõ ràng và khi cần thiết.

- [Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)

Ngay cả khi được bật, chi phí cũng cực kỳ nhẹ (+5 KB, chỉ tải động khi được kích hoạt) vì phần lớn logic được xử lý bởi trình chỉnh sửa máy chủ trên [studio.intlayer.org](https://studio.intlayer.org) hoặc thông qua gói `intlayer-editor`. Nếu bạn chỉ cần một giải pháp dịch thuật đơn giản mà không cần chỉnh sửa trực quan, Intlayer sẽ không tạo ra bất kỳ tải phụ nào cho ứng dụng của bạn.

</Question>
<Question title="Intlayer có phải là mã nguồn mở và miễn phí không?">

Có, theo giấy phép Apache 2.0, bao gồm cả dự án thương mại. Điều này áp dụng cho thư viện, CLI, compiler và trình soạn thảo trực quan. Intlayer Studio bản hosted là dịch vụ trả phí tùy chọn, và bạn có thể [tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [tự lưu trữ (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>

</FAQ>
