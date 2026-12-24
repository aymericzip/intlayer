---
createdAt: 2025-09-09
updatedAt: 2026-12-23
priority: 10
title: "TanStack Start i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn"
description: "Thiết lập Intlayer trong TanStack Start: tham số locale trong route, nội dung dịch an toàn với SSR, metadata head bản địa hóa, hreflang và sitemap."
keywords:
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Tanstack Start
  - React
  - i18n
  - TypeScript
  - Định tuyến theo Locale
slugs:
  - doc
  - environment
  - tanstack-start
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-template
applicationShowcase: https://tanstack-start.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Trả về mã trạng thái 404 thực sự cho các tiền tố và đường dẫn không xác định. Dùng content rules thay vì `contentDir` và `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Đọc metadata bằng `await getIntlayer`, thay cho `getIntlayerAsync` đã deprecated. Dùng `localize` cho link và điều hướng đã bản địa hóa"
  - version: 9.8.2
    date: 2026-11-17
    changes: "Giữ nguyên đích tương đối và reducer của params trong LocalizedLink, bỏ qua các cú nhấp có phím bổ trợ trong bộ chuyển ngôn ngữ"
  - version: 9.4.0
    date: 2026-08-25
    changes: "So sánh phân giải tĩnh, động và động có cache cho từ điển metadata trong hàm head của route"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Cập nhật cách sử dụng API useIntlayer của Solid sang truy cập thuộc tính trực tiếp"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Thêm lệnh init"
  - version: 7.4.0
    date: 2025-12-11
    changes: "Giới thiệu validatePrefix và thêm bước 14: Xử lý trang 404 với các tuyến đường được bản địa hóa."
  - version: 7.3.9
    date: 2025-12-05
    changes: "Thêm bước 13: Lấy locale trong server actions của bạn (Tùy chọn)"
  - version: 7.2.3
    date: 2025-11-18
    changes: "Thêm bước 13: Thích ứng Nitro"
  - version: 7.1.0
    date: 2025-11-17
    changes: "Sửa prefix mặc định bằng cách thêm hàm getPrefix useLocalizedNavigate, LocaleSwitcher và LocalizedLink."
  - version: 6.5.2
    date: 2025-10-03
    changes: "Cập nhật tài liệu"
  - version: 5.8.1
    date: 2025-09-09
    changes: "Thêm cho Tanstack Start"
author: aymericzip
---

# Dịch trang web Tanstack Start của bạn bằng Intlayer

## Mục lục

<TOC/>

Thêm Intlayer vào ứng dụng TanStack Start: mỗi ngôn ngữ một URL (`/about`, `/fr/about`), trang và metadata được dịch, bộ chuyển ngôn ngữ và sitemap đã bản địa hóa.

## Tại sao Intlayer thay thế các lựa chọn thay thế?

Intlayer khác `react-i18next`, `use-intl` và `paraglide` ở điểm nào:

<AccordionGroup>
<Accordion header="Phạm vi bảo hiểm đầy đủ của TanStack Start">

Routing bản địa hóa, cookie locale, metadata đã dịch, sitemap và việc tải nội dung theo từng ngôn ngữ đều hoạt động với TanStack Start, kể cả server rendering và pre-rendering.

</Accordion>
<Accordion header="Kích thước bundle">

Một trang chỉ tải nội dung mà các component của nó dùng, không tải cả tệp JSON.

</Accordion>
<Accordion header="Khả năng bảo trì">

Mỗi tính năng giữ nội dung trong thư mục riêng. Nhân bản hoặc xóa thư mục, bản dịch cũng đi theo. Nội dung có kiểu: khóa sai sẽ hiện thành lỗi kiểu.

</Accordion>
<Accordion header="Đại lý AI">

Agent tìm thấy component và văn bản của nó cạnh nhau, nên cần ít ngữ cảnh hơn. CLI kiểm tra các bản dịch còn thiếu, và các công cụ này cung cấp cho agent tài liệu cùng các lệnh:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)

</Accordion>
<Accordion header="Tự động hóa">

