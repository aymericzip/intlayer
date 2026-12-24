---
createdAt: 2025-03-25
updatedAt: 2026-12-23
priority: 9
title: "i18n TanStack Start + Solid (1 & 2): hướng dẫn dịch đầy đủ"
description: "Thiết lập Intlayer trong TanStack Start với Solid: tham số locale trong route, nội dung dịch có tính phản ứng, metadata head bản địa hóa và hreflang."
keywords:
  - Đa ngôn ngữ
  - Tài liệu
  - Intlayer
  - Tanstack Start
  - Solid
  - i18n
  - TypeScript
  - Điều hướng theo ngôn ngữ
slugs:
  - doc
  - environment
  - tanstack-start
  - solid
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-solid-template
applicationShowcase: https://tanstack-start-solid.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Trả về mã trạng thái 404 thực sự cho các tiền tố và đường dẫn không xác định. Dùng content rules thay vì `contentDir` và `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Đọc metadata bằng `await getIntlayer`, thay cho `getIntlayerAsync` đã deprecated. Dùng `localize` cho link và điều hướng đã bản địa hóa"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Thêm tab Solid 2 / Solid 1 vào các ví dụ code"
  - version: 9.8.2
    date: 2026-11-18
    changes: "Bổ sung tài liệu hỗ trợ Solid 1 và Solid 2. Giữ nguyên đích tương đối và reducer của params trong LocalizedLink, bỏ qua các cú nhấp có phím bổ trợ trong bộ chuyển ngôn ngữ"
  - version: 9.4.0
    date: 2026-08-25
    changes: "So sánh phân giải tĩnh, động và động có cache cho từ điển metadata trong hàm head của route"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Cập nhật cách sử dụng API useIntlayer của Solid sang truy cập thuộc tính trực tiếp"
  - version: 8.5.1
    date: 2026-03-25
    changes: "Đã thêm cho Tanstack Start Solid.js"
author: aymericzip
---

# Dịch website Tanstack Start + Solid.js của bạn bằng Intlayer

## Mục lục

<TOC/>

Thêm Intlayer vào ứng dụng TanStack Start + Solid.js: mỗi ngôn ngữ một URL (`/about`, `/fr/about`), trang và metadata được dịch, bộ chuyển ngôn ngữ và sitemap đã bản địa hóa. Nội dung được định kiểu bằng TypeScript.

## Tại sao Intlayer thay thế các lựa chọn thay thế?

Intlayer khác `react-i18next` và `i18next` ở điểm nào:

<AccordionGroup>
<Accordion header="Phạm vi bảo hiểm đầy đủ của TanStack Start">

Intlayer được tối ưu hóa để hoạt động hoàn hảo với TanStack Start và Solid bằng cách cung cấp **định tuyến đa ngôn ngữ**, **sơ đồ trang web** và tất cả các tính năng cần thiết để mở rộng quy mô quốc tế hóa (i18n).

</Accordion>
<Accordion header="Kích thước bundle">

Một trang chỉ tải nội dung mà các component của nó dùng, không tải cả tệp JSON. Nhờ đó kích thước bundle và trang của bạn giảm xuống. Trong [benchmark Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md), `solid-i18next` nặng hơn `solid-intlayer` khoảng 3,5×, còn `@tolgee/web` nặng hơn khoảng 3,0×.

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

## Hướng dẫn từng bước thiết lập Intlayer trong ứng dụng Tanstack Start

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="Giải pháp i18n tốt nhất cho Tanstack Start? Khám phá Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-solid-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cách đa ngôn ngữ hóa ứng dụng của bạn bằng Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Bản demo" value="demo">

<iframe
  src="https://tanstack-start-solid.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Bản demo - intlayer-tanstack-start-solid-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Xem [Mẫu ứng dụng](https://github.com/aymericzip/intlayer-tanstack-start-solid-template) trên GitHub.