`intlayer fill` dịch nội dung còn thiếu, kể cả trong CI/CD, bằng LLM bạn chọn: bạn chỉ trả tiền cho nhà cung cấp AI của mình. Trình biên dịch trích xuất văn bản của các component, và Intlayer Studio dịch ở chế độ nền:

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Các tệp JSON lớn gắn với component có thể làm chậm việc tải và re-render. Intlayer chuẩn bị nội dung lúc build.

</Accordion>
<Accordion header="Mở rộng quy mô không có nhà phát triển">

Người dịch và người viết nội dung sửa văn bản trong trình soạn thảo trực quan mà bạn có thể tự lưu trữ, hoặc trong Intlayer Studio. Nội dung có thể nằm trong repository, ở xa, hoặc cả hai.

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![Kích thước thư viện trên TanStack Start (React), nén gzip: 4,8 KiB cho react-intlayer, 3,7 cho lingui, 13,0 cho use-intl và 20,0 cho react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Đo trên TanStack Start ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)). Để so sánh từng tính năng, xem [vì sao chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md).

## Hướng dẫn từng bước để thiết lập Intlayer trong ứng dụng Tanstack Start

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="Giải pháp i18n tốt nhất cho Tanstack Start? Khám phá Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cách quốc tế hóa ứng dụng của bạn bằng Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Bản demo" value="demo">

<iframe
  src="https://tanstack-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Bản demo - intlayer-tanstack-start-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Xem [Mẫu Ứng dụng](https://github.com/aymericzip/intlayer-tanstack-start-template) trên GitHub.