Bắt đầu từ một ứng dụng TanStack Start có sẵn, hoặc tạo ứng dụng mới theo [hướng dẫn bắt đầu nhanh của TanStack Start](https://tanstack.com/start/latest/docs/framework/solid/quick-start). Với Solid 2, TanStack Start được phát hành dưới tag `rc`: hãy cài đặt `@tanstack/solid-start@rc` và `@tanstack/solid-router@rc`.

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
- thêm plugin `intlayer()` vào `vite.config.ts` và ngăn TanStack Router coi các tệp `.content` là route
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
npm install intlayer solid-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer solid-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer solid-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer solid-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  Gói cốt lõi cung cấp các công cụ đa ngôn ngữ để quản lý cấu hình, bản dịch, [khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md), chuyển đổi mã và [các lệnh CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md).

- **solid-intlayer**
  Gói tích hợp Intlayer vào ứng dụng Solid. Nó cung cấp các context provider và hook cho đa ngôn ngữ trong Solid.

> `solid-intlayer` hỗ trợ cả Solid 1.9 và Solid 2 với cùng một package và cùng một API. Nó phát hiện phiên bản `solid-js` đã cài đặt khi runtime, và plugin Vite của Solid biên dịch các component của nó bằng chính runtime Solid của ứng dụng (thông qua điều kiện export `solid`). Không cần cấu hình gì.

- **vite-intlayer**
  Bao gồm plugin Vite để tích hợp Intlayer với [Vite bundler](https://vite.dev/guide/why.html#why-bundle-for-production), cũng như middleware để phát hiện ngôn ngữ ưa thích của người dùng, quản lý cookie và xử lý chuyển hướng URL.

</Step>
<Step number={3} title="Cấu hình dự án của bạn">

### Kiến trúc

Trong kiến trúc này, tất cả các tuyến đường được bản địa hóa đều được lồng dưới đoạn tuyến đường `{-$locale}` trong Solid. Cách tiếp cận này đảm bảo mỗi ngôn ngữ có một URL chuyên dụng đồng thời cho phép tự động thêm tiền tố ngôn ngữ, xác thực và tối ưu hóa SEO.

```bash
.
├── src
│   ├── components
│   │   ├── Header.content.ts
│   │   ├── Header.tsx
│   │   ├── LocaleSwitcher.content.ts
│   │   ├── LocaleSwitcher.tsx
│   │   └── LocalizedLink.tsx
│   ├── contents
│   │   └── page.content.ts
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
│   │   │   ├── $.tsx                 # Catch-all: 404 for unknown paths
│   │   │   ├── 404.content.ts
│   │   │   ├── 404.tsx
│   │   │   ├── about.content.ts
│   │   │   ├── about.tsx
│   │   │   ├── index.content.tsx
│   │   │   ├── index.tsx
│   │   │   └── route.tsx             # Locale layout & prefix validation
│   │   ├── __root.tsx                # Root route with IntlayerProvider
│   │   └── sitemap[.]xml.ts
│   ├── router.tsx
│   └── styles.css
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Cấu hình

Khai báo các ngôn ngữ của ứng dụng:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

import { Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

> Thông qua tệp cấu hình này, bạn có thể cấu hình các URL đa ngôn ngữ, chuyển hướng middleware, tên cookie, vị trí và phần mở rộng của các khai báo nội dung, tắt log của Intlayer trong console, v.v. Để biết danh sách đầy đủ các tham số khả dụng, hãy tham khảo [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Step>
<Step number={4} title="Tích hợp Intlayer vào cấu hình Vite">

Thêm plugin intlayer vào cấu hình của bạn:

```typescript fileName="vite.config.ts"
import { intlayer } from "vite-intlayer";
import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import solidPlugin from "@solidjs/vite-plugin"; // Solid 1: vite-plugin-solid

export default defineConfig({
  plugins: [
    devtools(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    solidPlugin({ ssr: true }),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> Plugin Vite `intlayer()` được sử dụng để tích hợp Intlayer với Vite. Nó đảm bảo việc xây dựng các tệp khai báo nội dung và theo dõi chúng trong chế độ phát triển. Nó định nghĩa các biến môi trường Intlayer trong ứng dụng Vite. Ngoài ra, nó cung cấp các alias để giảm chi phí hiệu năng.

</Step>
<Step number={5} title="Tạo Root Layout">

`useParams` đọc locale từ URL, giá trị này đặt `lang` và `dir` trên `<html>` và được truyền cho `IntlayerProvider`:

<Tabs group="solid-version">
<Tab label="Solid 2" value="solid-2">

```tsx fileName="src/routes/__root.tsx"
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  getRouteApi,
} from "@tanstack/solid-router";
import { Loading, type ParentComponent } from "solid-js";
import { IntlayerProvider } from "solid-intlayer";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";

const localeRoute = getRouteApi("/{-$locale}");

const RootComponent: ParentComponent = (props) => {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params()?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>
          <Loading>{props.children}</Loading>
        </IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
};

export const Route = createRootRouteWithContext()({
  shellComponent: RootComponent,
});
```

> Trên Solid 2, `<HeadContent />` cũng render script hydration, và `<Loading>` thay thế `<Suspense>`.

</Tab>
<Tab label="Solid 1" value="solid-1">

```tsx fileName="src/routes/__root.tsx"
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  getRouteApi,
} from "@tanstack/solid-router";
import { HydrationScript } from "solid-js/web";
import { Suspense, type ParentComponent } from "solid-js";
import { IntlayerProvider } from "solid-intlayer";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";

const localeRoute = getRouteApi("/{-$locale}");

const RootComponent: ParentComponent = (props) => {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params()?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HydrationScript />
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>
          <Suspense>{props.children}</Suspense>
        </IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
};

export const Route = createRootRouteWithContext()({
  shellComponent: RootComponent,
});
```

</Tab>
</Tabs>

</Step>
<Step number={6} title="Tạo Locale Layout">

Tạo một layout để xử lý tiền tố ngôn ngữ và thực hiện kiểm tra tính hợp lệ. Layout này sẽ đảm bảo chỉ các ngôn ngữ hợp lệ mới được xử lý.

> Bước này là tùy chọn nếu bạn không cần kiểm tra tiền tố ngôn ngữ ở cấp độ route.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/solid-router";
import { validatePrefix } from "intlayer";

export const Route = createFileRoute("/{-$locale}")({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Không phải locale đã khai báo (`/xx`, `/concept`): trả về 404 tại chỗ, không chuyển hướng
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
});
```

> Ở đây, `{-$locale}` là một tham số route động được thay thế bằng ngôn ngữ hiện tại. Ký hiệu này làm cho slot trở thành tùy chọn, cho phép nó hoạt động với các chế độ điều hướng như `'prefix-no-default'`, v.v.

> Hãy lưu ý rằng slot này có thể gây ra sự cố nếu bạn sử dụng nhiều phần động trong cùng một route (ví dụ: `/{-$locale}/other-path/$anotherDynamicPath/...`).
> Đối với chế độ `'prefix-all'`, bạn có thể thích chuyển slot thành `$locale`.
> Đối với chế độ `'no-prefix'` hoặc `'search-params'`, bạn có thể xóa hoàn toàn slot này.

</Step>
<Step number={7} title="Khai báo nội dung của bạn">

Tạo và quản lý các khai báo nội dung để lưu trữ bản dịch:

```tsx fileName="src/contents/page.content.ts"
import type { Dictionary } from "intlayer";

import { t } from "intlayer";

const appContent = {
  content: {
    links: {
      about: t({
        en: "About",
        es: "Acerca de",
        fr: "À propos",
      }),
      home: t({
        en: "Home",
        es: "Inicio",
        fr: "Accueil",
      }),
    },
    meta: {
      title: t({
        en: "Welcome to Intlayer + TanStack Router",
        es: "Bienvenido a Intlayer + TanStack Router",
        fr: "Bienvenue à Intlayer + TanStack Router",
      }),
      description: t({
        en: "This is an example of using Intlayer with TanStack Router",
        es: "Este es un ejemplo de uso de Intlayer con TanStack Router",
        fr: "Ceci est un exemple d'utilisation d'Intlayer avec TanStack Router",
      }),
    },
  },
  key: "app",
} satisfies Dictionary;

export default appContent;
```

> Khai báo nội dung có thể được định nghĩa ở bất kỳ đâu trong ứng dụng: tất cả file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` của dự án đều được đọc. Để giới hạn nơi tìm kiếm, hãy dùng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).

> Để biết thêm chi tiết, hãy tham khảo [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

- [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

</Step>
<Step number={8} title="Sử dụng các Component và Hook theo ngôn ngữ">

Chọn một trong ba cách: một component nhỏ (nhẹ nhất), `localize()` (giữ nguyên kiểu của router) hoặc tùy chọn `navigation` của plugin (không cần đổi import, phù hợp với ứng dụng có sẵn).

<Tabs group="localized-link">
  <Tab label="Component" value="component">

Một component thêm segment `{-$locale}` và đặt tham số `locale`:

```tsx fileName="src/components/LocalizedLink.tsx"
import { Link, type LinkComponentProps } from "@tanstack/solid-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "solid-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = (props: LocalizedLinkProps) => {
  const { locale } = useLocale();
  const localePrefix = () => getPrefix(props.locale ?? locale()).localePrefix;

  return (
    <Link
      {...props}
      to={`/{-$locale}${props.to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix() } as LinkComponentProps["params"]}
    />
  );
};
```

Trong code, bản địa hóa đích đến theo cùng cách. Với hook bên dưới, `navigate({ to: "/about" })` sẽ đi tới `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/solid-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "solid-intlayer";

type LocalizedNavigateOptions = Omit<NavigateOptions, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale: currentLocale } = useLocale();

  return ({ to, locale, ...options }: LocalizedNavigateOptions) =>
    navigate({
      ...options,
      to: `/{-$locale}${to}` as NavigateOptions["to"],
      params: {
        locale: getPrefix(locale ?? currentLocale()).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Bọc `Link` và `navigate` của TanStack Router bằng `localize` để chúng điều hướng theo locale hiện tại:

```tsx fileName="src/components/LocalizedLink.tsx"
import { Link } from "@tanstack/solid-router";
import { localize } from "solid-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/solid-router";
import { localize } from "solid-intlayer/navigation";

export const useLocalizedNavigate = localize(useNavigate);
```

`localize` giữ nguyên kiểu của TanStack, và `prefix` cho phép `to` nhận các route của bạn có hoặc không có segment `{-$locale}`: cả `to="/about"` và `to="/{-$locale}/about"` đều được gợi ý, còn một route không tồn tại sẽ gây lỗi kiểu. Intlayer thêm prefix và đặt tham số `locale`: `/fr/about` với tiếng Pháp, `/about` với locale mặc định.

`useLocalizedNavigate` giữ nguyên kiểu của TanStack: hãy viết route kèm segment của nó, `navigate({ to: "/{-$locale}/about" })`, và Intlayer sẽ đặt tham số `locale`.

- Truyền `locale` để liên kết tới locale khác: `<LocalizedLink to="/about" locale="es" />` trỏ tới `/es/about`.
- Một đường dẫn tính lúc runtime, như `to={pathWithoutLocale()}` của bộ chuyển ngôn ngữ, vẫn được chấp nhận và bản địa hóa.
- `prefix` là segment chứa locale trong các route của bạn: `"$locale"` với segment bắt buộc (chế độ `prefix-all`). Ở chế độ `no-prefix` và `search-params`, nó bị bỏ qua: đường dẫn được giữ nguyên, và `search-params` thêm `?locale=`.
- Với `prefix`, `params` và `search` không được kiểm tra theo đích đến. Để giữ các kiểm tra của TanStack, hãy dùng `localize(Link)` không có `prefix` và viết pattern của route: `to="/{-$locale}/about"`.
- Đích đến tương đối (`.`, `..`), các trang khác và file được giữ nguyên.

  </Tab>
  <Tab label="Plugin" value="plugin">

Tùy chọn `navigation` bản địa hóa `Link`, `Navigate`, `useNavigate` (`@tanstack/solid-router`) lúc build, chỉ trong code của bạn: import giữ nguyên và `<Link to="/{-$locale}/about">` sẽ đi tới `/fr/about`.

```ts fileName="vite.config.ts"
import solidPlugin from "@solidjs/vite-plugin";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    tanstackStart(),
    solidPlugin({ ssr: true }),
    intlayer({
      navigation: tanstackRouterNavigation({
        framework: "solid",
        prefix: "{-$locale}",
      }),
    }),
  ],
});
```

`prefix` là segment chứa locale trong các route của bạn: `{-$locale}` trong hướng dẫn này, `$locale` với segment bắt buộc (chế độ `prefix-all`). Khi khởi động, Intlayer sẽ cảnh báo nếu các route của bạn không khớp với nó hoặc với `routing.mode` của bạn.

Với plugin, link sẽ theo ngôn ngữ hiện tại. Với link sang ngôn ngữ khác, như trong bộ chuyển ngôn ngữ, hãy dùng `localize()` và prop `locale` của nó (tab trước).

  </Tab>
</Tabs>

#### Tôi nên chọn cách tiếp cận nào?

|                | Component                       | `localize()`                                                                    | Plugin                               |
| -------------- | ------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------ |
| Trọng lượng    | nhẹ nhất                        | overhead runtime nhỏ, bundle lớn hơn một chút                                   | runtime nhẹ, gắn vào lúc build       |
| Type safety    | chặt chẽ đúng như kiểu bạn viết | route được kiểm tra, `params` và `search` không được kiểm tra khi dùng `prefix` | bắt buộc `{-$locale}` trong mọi `to` |
| Tùy biến       | toàn phần, code thuộc về bạn    | qua một mapper                                                                  | chỉ các tùy chọn preset              |
| Import cần đổi | mọi `Link` và `useNavigate`     | mọi `Link` và `useNavigate`                                                     | không có                             |
| Phù hợp cho    | kiểm soát hoàn toàn             | code gọn với kiểu của TanStack                                                  | migrate một codebase có sẵn          |

</Step>
<Step number={9} title="Sử dụng Intlayer trong các trang của bạn">

> Hãy dùng **`useIntlayer`** theo mặc định: đây là cách được khuyến nghị để đọc nội dung bên trong component, và trình biên dịch sẽ phân giải nó về đúng locale đang được render. Chỉ dùng `getIntlayer` bên ngoài cây Solid: `head` của route, loader và server function.

Truy cập các từ điển nội dung của bạn trong toàn bộ ứng dụng:

#### Trang chủ đa ngôn ngữ

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/solid-router";
import { useIntlayer } from "solid-intlayer";
import { LocalizedLink } from "@/components/LocalizedLink";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");

  return (
    <main>
      <h1>{content.meta.title}</h1>
      <p>{content.meta.description}</p>
      <div>
        <LocalizedLink to="/">{content.links.home}</LocalizedLink>
        <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
      </div>
    </main>
  );
}
```

> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> In Solid, `useIntlayer` returns reactive content (e.g., `content`). You can access its properties directly.
>
> Để tìm hiểu thêm về hook `useIntlayer`, hãy tham khảo [tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useIntlayer.md).

- [Tài liệu Hook useIntlayer | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="Tạo Component Chuyển đổi Ngôn ngữ">

Tạo một component để cho phép người dùng thay đổi ngôn ngữ:

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { useLocation } from "@tanstack/solid-router";
import { getLocaleName, getPathWithoutLocale } from "intlayer";
import { For } from "solid-js";
import { useLocale } from "solid-intlayer";
import { LocalizedLink } from "./LocalizedLink";

export const LocaleSwitcher = () => {
  const location = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = () => getPathWithoutLocale(location().pathname);

  return (
    <div class="flex flex-row gap-2">
      <For each={availableLocales}>
        {(localeEl) => (
          <LocalizedLink
            aria-current={localeEl === locale() ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale()}
          >
            {getLocaleName(localeEl)}
          </LocalizedLink>
        )}
      </For>
    </div>
  );
};

export default LocaleSwitcher;
```

> Trong các tệp Solid, `locale` từ `useLocale` là một **signal accessor**. Sử dụng `locale()` (với dấu ngoặc đơn) để đọc giá trị hiện tại của nó một cách phản ứng.
>
> Để tìm hiểu thêm về hook `useLocale`, hãy tham khảo [tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useLocale.md).

- [Tài liệu Hook useLocale | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useLocale.md)

</Step>
<Step number={11} title="Quản lý các thuộc tính HTML">

Như ở bước 5, component gốc đọc locale từ URL và đặt `lang`, `dir` trên `<html>`, cả ở server lẫn client:

```tsx fileName="src/routes/__root.tsx"
const RootComponent: ParentComponent = (props) => {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params()?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
};
```

</Step>
<Step number={12} title="Thêm Middleware">

Từ v9, plugin `intlayer()` đã bao gồm một proxy. Với URL không có locale, proxy đọc cookie locale, rồi đến ngôn ngữ của trình duyệt, và chuyển hướng tới đúng ngôn ngữ. Dùng `ignore` để không đụng tới các route API. Proxy đọc locale từ URL và đặt cookie locale. Nếu không phát hiện được locale nào, nó chuyển hướng về locale mặc định.

> Lưu ý rằng để sử dụng `intlayerProxy` trong môi trường production, bạn cần chuyển gói `vite-intlayer` từ `devDependencies` sang `dependencies`.

> Để tắt proxy, đặt `routing.enableProxy` thành `false` trong `intlayer.config.ts`. Đăng ký `intlayerProxy()` riêng là tùy chọn: cách này được giữ lại để tương thích ngược và cho các cấu hình cần kiểm soát thứ tự plugin.

- [ghi chú phát hành v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import solid from "@solidjs/vite-plugin"; // Solid 1: vite-plugin-solid
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    solid({ ssr: true }),
  ],
});
```

</Step>
<Step number={13} title="Đa ngôn ngữ hóa Metadata của bạn">

<Tabs>

<Tab label="Phân giải tĩnh" value="static">

`getIntlayer` phân giải đồng bộ trên từ điển **đã gộp**, tức từ điển chứa mọi locale đã khai báo. `head` vẫn đồng bộ và không phải await gì cả, nhưng toàn bộ từ điển đa ngữ bị kéo vào chunk của route gửi tới trình duyệt.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/solid-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  head: ({ params }) => {
    const { locale = defaultLocale } = params;
    const path = "/"; // The path for this route

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // Canonical link: Points to the current localized page
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Tell Google about all localized versions
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: For users in unmatched languages
        // Define the default fallback locale (usually your primary language)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: metaContent.meta.title },
        { name: "description", content: metaContent.meta.description },
      ],
    };
  },
});
```

Phù hợp nhất với từ điển metadata nhỏ, ít locale, hoặc khi đang làm nguyên mẫu.

</Tab>

<Tab label="Phân giải động" value="dynamic">

Khi dùng với `await`, `getIntlayer` (có sẵn từ **v9.11**) nạp chunk theo từng locale của từ điển thay vì từ điển đã gộp, khi `importMode` của nó là `dynamic` hoặc `fetch`. Nhờ vậy một trang chỉ gửi đúng locale mà nó render.

Giải quyết từ điển trong `loader` tuyến đường và đọc lại từ `loaderData` trong `head`. Loaders của các tuyến đường khớp chạy song song, và `staleTime: Infinity` cho TanStack Router biết rằng kết quả không bao giờ cũ, vì vậy phần theo ngôn ngữ được giải quyết một lần và được phục vụ từ bộ nhớ cache của router sau đó, để `head` đồng bộ.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/solid-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // Resolved in parallel with the other matched routes, off the head critical path
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // The dictionary never changes for a given locale: resolve the chunk once
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // The path for this route

    return {
      links: [
        // Canonical link: Points to the current localized page
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Tell Google about all localized versions
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: For users in unmatched languages
        // Define the default fallback locale (usually your primary language)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: loaderData?.metaContent.meta.title },
        {
          name: "description",
          content: loaderData?.metaContent.meta.description,
        },
      ],
    };
  },
});
```

> `head` có thể được gọi trước khi loader hoàn tất, nên `loaderData` được định kiểu là có thể `undefined`. Hãy giữ optional chaining, hoặc trả về một tiêu đề dự phòng.

Bạn giữ phần theo ngôn ngữ mà không phải trả giá của nó trên đường dẫn quan trọng của head. Giá là trải nghiệm nhà phát triển: nội dung phải được luồng rõ ràng từ loader đến `head` thông qua `loaderData`.

> Tại sao không `await getIntlayer` trực tiếp trong `head`? `head` chạy lại mỗi lần khớp route nên phát sinh thêm yêu cầu, và nó nạp chunk trên critical path của quá trình render tài liệu, làm giảm **LCP**.

</Tab>

</Tabs>

#### Nên chọn cách phân giải nào?

|                        | Phân giải tĩnh             | Phân giải động                              |
| ---------------------- | -------------------------- | ------------------------------------------- |
| API                    | `getIntlayer`              | `await getIntlayer` trong `loader` (v9.11+) |
| Chữ ký của `head`      | đồng bộ                    | đồng bộ, đọc `loaderData`                   |
| Locale được gửi đi     | mọi locale đã khai báo     | chỉ locale được yêu cầu                     |
| Điều hướng phía client | không có gì phải phân giải | phục vụ từ cache của router                 |
| Trải nghiệm phát triển | đơn giản nhất              | nội dung truyền qua `loaderData`            |

</Step>
<Step number={14} title="Lấy ngôn ngữ trong các server action của bạn">

Trong server function và API endpoint, `getLocale` của `intlayer` đọc locale của request.

Dưới đây là một ví dụ sử dụng các hàm server của TanStack Start:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/solid-start";
import { getRequestHeader } from "@tanstack/solid-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // Lấy cookie từ request (mặc định: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // Lấy header từ request (mặc định: 'x-intlayer-locale')
    // Dự phòng bằng cách thương lượng Accept-Language
    getHeader: (name) => getRequestHeader(name),
  });

  // Lấy một số nội dung bằng getIntlayer()
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="Quản lý các trang không tìm thấy (404)" isOptional={true}>

Khi một người dùng truy cập vào một trang không tồn tại, bạn có thể hiển thị một trang không tìm thấy tùy chỉnh và tiền tố ngôn ngữ có thể ảnh hưởng đến cách trang không tìm thấy được kích hoạt.

#### Hiểu về cách xử lý 404 của TanStack Router với tiền tố ngôn ngữ

Route bản địa hóa cần ba thành phần:

1. **Route 404 chuyên dụng**: Một route cụ thể để hiển thị giao diện 404
2. **Kiểm tra cấp độ route**: Xác thực các tiền tố locale và trả về 404 cho các tiền tố không xác định
3. **Catch-all route**: Bắt bất kỳ đường dẫn nào không khớp bên trong phần ngôn ngữ

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/solid-router";

// Việc này tạo ra một route /[locale]/404 chuyên dụng
// Nó được sử dụng như một route trực tiếp và được import như một component trong các tệp khác
export const Route = createFileRoute("/{-$locale}/404")({
  component: NotFoundComponent,
});

// Được export riêng để `route.tsx` có thể dùng làm `notFoundComponent`
export function NotFoundComponent() {
  return (
    <div>
      <h1>404</h1>
    </div>
  );
}
```

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/solid-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad chạy trước khi route render (cả ở server và client)
  // Đây là nơi lý tưởng để kiểm tra tiền tố ngôn ngữ
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Không phải locale đã khai báo (`/xx`, `/concept`): trả về 404 tại chỗ, không chuyển hướng
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent được gọi khi một route con không tồn tại
  // ví dụ: /en/trang-khong-ton-tai sẽ kích hoạt điều này bên trong layout /en
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/solid-router";