Bắt đầu từ một ứng dụng TanStack Start có sẵn, hoặc tạo ứng dụng mới theo [hướng dẫn bắt đầu nhanh của TanStack Start](https://tanstack.com/start/latest/docs/framework/react/quick-start).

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
- bọc tài liệu gốc bằng `IntlayerProvider`, đồng thời chuyển các route vào `{-$locale}` khi locale là một phần của URL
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

  Cấu hình, [tệp nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md), dịch và [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md).

- **react-intlayer**
  Provider và các hook cho React.

- **vite-intlayer**
  Plugin Vite, đồng thời phát hiện ngôn ngữ của khách truy cập và chuyển hướng.

</Step>
<Step number={3} title="Cấu hình dự án của bạn">

### Kiến trúc

Các route bản địa hóa nằm dưới segment `{-$locale}`, nên mỗi ngôn ngữ có URL riêng:

```bash
.
├── src
│   ├── components
│   │   ├── Header.tsx
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   └── localized-link.tsx
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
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

> Cũng trong tệp này, bạn đặt chế độ định tuyến, URL đã dịch, tên cookie và các tùy chọn khác:

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Step>
<Step number={4} title="Tích hợp Intlayer vào Cấu hình Vite của Bạn">

Thêm plugin `intlayer()`:

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config = defineConfig({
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
    viteReact(),
  ],
});

export default config;
```

> Plugin biên dịch các tệp nội dung và theo dõi chúng trong lúc phát triển.

</Step>
<Step number={5} title="Tạo Root Layout">

`useParams` đọc locale từ URL, giá trị này đặt `lang` và `dir` trên `<html>` và được truyền cho `IntlayerProvider`:

```tsx fileName="src/routes/__root.tsx"
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";
import { type ReactNode } from "react";
import { IntlayerProvider } from "react-intlayer";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createRootRouteWithContext<{}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      {
        title: "TanStack Start Starter",
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Tạo Layout Locale">

Tạo một layout xử lý tiền tố locale và thực hiện xác thực.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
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

> Ở đây, `{-$locale}` là một tham số route động được thay thế bằng locale hiện tại. Ký hiệu này làm cho slot trở nên tùy chọn, cho phép nó hoạt động với các chế độ định tuyến như `'prefix-no-default'` v.v.

> Lưu ý rằng slot này có thể gây ra vấn đề nếu bạn sử dụng nhiều segment động trong cùng một route (ví dụ: `/{-$locale}/other-path/$anotherDynamicPath/...`).
> Đối với chế độ `'prefix-all'`, bạn có thể muốn chuyển slot thành `$locale` thay thế.
> Đối với chế độ `'no-prefix'` hoặc `'search-params'`, bạn có thể xóa hoàn toàn slot.

</Step>
<Step number={7} title="Khai Báo Nội Dung Của Bạn">

Tạo và quản lý các khai báo nội dung để lưu trữ các bản dịch:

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
<Step number={8} title="Tạo các Component và Hook nhận biết Locale">

Chọn một trong ba cách: một component nhỏ (nhẹ nhất), `localize()` (giữ nguyên kiểu của router) hoặc tùy chọn `navigation` của plugin (không cần đổi import, phù hợp với ứng dụng có sẵn).

<Tabs group="localized-link">
  <Tab label="Component" value="component">

Một component thêm segment `{-$locale}` và đặt tham số `locale`:

```tsx fileName="src/components/localized-link.tsx"
import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = ({ to, locale, ...props }: LocalizedLinkProps) => {
  const { locale: currentLocale } = useLocale();
  const { localePrefix } = getPrefix(locale ?? currentLocale);

  return (
    <Link
      {...props}
      to={`/{-$locale}${to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix } as LinkComponentProps["params"]}
    />
  );
};
```

Trong code, bản địa hóa đích đến theo cùng cách. Với hook bên dưới, `navigate({ to: "/about" })` sẽ đi tới `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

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
        locale: getPrefix(locale ?? currentLocale).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Bọc `Link` và `navigate` của TanStack Router bằng `localize` để chúng điều hướng theo locale hiện tại:

```tsx fileName="src/components/localized-link.tsx"
import { Link } from "@tanstack/react-router";
import { localize } from "react-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useLocale } from "react-intlayer";
import { localize } from "react-intlayer/navigation";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: "{-$locale}" }),
    [navigate, locale]
  );
};
```

`localize` giữ nguyên kiểu của TanStack, và `prefix` cho phép `to` nhận các route của bạn có hoặc không có segment `{-$locale}`: cả `to="/about"` và `to="/{-$locale}/about"` đều được gợi ý, còn một route không tồn tại sẽ gây lỗi kiểu. Intlayer thêm prefix và đặt tham số `locale`: `/fr/about` với tiếng Pháp, `/about` với locale mặc định.

- Truyền `locale` để liên kết tới locale khác: `<LocalizedLink to="/about" locale="es" />` trỏ tới `/es/about`, còn `navigate({ to: "/about", locale: "es" })` sẽ đi tới đó.
- Một đường dẫn tính lúc runtime, như `to={pathWithoutLocale}` của bộ chuyển ngôn ngữ, vẫn được chấp nhận và bản địa hóa.
- `prefix` là segment chứa locale trong các route của bạn: `"$locale"` với segment bắt buộc (chế độ `prefix-all`). Ở chế độ `no-prefix` và `search-params`, nó bị bỏ qua: đường dẫn được giữ nguyên, và `search-params` thêm `?locale=`.
- Với `prefix`, `params` và `search` không được kiểm tra theo đích đến. Để giữ các kiểm tra của TanStack, hãy dùng `localize(Link)` không có `prefix` và viết pattern của route: `to="/{-$locale}/about"`.
- Đích đến tương đối (`.`, `..`), các trang khác và file được giữ nguyên.

> `localize` hoạt động với mọi component hoặc hook của router (`Link` và `NavLink` của React Router, `Link` và `useRouter` của Next.js...) và có trong mọi package framework của Intlayer. Để bản địa hóa theo cách khác, hãy truyền một mapper: `localize(Link, (props, { localizeHref }) => ({ ...props, to: localizeHref(props.to) }))`.

  </Tab>
  <Tab label="Plugin" value="plugin">

Tùy chọn `navigation` bản địa hóa `Link`, `Navigate`, `useNavigate` (`@tanstack/react-router`) lúc build, chỉ trong code của bạn: import giữ nguyên và `<Link to="/{-$locale}/about">` sẽ đi tới `/fr/about`.

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    intlayer({
      navigation: tanstackRouterNavigation({ prefix: "{-$locale}" }),
    }),
    tanstackStart(),
    viteReact(),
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
<Step number={9} title="Sử dụng Intlayer trong các Trang của Bạn">

> Hãy dùng **`useIntlayer`** theo mặc định: đây là cách được khuyến nghị để đọc nội dung bên trong component, và trình biên dịch sẽ phân giải nó về đúng locale đang được render. Chỉ dùng `getIntlayer` bên ngoài cây React: `head` của route, loader và server function.

Truy cập các từ điển nội dung của bạn trong toàn bộ ứng dụng:

#### Trang Chủ Được Bản Địa Hóa

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { LocalizedLink } from "@/components/localized-link";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");
  const navigate = useLocalizedNavigate();

  return (
    <div>
      <div>
        {content.meta.title}
        <LocaleSwitcher />
        <div>
          <LocalizedLink to="/">{content.links.home}</LocalizedLink>
          <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
        </div>
        <div>
          <button onClick={() => navigate({ to: "/" })}>
            {content.links.home}
          </button>
          <button onClick={() => navigate({ to: "/about" })}>
            {content.links.about}
          </button>
        </div>
      </div>
    </div>
  );
}
```

> Nếu bạn muốn sử dụng nội dung của mình trong một thuộc tính `string`, chẳng hạn như `alt`, `title`, `href`, `aria-label`, v.v., bạn có thể sử dụng giá trị của hàm, như:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> Để tìm hiểu thêm về hook `useIntlayer`, hãy tham khảo [tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useIntlayer.md).

- [Tài liệu Hook useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="Tạo Thành Phần Chuyển Đổi Ngôn Ngữ">

Tạo một thành phần để cho phép người dùng thay đổi ngôn ngữ:

```tsx fileName="src/components/locale-switcher.tsx"
import { useLocation } from "@tanstack/react-router";
import {
  getHTMLTextDir,
  getLocaleName,
  getPathWithoutLocale,
  Locales,
} from "intlayer";
import type { FC } from "react";
import { useLocale } from "react-intlayer";

import { LocalizedLink } from "./localized-link";

export const LocaleSwitcher: FC = () => {
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <LocalizedLink
            aria-current={localeEl === locale ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale}
          >
            <span>
              {/* Locale - ví dụ FR */}
              {localeEl}
            </span>
            <span>
              {/* Ngôn ngữ trong Locale hiện tại - ví dụ Francés khi Locale hiện tại được đặt thành Locales.SPANISH */}
              {getLocaleName(localeEl, locale)}
            </span>
            <span dir={getHTMLTextDir(localeEl)} lang={localeEl}>
              {/* Ngôn ngữ trong Locale của chính nó - ví dụ Français */}
              {getLocaleName(localeEl)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* Ngôn ngữ trong tiếng Anh - ví dụ French */}
              {getLocaleName(localeEl, Locales.ENGLISH)}
            </span>
          </LocalizedLink>
        </li>
      ))}
    </ol>
  );
};
```

> Để tìm hiểu thêm về hook `useLocale`, hãy tham khảo [tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useLocale.md).

- [Tài liệu Hook useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Quản Lý Thuộc Tính HTML">

Như ở bước 5, component gốc đọc locale từ URL và đặt `lang`, `dir` trên `<html>`, cả ở server lẫn client:

```tsx fileName="src/routes/__root.tsx"
const localeRoute = getRouteApi("/{-$locale}");

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
}
```

</Step>
<Step number={12} title="Thêm middleware">

Từ v9, plugin `intlayer()` đã bao gồm một proxy. Với URL không có locale, proxy đọc cookie locale, rồi đến ngôn ngữ của trình duyệt, và chuyển hướng tới đúng ngôn ngữ. Dùng `ignore` để không đụng tới các route API.

> Lưu ý rằng để sử dụng `intlayerProxy` trong production, bạn cần chuyển package `vite-intlayer` từ `devDependencies` sang `dependencies`.

> Để tắt proxy, đặt `routing.enableProxy` thành `false` trong `intlayer.config.ts`.

- [ghi chú phát hành v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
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
    viteReact(),
  ],
});
```

</Step>
<Step number={13} title="Bản Địa Hóa Metadata của Bạn">

<Tabs>

<Tab label="Phân giải tĩnh" value="static">

`getIntlayer` phân giải đồng bộ dựa trên từ điển **đã hợp nhất**, từ điển chứa mọi ngôn ngữ được khai báo. `head` vẫn đồng bộ và không có gì bị chờ đợi, nhưng toàn bộ từ điển đa ngôn ngữ được kéo vào phần tuyến đường được gửi đến trình duyệt.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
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
    const path = "/"; // Đường dẫn cho tuyến đường này

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // Liên kết chính tắc: Trỏ đến trang được bản địa hóa hiện tại
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Thông báo cho Google về tất cả các phiên bản được bản địa hóa
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: Cho người dùng ở các ngôn ngữ không phù hợp
        // Xác định ngôn ngữ dự phòng mặc định (thường là ngôn ngữ chính của bạn)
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

Tốt nhất cho các từ điển metadata nhỏ, một số ngôn ngữ, hoặc trong khi tạo mẫu.

</Tab>

<Tab label="Phân giải động" value="dynamic">

Với `await`, `getIntlayer` (**v9.11+**) chỉ tải chunk của locale được yêu cầu, khi `importMode` của từ điển là `dynamic` hoặc `fetch`.

Lấy từ điển trong `loader` của route rồi đọc lại từ `loaderData` trong `head`. Với `staleTime: Infinity`, router chỉ lấy một lần, sau đó phục vụ từ cache.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // Được giải quyết song song với các tuyến đường khớp khác, không ngoài đường dẫn quan trọng của head
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // Từ điển không bao giờ thay đổi cho một ngôn ngữ nhất định: giải quyết phần một lần
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // Đường dẫn cho tuyến đường này

    return {
      links: [
        // Liên kết chính tắc: Trỏ đến trang được bản địa hóa hiện tại
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Thông báo cho Google về tất cả các phiên bản được bản địa hóa
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: Cho người dùng ở các ngôn ngữ không phù hợp
        // Xác định ngôn ngữ dự phòng mặc định (thường là ngôn ngữ chính của bạn)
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

> `head` có thể được gọi trước khi loader hoàn thành, vì vậy `loaderData` được gõ là có thể `undefined`. Giữ tùy chọn chaining, hoặc trả về tiêu đề dự phòng.

Cái giá phải trả là trải nghiệm phát triển: nội dung đi từ loader sang `head` qua `loaderData`.

> Sao không `await getIntlayer` ngay trong `head`? `head` chạy ở mỗi lần khớp route: việc đó sẽ tạo thêm request và làm chậm render tài liệu, ảnh hưởng xấu đến **LCP**.

</Tab>

</Tabs>

#### Tôi nên chọn độ phân giải nào?

|                        | Độ phân giải tĩnh          | Độ phân giải động                           |
| ---------------------- | -------------------------- | ------------------------------------------- |
| API                    | `getIntlayer`              | `await getIntlayer` trong `loader` (v9.11+) |
| Chữ ký của `head`      | đồng bộ                    | đồng bộ, đọc `loaderData`                   |
| Locale được gửi đi     | mọi locale đã khai báo     | chỉ locale được yêu cầu                     |
| Điều hướng phía client | không có gì phải phân giải | phục vụ từ cache của router                 |
| Trải nghiệm phát triển | đơn giản nhất              | nội dung truyền qua `loaderData`            |

</Step>
<Step number={14} title="Truy xuất locale trong các server actions của bạn">

Trong server function và API endpoint, `getLocale` của `intlayer` đọc locale của request.

Đây là một ví dụ sử dụng các server functions của TanStack Start:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/react-start";
import {
  getRequestHeader,
  getRequestHeaders,
} from "@tanstack/react-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // Lấy cookie từ request (mặc định: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // Lấy header từ request (mặc định: 'x-intlayer-locale')
    // Fallback sử dụng Accept-Language negotiation
    getHeader: (name) => getRequestHeader(name),
  });

  // Truy xuất một số nội dung sử dụng getIntlayer()
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="Quản lý trang không tìm thấy">

Tiền tố locale làm thay đổi cách TanStack Router kích hoạt trang not found.

#### Hiểu về xử lý 404 của TanStack Router với tiền tố locale

Route bản địa hóa cần ba thành phần:

1. **Route 404 chuyên dụng**: Một route cụ thể để hiển thị giao diện 404
2. **Xác thực cấp route**: Xác thực các tiền tố locale và trả về 404 cho các tiền tố không xác định
3. **Route catch-all**: Bắt tất cả các đường dẫn không khớp trong phân đoạn locale

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/react-router";

// Điều này tạo một tuyến đường /[locale]/404 chuyên dụng
// Nó được sử dụng cả như một tuyến đường trực tiếp và được nhập như một thành phần trong các tệp khác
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
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad chạy trước khi route được render (trên cả server và client)
  // Đây là nơi lý tưởng để xác thực tiền tố locale
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Không phải locale đã khai báo (`/xx`, `/concept`): trả về 404 tại chỗ, không chuyển hướng
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent được gọi khi một route con không tồn tại
  // ví dụ: /en/trang-khong-ton-tai kích hoạt điều này trong layout /en
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/react-router";

// Tuyến đường $ (splat/catch-all) khớp với bất kỳ đường dẫn nào không khớp với các tuyến đường khác
// ví dụ: /en/mot/duong/dan/sau/long/khong-hop-le
// Điều này đảm bảo TẤT CẢ các đường dẫn không khớp trong một locale hiển thị trang 404
// Nếu không có điều này, các đường dẫn sâu không khớp có thể hiển thị trang trống hoặc lỗi
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()` render `notFoundComponent` của layout và gửi mã trạng thái 404
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="Trích xuất nội dung các thành phần của bạn" isOptional={true}> isOptional={true}>