// Route $ (splat/catch-all) khớp với bất kỳ đường dẫn nào không khớp với các route khác
// ví dụ: /en/some/deeply/nested/invalid/path
// Việc này đảm bảo TẤT CẢ các đường dẫn không khớp bên trong một ngôn ngữ đều hiển thị trang 404
// Nếu không có điều này, các đường dẫn sâu không khớp có thể hiển thị trang trắng hoặc lỗi
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()` render `notFoundComponent` của layout và gửi mã trạng thái 404
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="Trích xuất nội dung từ các component của bạn" isOptional={true}>

Nếu bạn có một cơ sở mã hiện có, việc chuyển đổi hàng nghìn tệp có thể tốn nhiều thời gian.

`intlayer extract` lấy văn bản ra khỏi các component và ghi một tệp `.content` bên cạnh mỗi component. Trình biên dịch làm điều tương tự ở mỗi lần build.

- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)
- [extractor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Các tùy chọn nằm trong mục `compiler` của `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Phần cấu hình còn lại của bạn
  compiler: {
    /**
     * Cho biết compiler có được bật hay không.
     */
    enabled: true,

    /**
     * Cho biết các component có nên được lưu sau khi được chuyển đổi hay không.
     *
     * - Nếu `true`, compiler sẽ ghi đè tệp component trên đĩa. Do đó, quá trình chuyển đổi sẽ là vĩnh viễn và compiler sẽ bỏ qua chuyển đổi cho quá trình tiếp theo. Bằng cách này, compiler có thể chuyển đổi ứng dụng và sau đó nó có thể được gỡ bỏ.
     *
     * - Nếu `false`, compiler sẽ chỉ chèn lệnh gọi hàm `useIntlayer()` vào code trong output build, giữ nguyên codebase gốc. Quá trình chuyển đổi sẽ chỉ được thực hiện trong bộ nhớ.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Lệnh extract'>

Chạy extractor để chuyển đổi các component và trích xuất nội dung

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
 <Tab value='Babel compiler'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

 </Tab>
 <Tab value='intlayer < 9'>

Cập nhật `vite.config.ts` của bạn để bao gồm plugin `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { intlayer, intlayerCompiler } from "vite-intlayer";
import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import solidPlugin from "vite-plugin-solid";

export default defineConfig({
  plugins: [
    devtools(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    solidPlugin({ ssr: true }),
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
pnpm run build # Hoặc pnpm run dev
```

```bash packageManager="yarn"
yarn build # Hoặc yarn dev
```

```bash packageManager="bun"
bun run build # Hoặc bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="Pre-render & Generate Sitemap">

Intlayer đi kèm với một trình tạo sitemap tích hợp để giúp bạn tạo sitemap cho ứng dụng của mình một cách dễ dàng. Nó xử lý các tuyến đường được bản địa hóa và thêm siêu dữ liệu cần thiết cho các công cụ tìm kiếm.

> Bản đồ trang web được tạo bởi Intlayer hỗ trợ không gian tên `xhtml:link` (Hreflang XML Extensions). Khác với các trình tạo bản đồ trang web mặc định chỉ liệt kê các URL thô, Intlayer tự động tạo các liên kết lưỡng chiều cần thiết giữa tất cả các phiên bản ngôn ngữ của một trang (ví dụ: `/about`, `/fr/about` và `/es/about`). Điều này đảm bảo các công cụ tìm kiếm lập chỉ mục chính xác và cung cấp phiên bản ngôn ngữ phù hợp cho đúng đối tượng.

Để sử dụng nó, trước tiên bạn cần cấu hình `vite.config.ts` của mình để kích hoạt pre-rendering cho các route được địa phương hóa của bạn và vô hiệu hóa việc tạo sitemap mặc định của TanStack Start.

```typescript fileName="vite.config.ts"
import { localeFlatMap } from "intlayer";
// ... các import khác

export const pathList = ["", "/about", "/404"];

const localizedPages = localeFlatMap(({ urlPrefix }) =>
  pathList.map((path) => ({
    path: `${urlPrefix}${path}`,
    prerender: {
      enabled: true,
    },
  }))
);

export default defineConfig({
  plugins: [
    // ... các plugin khác
    tanstackStart({
      // ... cấu hình khác
      sitemap: {
        enabled: false,
      },
      prerender: {
        enabled: true,
        crawlLinks: false,
        concurrency: 10,
      },
      pages: localizedPages,
    }),
  ],
});
```

Sau đó, tạo một route `src/routes/sitemap[.]xml.ts` sử dụng hàm `generateSitemap`:

```typescript fileName="src/routes/sitemap[.]xml.ts"
import { createFileRoute } from "@tanstack/solid-router";
import { generateSitemap } from "intlayer";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: "/", changefreq: "daily", priority: 1.0 },
            { path: "/about", changefreq: "monthly", priority: 0.8 },
          ],
          { siteUrl: "https://example.com" }
        );

        return new Response(sitemap, {
          headers: { "Content-Type": "application/xml" },
        });
      },
    },
  },
});
```

</Step>
<Step number={18} title="Cấu hình TypeScript">

Intlayer sử dụng module augmentation để tận dụng các lợi ích của TypeScript và giúp codebase của bạn mạnh mẽ hơn.

Đảm bảo cấu hình TypeScript của bạn bao gồm các kiểu dữ liệu được tạo tự động:

```json5 fileName="tsconfig.json"
{
  compilerOptions: {
    jsx: "preserve",
    jsxImportSource: "@solidjs/web", // Solid 1: solid-js
  },
  // ... các thiết lập hiện tại của bạn
  include: [
    // ... các include hiện tại của bạn
    ".intlayer/**/*.ts", // Bao gồm các kiểu dữ liệu được tạo tự động
  ],
}
```

</Step>

</Steps>

### Cấu hình Git

Thư mục `.intlayer` được tạo từ các tệp nội dung, vì vậy hãy để nó ngoài Git.

`intlayer init` làm việc này cho bạn:

```plaintext fileName=".gitignore"
# Bỏ qua các tệp được tạo bởi Intlayer
.intlayer
```

## Tiện ích mở rộng VS Code

Để cải thiện trải nghiệm phát triển của bạn với Intlayer, bạn có thể cài đặt **Tiện ích mở rộng Intlayer VS Code** chính thức.

- [Cài đặt từ VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![Nhấn F12 trên useIntlayer trong Home.tsx để mở tệp nội dung home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Tiện ích mở rộng này cung cấp:

- **Tự động hoàn thành** cho các phím bản dịch.
- **Phát hiện lỗi thời gian thực** cho các bản dịch bị thiếu.
- **Xem trước bản dịch** nội dung ngay trong code (inline).
- **Các tác vụ nhanh** để tạo và cập nhật các bản dịch một cách dễ dàng.

Để biết thêm chi tiết về cách sử dụng tiện ích mở rộng, hãy tham khảo [tài liệu Tiện ích mở rộng Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md).

- [tài liệu Tiện ích mở rộng Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

## Đi xa hơn

Người dịch có thể sửa văn bản ngay trong ứng dụng đang chạy, hoặc bên ngoài mã nguồn trong Intlayer Studio:

![Trình soạn thảo trực quan: một văn bản được chọn trong ứng dụng, với giá trị tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha ở bảng bên cạnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

## Các tài liệu tham khảo

- [Tài liệu Intlayer](https://intlayer.org)
- [Tài liệu Tanstack Start](https://tanstack.com/start/latest)
- [Hook useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useIntlayer.md)
- [Hook useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useLocale.md)
- [Khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)
- [Cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Intlayer có hỗ trợ Solid 2 không?">

Có. `solid-intlayer` hoạt động với Solid 1.9 và Solid 2 từ cùng một package, với cùng một API (`IntlayerProvider`, `useIntlayer`, `useLocale`, v.v.). Nó phát hiện phiên bản `solid-js` đã cài đặt khi runtime và dùng các primitive tương ứng, ví dụ `<Suspense>` trên Solid 1 và `<Loading>` trên Solid 2 cho dictionary động. Framework của bạn quyết định phiên bản Solid bạn dùng, và Intlayer làm theo. Một thiết lập Solid 2 đầy đủ có trong [ví dụ Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app).

- [ví dụ Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app)

</Question>
<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng TanStack Start và Solid?">

TanStack Start không đi kèm lớp i18n nào, và các lựa chọn trong hệ sinh thái Solid khá ít:

- **`@solid-primitives/i18n`**: một từ điển phẳng mà bạn tự ghép và tự nối vào router.
- **`i18next`** với wrapper cho Solid: catalog trưởng thành, nhưng không tích hợp với router của TanStack, hàm `head` hay bước pre-render.
- **`Paraglide`**: message được biên dịch, chỉ tập trung vào lớp message.
- **`Intlayer`**: nội dung đặt cạnh từng component hoặc [tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md), biên dịch lúc build, có key được định kiểu, routing bản địa hóa, sitemap, dịch bằng AI, trình chỉnh sửa trực quan và Intlayer Studio.

Xem [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md) và [benchmark i18n cho TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md).

- [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md)
- [Giải pháp i18n tốt nhất cho TanStack Start: benchmark 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)

</Question>
<Question title="i18n làm tăng kích thước bundle TanStack Start của tôi bao nhiêu?">

Trang không tải về phần text mà nó không hiển thị: compiler thay các lời gọi `useIntlayer` bằng đúng các mục mà component dùng, và [từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md) tách chúng theo ngôn ngữ. Con số đó nhỏ hơn nhiều so với cấu hình dựa trên namespace: markup render phía máy chủ lấy nội dung ngay trên máy chủ, còn key và ngôn ngữ không dùng bị loại bỏ. Trong các cấu hình tĩnh của [benchmark Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md), bundle của một trang trung bình ~35,4 KB với Intlayer, so với ~91,8 KB với Tolgee. Xem [tối ưu bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md).

- [từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [Giải pháp i18n tốt nhất cho TanStack Start: benchmark 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)

</Question>
<Question title="Tôi có thể di chuyển từ @solid-primitives/i18n hoặc i18next mà không cần viết lại component không?">

Phần lớn là được. Làm theo [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md) để chuyển nội dung. Bạn cũng có thể di chuyển dần: [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) giữ các catalog JSON hiện có làm nguồn dữ liệu gốc và tạo từ điển Intlayer từ chúng, nên hai lớp luôn đồng bộ trong khi bạn chuyển từng component.

- [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md)
- [Plugin Sync JSON: giữ nguyên file JSON i18n của bạn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) giữ cho các tệp `/messages/{locale}/{namespace}.json` của bạn là nguồn sự thật duy nhất và tạo các từ điển Intlayer từ chúng theo cả hai hướng. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md) làm điều tương tự cho các catalog gettext, và [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) cho phép bạn chia nội dung theo ngôn ngữ thay vì nhóm các locale trong một tệp.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md) lấy văn bản ra khỏi component và ghi một tệp `.content` bên cạnh mỗi component. Bạn xem lại một diff thay vì chép từng chuỗi vào catalog. Bước 16 của hướng dẫn này trình bày chi tiết.

[Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) làm điều tương tự ở mỗi lần build. Nó quét mã nguồn JSX, TSX, Vue và Svelte sau mỗi thay đổi, tạo từ điển và đồng bộ qua hot module replacement, nên không có key nào phải duy trì thủ công.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

Cả hai đều dựa trên phân tích tĩnh: text chỉ tồn tại lúc runtime, như mã lỗi API hay trường CMS, vẫn phải được khai báo. Trong codebase lớn, compiler cũng cần vài chú thích để phân biệt text hiển thị với logic như `className="active"`. Với [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md), bạn tự rà soát kết quả.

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
<Question title="Intlayer có cung cấp hỗ trợ server side rendering và SSG không?">

Có. Nội dung được xử lý trong quá trình SSR, và bước 17 trình bày cấu hình pre-render tạo một tài liệu tĩnh cho mỗi route đã bản địa hóa, cùng sitemap bản địa hóa được tạo từ chính bảng route đó.

</Question>
<Question title="Việc chuyển đổi ngôn ngữ có làm re-render toàn bộ ứng dụng không?">

Không. Signal của Solid chỉ cập nhật các DOM node văn bản thay đổi mà không re-render toàn bộ cây component.

</Question>
<Question title="Làm cách nào để thêm thẻ hreflang và sitemap được bản địa hóa?">

Dùng hàm `generateSitemap` có sẵn trong route `src/routes/sitemap[.]xml.ts`. Hàm này xuất namespace `xhtml:link`, nên mọi phiên bản ngôn ngữ của một trang đều liên kết hai chiều với nhau. Metadata `head` bản địa hóa được trình bày ở bước 13.

</Question>
<Question title="Làm cách nào để xử lý các trang 404 trên các tuyến đường được bản địa hóa?">

Bước 15 trình bày điều này. `validatePrefix` cho biết đoạn locale trong URL có phải locale đã khai báo hay không, nên `/xx/about` trả về 404 thật thay vì bị lập chỉ mục như trang trùng lặp.

</Question>
<Question title="Tôi có bắt buộc phải đưa locale vào URL không?">

Không. `routing.mode` chấp nhận `"prefix-no-default"` (mặc định), `"prefix-all"`, `"no-prefix"`, và `"search-params"`, và `routing.domains` ánh xạ mỗi locale tới domain riêng của nó. Xem [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Question>
<Question title="Làm cách nào để tạo bộ chuyển đổi ngôn ngữ giữ nguyên tuyến đường hiện tại?">

Bước 10 giới thiệu component. `useLocale` cung cấp locale đang dùng, các locale khả dụng và hàm setter lưu lựa chọn, còn `LocalizedLink` với prop `locale` liên kết tới đường dẫn hiện tại bằng ngôn ngữ đích, nên người dùng vẫn ở cùng trang.

</Question>
<Question title="Làm cách nào tôi có thể dịch ứng dụng tự động bằng AI?">

Chạy `npx intlayer fill`. Lệnh này điền các bản dịch còn thiếu bằng LLM bạn chọn sử dụng provider và API key của riêng bạn, và `--git-diff` giới hạn thao tác ở các tệp đã thay đổi. Xem [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md) và [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md).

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

Thông qua [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), chạy trên hạ tầng của chính bạn và cho phép bất kỳ ai sửa văn bản ngay trên ứng dụng đang chạy, hoặc qua [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md), đưa nội dung ra ngoài mã nguồn để có thể thay đổi mà không cần triển khai lại.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Question>
<Question title="Chi phí của trình chỉnh sửa trực quan là bao nhiêu? Nó có dư thừa nếu tôi không cần đến không?">

[Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) có **chi phí bằng không** đối với ứng dụng của bạn nếu không được thiết lập. Logic bổ sung chỉ được tải nếu được bật rõ ràng và khi cần thiết.

- [Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)

Ngay cả khi được bật, chi phí cũng cực kỳ nhẹ (+5 KB, chỉ tải động khi được kích hoạt) vì phần lớn logic được xử lý bởi trình chỉnh sửa máy chủ trên [studio.intlayer.org](https://studio.intlayer.org) hoặc thông qua gói `intlayer-editor`. Nếu bạn chỉ cần một giải pháp dịch thuật đơn giản mà không cần chỉnh sửa trực quan, Intlayer sẽ không tạo ra bất kỳ tải phụ nào cho ứng dụng của bạn.

</Question>
<Question title="Intlayer có phải là mã nguồn mở và miễn phí không?">

Có, theo giấy phép Apache 2.0, bao gồm cả mục đích thương mại. Studio lưu trữ trên đám mây là một dịch vụ trả phí tùy chọn và cũng có thể [tự lưu trữ (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [tự lưu trữ (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>

</FAQ>