Trong ứng dụng có sẵn, bạn không phải tự tay chuyển văn bản.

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
 <Tab value="Lệnh trích xuất">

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
 <Tab value="Trình biên dịch Babel">

 <Tabs>
 <Tab value='intlayer >= 9'>

> Trình biên dịch là một phần của plugin `intlayer()`: không cần thêm gì.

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

Sau đó build ứng dụng, hoặc chạy ở chế độ phát triển:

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
<Step number={17} title="Pre-render & Generate Sitemap">

`generateSitemap` của Intlayer tạo sitemap bao gồm các route bản địa hóa của bạn.

> Nó thêm các mục `xhtml:link` (hreflang) liên kết mọi phiên bản ngôn ngữ của một trang (`/about`, `/fr/about`, `/es/about`), để công cụ tìm kiếm hiển thị đúng phiên bản.

Để sử dụng nó, trước tiên bạn cần cấu hình `vite.config.ts` của mình để kích hoạt pre-rendering cho các route đã địa phương hóa của bạn và vô hiệu hóa việc tạo sitemap mặc định của TanStack Start.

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
import { createFileRoute } from "@tanstack/react-router";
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

Thêm các kiểu được tạo tự động để có tự động hoàn thành và lỗi kiểu cho nội dung.

`intlayer init` làm việc này cho bạn:

```json5 fileName="tsconfig.json"
{
  // ... những cấu hình hiện tại của bạn
  include: [
    // ... những include hiện tại của bạn
    ".intlayer/**/*.ts", // Bao gồm các kiểu được tự động tạo
  ],
}
```

</Step>

</Steps>

### Cấu hình Git

Thư mục `.intlayer` được tạo từ các tệp nội dung, vì vậy hãy để nó ngoài Git.

`intlayer init` làm việc này cho bạn:

```plaintext fileName=".gitignore"
# Bỏ qua các file được tạo bởi Intlayer
.intlayer
```

## VS Code Extension

Cài tiện ích Intlayer cho VS Code:

- [Cài đặt từ VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![Nhấn F12 trên useIntlayer trong Home.tsx để mở tệp nội dung home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Extension này cung cấp:

- **Autocompletion** cho các khóa dịch.
- **Phát hiện lỗi real-time** cho các bản dịch bị thiếu.
- **Inline previews** của nội dung được dịch.
- **Quick actions** để dễ dàng tạo và cập nhật các bản dịch.

Để biết thêm chi tiết về cách sử dụng extension, hãy tham khảo [tài liệu Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md).

- [tài liệu Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

## Đi Xa Hơn

Người dịch có thể sửa văn bản ngay trong ứng dụng đang chạy, hoặc bên ngoài mã nguồn trong Intlayer Studio:

![Trình soạn thảo trực quan: một văn bản được chọn trong ứng dụng, với giá trị tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha ở bảng bên cạnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

## Tài liệu tham khảo

- [Tài liệu Intlayer](https://intlayer.org)
- [Tài liệu Tanstack Start](https://tanstack.com/start/latest)
- [useIntlayer hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useIntlayer.md)
- [useLocale hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useLocale.md)
- [Content Declaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)
- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng TanStack Start?">

TanStack Start không có lớp i18n riêng:

- **`i18next` / `react-i18next`** và **`react-intl`**: các thư viện tải JSON ở runtime.
- **`Intlayer`**: nội dung đặt cạnh từng component hoặc [tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md), biên dịch lúc build, có key được định kiểu, routing bản địa hóa, sitemap, dịch bằng AI, trình chỉnh sửa trực quan và Intlayer Studio.

Trên TanStack Start, khác biệt nằm ở routing và server rendering: Intlayer gắn vào router dựa trên file, `head` và pre-rendering. Xem [vì sao chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md) và [benchmark i18n cho TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md).

- [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md)
- [Giải pháp i18n tốt nhất cho TanStack Start: benchmark 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)

</Question>
<Question title="i18n làm tăng kích thước bundle TanStack Start của tôi bao nhiêu?">

Trang không tải về phần text mà nó không hiển thị: compiler thay các lời gọi `useIntlayer` bằng đúng các mục mà component dùng, và [từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md) tách chúng theo ngôn ngữ. Intlayer giảm kích thước bundle và trang đến 50%. Xem [tối ưu bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md).

- [từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [Giải pháp i18n tốt nhất cho TanStack Start: benchmark 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)

</Question>
<Question title="Tôi có thể di chuyển từ react-i18next hoặc react-intl mà không cần viết lại component không?">

Có. Các [adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) cung cấp cùng API với `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` và `Lingui`, nhưng đọc dictionary của Intlayer. Component của bạn giữ nguyên. Để chuyển dần sang `useIntlayer`, hãy làm theo các [hướng dẫn di chuyển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration.md).

- [hướng dẫn di chuyển react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_react-i18next_to_intlayer.md)
- [hướng dẫn di chuyển i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md)
- [các adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Trỏ một [quy tắc nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) tới các tệp JSON hoặc gettext PO của bạn, Intlayer sẽ đọc và ghi chúng tại chỗ. Ở v9, hãy dùng plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) và [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md). Các tệp `.content` cũng có thể được tách [theo ngôn ngữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md).

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md) lấy văn bản ra khỏi component và ghi một tệp `.content` bên cạnh mỗi component.

[Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) làm điều tương tự ở mỗi lần build.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

Cả hai đều dựa trên phân tích tĩnh: text chỉ tồn tại lúc runtime, như mã lỗi API hay trường CMS, vẫn phải được khai báo. Trong codebase lớn, compiler cũng cần vài chú thích để phân biệt text hiển thị với logic như `className="active"`. Với [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md), bạn tự rà soát kết quả.

- [Lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

</Question>
<Question title="Có những công cụ editor và AI agent nào có sẵn?">

Năm công cụ, tất cả đều là tùy chọn:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)**: mở tệp nội dung của một khóa `useIntlayer`, trích xuất văn bản của component, và chạy `build`, `fill` và `test`.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**: điều hướng tương tự trong các trình soạn thảo khác, kèm xem trước và tự động hoàn thành khóa.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)**: cho phép trợ lý AI đọc tài liệu hiện hành và chạy các lệnh như `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**: dạy cho AI agent cách bạn thiết lập định tuyến và các loại nội dung.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)**: quy tắc `no-raw-text` đánh dấu văn bản viết cứng trong mã.

</Question>
<Question title="Intlayer có hỗ trợ server side rendering và prerender trong TanStack Start không?">

Có. Nội dung được xử lý trong quá trình SSR, và bước 17 pre-render một tài liệu tĩnh cho mỗi route bản địa hóa, kèm sitemap bản địa hóa.

</Question>
<Question title="Làm cách nào để thêm thẻ hreflang và sitemap được bản địa hóa?">

Hàm `generateSitemap`, trong route `src/routes/sitemap[.]xml.ts`, thêm các mục `xhtml:link` liên kết các phiên bản ngôn ngữ của từng trang (bước 17). Về metadata trong `head`, xem bước 13.

</Question>
<Question title="Tôi có bắt buộc phải đưa locale vào URL không?">

Không. `routing.mode` chấp nhận `"prefix-no-default"` (mặc định: `/about` và `/fr/about`), `"prefix-all"`, `"no-prefix"` và `"search-params"`. Mỗi ngôn ngữ cũng có thể có [domain riêng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/custom_domains.md). Trong mọi trường hợp, `getMultilingualUrls` tạo các liên kết `hreflang`. Xem [cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Question>
<Question title="Làm cách nào để tạo bộ chuyển đổi ngôn ngữ giữ nguyên tuyến đường hiện tại?">

`useLocale` trả về locale hiện tại, các locale khả dụng và `setLocale`, hàm lưu lại lựa chọn. `LocalizedLink` có prop `locale` sẽ liên kết đến trang hiện tại bằng ngôn ngữ đó (bước 10).

</Question>
<Question title="Làm cách nào để xử lý các trang 404 trên các tuyến đường được bản địa hóa?">

Bước 15 trình bày việc này. `validatePrefix` cho biết segment locale có phải locale đã khai báo hay không, nên `/xx/about` trả về 404 thật. Nếu không có nó, tiền tố lạ vẫn được xử lý và công cụ tìm kiếm sẽ index một trang trùng lặp.

</Question>
<Question title="Làm cách nào để tự động dịch ứng dụng TanStack Start bằng AI?">

Chạy [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md). Lệnh này dịch nội dung còn thiếu bằng nhà cung cấp AI và API key của chính bạn. Trong [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md), thêm `--git-diff` để chỉ dịch những gì đã thay đổi trên branch.

- [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)
- [Tích hợp CI/CD của Intlayer cho bản dịch](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md)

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

Trong [trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), họ nhấp vào một văn bản của ứng dụng đang chạy, và thay đổi được ghi vào tệp nội dung của bạn. Trong [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md), nội dung được quản lý bên ngoài code, và [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md) cập nhật ứng dụng mà không cần deploy.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Question>
<Question title="Chi phí của trình chỉnh sửa trực quan là bao nhiêu? Nó có dư thừa nếu tôi không cần đến không?">

Không tốn gì nếu bạn không bật [trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md).

- [Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)

Khi bật, nó thêm khoảng 5 KB, chỉ được tải khi trình soạn thảo đang hoạt động. Bản thân giao diện chạy trong một ứng dụng riêng.

</Question>
<Question title="Intlayer có phải là mã nguồn mở và miễn phí không?">

Có, theo giấy phép Apache 2.0, bao gồm cả dự án thương mại. Điều này áp dụng cho thư viện, CLI, compiler và trình soạn thảo trực quan. Intlayer Studio bản hosted là dịch vụ trả phí tùy chọn, và bạn có thể [tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [tự lưu trữ (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>

</FAQ>
