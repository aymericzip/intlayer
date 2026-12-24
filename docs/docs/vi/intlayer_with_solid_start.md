---
createdAt: 2025-08-06
updatedAt: 2026-12-23
priority: 9
title: "Solid Start i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn"
description: "Thiết lập Intlayer trong SolidStart: định tuyến locale render phía server, nội dung dịch có tính phản ứng, hreflang và sitemap đa ngôn ngữ."
keywords:
  - Internationalization
  - Documentation
  - Intlayer
  - SolidStart
  - Solid
  - i18n
  - TypeScript
  - Locale Routing
  - Sitemap
slugs:
  - doc
  - environment
  - solid-start
applicationTemplate: https://github.com/aymericzip/intlayer-solid-start-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Dùng content rules thay vì `contentDir` và `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Dùng `localize` cho link và điều hướng đã bản địa hóa"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Làm rõ rằng SolidStart yêu cầu Solid 1.9"
  - version: 9.8.2
    date: 2026-11-18
    changes: "Bổ sung tài liệu hỗ trợ Solid 1 và Solid 2"
  - version: 9.1.3
    date: 2025-08-06
    changes: "Initial history"
author: aymericzip
---

# Dịch trang web SolidStart của bạn bằng Intlayer

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="Giải pháp i18n tốt nhất cho Vite và Solid? Khám phá Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?si=VaKmrYMmXjo3xpk2"/>

  </Tab>
  <Tab label="Mã nguồn" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-solid-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cách quốc tế hóa ứng dụng của bạn bằng Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>

<Tab label="Demo" value="demo">

<iframe
  src="https://solid-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer Solid Start Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Mục lục

<TOC/>

Hướng dẫn này thiết lập ứng dụng SolidStart **render phía server**: locale được phát hiện từ request, server render trang bằng ngôn ngữ đó và phát ra các tín hiệu `<html lang>`, `hreflang` và sitemap mà công cụ tìm kiếm cần.

## Tại sao chọn Intlayer thay vì các giải pháp khác?

Intlayer khác `@solid-primitives/i18n` và `i18next` ở điểm nào:

<AccordionGroup>
<Accordion header="Hỗ trợ Solid toàn diện">

Intlayer được tối ưu hóa để hoạt động hoàn hảo với Solid bằng cách cung cấp **phạm vi nội dung ở cấp độ thành phần**, **dịch thuật phản ứng (reactive)** và tất cả các tính năng cần thiết để mở rộng quy mô quốc tế hóa (i18n).

</Accordion>
<Accordion header="Kích thước bundle">

Một trang chỉ tải nội dung mà các component của nó dùng, không tải cả tệp JSON. Nhờ đó kích thước bundle và trang của bạn giảm xuống. Trong [benchmark Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md), `solid-i18next` nặng hơn `solid-intlayer` khoảng 3,5×, còn `@tolgee/web` nặng hơn khoảng 3,0×.

</Accordion>
<Accordion header="Khả năng bảo trì">

Giới hạn phạm vi nội dung của ứng dụng **giúp dễ dàng bảo trì** cho các ứng dụng quy mô lớn. Bạn có thể nhân bản hoặc xóa một thư mục tính năng duy nhất mà không gánh nặng tinh thần phải xem lại toàn bộ mã nguồn nội dung của mình. Ngoài ra, Intlayer được **kiểu hóa hoàn toàn (fully typed)** để đảm bảo độ chính xác cho nội dung của bạn.

</Accordion>
<Accordion header="AI Agent">

Đặt nội dung cùng vị trí **giảm bớt ngữ cảnh cần thiết** cho các Mô hình Ngôn ngữ Lớn (LLM). Intlayer cũng đi kèm với một bộ công cụ, chẳng hạn như **CLI** để kiểm tra các bản dịch còn thiếu, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)** và **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**, để giúp trải nghiệm nhà phát triển (DX) trở nên mượt mà hơn nữa cho các AI agent.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)

</Accordion>
<Accordion header="Tự động hóa">

`intlayer fill` dịch nội dung còn thiếu, kể cả trong CI/CD, bằng LLM bạn chọn: bạn chỉ trả tiền cho nhà cung cấp AI của mình. Trình biên dịch trích xuất văn bản của các component, và Intlayer Studio dịch ở chế độ nền:

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Việc kết nối các tệp JSON khổng lồ với các thành phần có thể dẫn đến các vấn đề về hiệu suất và tính phản ứng. Intlayer tối ưu hóa việc tải nội dung của bạn tại thời điểm build.

</Accordion>
<Accordion header="Mở rộng quy mô với những người không phải lập trình viên">

Không chỉ là một giải pháp i18n, Intlayer cung cấp một **[trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) tự host** và một **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** để giúp bạn quản lý nội dung đa ngôn ngữ theo **thời gian thực**, giúp việc hợp tác với biên dịch viên, người viết nội dung và các thành viên khác trong nhóm trở nên liền mạch. Nội dung có thể được lưu trữ cục bộ và/hoặc từ xa.

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Hướng dẫn từng bước để thiết lập Intlayer trong ứng dụng SolidStart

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
npm install intlayer solid-intlayer vite-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer solid-intlayer vite-intlayer
```

```bash packageManager="yarn"
yarn add intlayer solid-intlayer vite-intlayer
```

```bash packageManager="bun"
bun add intlayer solid-intlayer vite-intlayer
```

- **intlayer**

  Gói cốt lõi cung cấp các công cụ quốc tế hóa để quản lý cấu hình, dịch thuật, [khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md), biên dịch và [các lệnh CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md).

- **solid-intlayer**

  Gói tích hợp Intlayer với ứng dụng Solid. Nó cung cấp các context provider và hook cho quốc tế hóa trong Solid.

> `solid-intlayer` hỗ trợ cả Solid 1.9 và Solid 2 với cùng một package và cùng một API. SolidStart vẫn yêu cầu Solid 1.9, nên hướng dẫn này dùng Solid 1. Khi SolidStart chuyển sang Solid 2, code Intlayer của bạn vẫn giữ nguyên.

- **vite-intlayer**

  Bao gồm plugin Vite để tích hợp Intlayer với [Vite bundler](https://vite.dev/guide/why.html#why-bundle-for-production), cũng như trình xử lý định tuyến locale để phát hiện locale ưu tiên của người dùng, quản lý cookie và xử lý chuyển hướng URL.

> `vite-intlayer` ở đây là một mối bận tâm phía server, không chỉ ở thời điểm build: nó cung cấp trình xử lý yêu cầu mà server Nitro của SolidStart chạy. Giữ nó trong `dependencies` là lựa chọn mặc định an toàn, bạn chỉ nên chuyển nó sang `devDependencies` nếu bạn triển khai thư mục `.output` đã được build, nơi Nitro tích hợp trực tiếp trình xử lý đó vào.

</Step>
<Step number={3} title="Cấu hình dự án của bạn">

Tạo tệp cấu hình để định cấu hình ngôn ngữ cho ứng dụng của bạn:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Các locale khác của bạn
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
  },
};

export default config;
```

Với `prefix-no-default`, locale mặc định được phục vụ từ các URL không có tiền tố:

```plaintext
/            /about          → Tiếng Anh (locale mặc định)
/fr          /fr/about       → Tiếng Pháp
/es          /es/about       → Tiếng Tây Ban Nha
```

> Thông qua tệp cấu hình này, bạn có thể thiết lập các URL được địa phương hóa, chuyển hướng middleware, tên cookie, vị trí và phần mở rộng của các khai báo nội dung, tắt nhật ký Intlayer trong console, và nhiều hơn nữa. Để xem danh sách đầy đủ các tham số khả dụng, hãy tham khảo [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Step>
<Step number={4} title="Tích hợp Intlayer vào Cấu hình Vite của bạn">

Thêm plugin Intlayer vào cấu hình của bạn:

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [solidStart(), nitro(), intlayer()],
});
```

> Plugin Vite `intlayer()` xây dựng các tệp khai báo nội dung của bạn, theo dõi chúng ở chế độ phát triển và định nghĩa các biến môi trường Intlayer bên trong ứng dụng. Nó cũng cung cấp các alias giúp tối ưu hóa hiệu suất.

### Định tuyến locale đi kèm với plugin

SolidStart chạy trên [Nitro](https://nitro.build), và `intlayer()` đăng ký trình xử lý định tuyến locale của nó trực tiếp vào đường ống server của Nitro (thông qua tùy chọn `routing.enableProxy`, luôn bật trừ khi đặt là `false`). Không cần kết nối thêm điều gì: trên server đã build, mọi yêu cầu đều được kiểm tra trước khi đến được router, và

- locale được đọc từ tiền tố URL, sau đó đến cookie `INTLAYER_LOCALE`, rồi đến header `Accept-Language`;
- URL không có tiền tố sẽ được chuyển hướng đến bản tương ứng được địa phương hóa khi locale được xác định không phải là locale mặc định (`/` → `/fr`);
- URL có tiền tố dư thừa sẽ được chuyển hướng trở lại dạng chuẩn của nó (`/en/about` → `/about`);
- cookie locale được ghi lại vào response.

</Step>
<Step number={5} title="Khai báo Nội dung của bạn">

Tạo và quản lý các khai báo nội dung của bạn để lưu trữ bản dịch:

```tsx fileName="src/contents/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";

const homeContent = {
  key: "home-page",
  content: {
    title: t({
      en: "Hello world!",
      fr: "Bonjour le monde !",
      es: "¡Hola mundo!",
    }),
    metaTitle: "SolidStart + Intlayer",
    metaDescription: t({
      en: "A SolidStart application internationalized with Intlayer.",
      fr: "Une application SolidStart internationalisée avec Intlayer.",
      es: "Una aplicación SolidStart internacionalizada con Intlayer.",
    }),
    documentation: t({
      en: "Visit start.solidjs.com to learn how to build SolidStart apps.",
      fr: "Visitez start.solidjs.com pour apprendre à créer des applications SolidStart.",
      es: "Visita start.solidjs.com para aprender a crear aplicaciones SolidStart.",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/contents/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home-page",
  "content": {
    "title": {
      "$t": {
        "en": "Hello world!",
        "fr": "Bonjour le monde !",
        "es": "¡Hola mundo!"
      }
    },
    "metaTitle": "SolidStart + Intlayer",
    "metaDescription": {
      "$t": {
        "en": "A SolidStart application internationalized with Intlayer.",
        "fr": "Une application SolidStart internationalisée avec Intlayer.",
        "es": "Una aplicación SolidStart internacionalizada con Intlayer."
      }
    },
    "documentation": {
      "$t": {
        "en": "Visit start.solidjs.com to learn how to build SolidStart apps.",
        "fr": "Visitez start.solidjs.com pour apprendre à créer des applications SolidStart.",
        "es": "Visita start.solidjs.com para aprender a crear aplicaciones SolidStart."
      }
    }
  }
}
```

> ⚠️ **Lưu ý đặc thù của SolidStart**: mọi tệp `.ts` / `.tsx` dưới `src/routes` đều trở thành một route, và tệp `.content.ts` có một export mặc định, nên nó sẽ bị nhận diện là một trang. Giữ các khai báo nội dung của **trang** ngoài thư mục routes (`src/contents/` hoạt động tốt). Nội dung của **thành phần (component)** có thể giữ cùng vị trí, vì `src/components` không bị quét bởi router dựa trên hệ thống tệp.

> Khai báo nội dung có thể được định nghĩa ở bất kỳ đâu trong ứng dụng: tất cả file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` của dự án đều được đọc. Để giới hạn nơi tìm kiếm, hãy dùng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).
>
> Để biết thêm chi tiết, hãy tham khảo [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

- [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

</Step>
<Step number={6} title="Thêm định tuyến được địa phương hóa">

Mục tiêu của bước này là cung cấp cho mỗi ngôn ngữ URL riêng, giúp các công cụ tìm kiếm lập chỉ mục.

Di chuyển các trang của bạn vào dưới một **segment động tùy chọn**. Trong router dựa trên hệ thống tệp của SolidStart, `[[locale]]` sẽ biên dịch thành mẫu đường dẫn `:locale?`:

```plaintext
src/routes/
  [[locale]].tsx          ← layout xác thực segment
  [[locale]]/
    index.tsx             → /        và /fr        và /es
    about.tsx             → /about   và /fr/about  và /es/about
  [...404].tsx            → bắt tất cả các trường hợp khác
```

Nhiệm vụ duy nhất của tệp layout là giới hạn segment vào locale đã được cấu hình:

```tsx fileName="src/routes/[[locale]].tsx" codeFormat="typescript"
import type { RouteSectionProps } from "@solidjs/router";
import { locales } from "intlayer";

export const route = {
  matchFilters: {
    locale: locales,
  },
};

export default function LocaleLayout(props: RouteSectionProps) {
  return <>{props.children}</>;
}
```

`@solidjs/router` mở rộng `:locale?` thành hai mẫu, một có segment và một không, và thử chúng theo thứ tự độ ưu tiên giảm dần. `matchFilters` là yếu tố tạo nên sự khác biệt giữa thiết lập hoạt động tốt và thiết lập gây nhầm lẫn:

| URL         | Không có `matchFilters`                                 | Có `matchFilters`                             |
| ----------- | ------------------------------------------------------- | --------------------------------------------- |
| `/fr/about` | Trang giới thiệu tiếng Pháp                             | Trang giới thiệu tiếng Pháp                   |
| `/about`    | Trang giới thiệu (segment tĩnh thắng)                   | Trang giới thiệu                              |
| `/unknown`  | **Trang chủ**, một cách thầm lặng, với `locale=unknown` | Không khớp → chuyển sang trang 404 bắt tất cả |

> Ưu tiên `[locale]` (bắt buộc) hơn `[[locale]]` nếu bạn sử dụng chế độ định tuyến `'prefix-all'`, và loại bỏ hoàn toàn segment cho `'no-prefix'` hoặc `'search-params'`.

</Step>
<Step number={7} title="Cung cấp locale cho ứng dụng của bạn">

URL là nguồn sự thật duy nhất cho locale: middleware đã chuyển hướng yêu cầu đến đường dẫn được địa phương hóa, vì vậy việc đọc đường dẫn trong root layout giữ cho việc render trên server và hydration trên client đồng bộ, đồng thời làm cho mọi điều hướng phía client tự động cập nhật locale.

```tsx fileName="src/app.tsx" codeFormat="typescript"
import { MetaProvider } from "@solidjs/meta";
import { Router, useLocation } from "@solidjs/router";
import { FileRoutes } from "@solidjs/start/router";
import { defaultLocale, getHTMLTextDir, getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "solid-intlayer";
import { createEffect, type ParentProps, Suspense } from "solid-js";
import { isServer } from "solid-js/web";
import { Nav } from "~/components/Nav";
import "./app.css";

const RootLayout = (props: ParentProps) => {
  const location = useLocation();
  const locale = () => getLocaleFromPath(location.pathname) ?? defaultLocale;

  // Server render <html> trong entry-server.tsx; điều hướng phía client
  // giữa các locale phải tự cập nhật các thuộc tính.
  createEffect(() => {
    if (isServer) return;

    document.documentElement.lang = locale();
    document.documentElement.dir = getHTMLTextDir(locale());
  });

  return (
    <MetaProvider>
      <IntlayerProvider locale={locale()}>
        <Nav />
        <Suspense>{props.children}</Suspense>
      </IntlayerProvider>
    </MetaProvider>
  );
};

export default function App() {
  return (
    <Router root={RootLayout}>
      <FileRoutes />
    </Router>
  );
}
```

> `IntlayerProvider` phản ứng với prop `locale` của nó, vì vậy việc truyền cuộc gọi accessor `locale()` bên trong JSX là đủ, Solid biên dịch nó thành một getter, và toàn bộ cây component sẽ render lại theo ngôn ngữ mới khi URL thay đổi.

</Step>
<Step number={8} title="Thiết lập thuộc tính lang và dir cho HTML trên server">

Thẻ `<html>` được render bởi `entry-server.tsx`, nằm ngoài `Router`. Thay vào đó, hãy đọc locale từ URL của yêu cầu:

```tsx fileName="src/entry-server.tsx" codeFormat="typescript"
// @refresh reload
import { createHandler, StartServer } from "@solidjs/start/server";
import { defaultLocale, getHTMLTextDir, getLocaleFromPath } from "intlayer";
import { getRequestEvent } from "solid-js/web";

export default createHandler(() => (
  <StartServer
    document={({ assets, children, scripts }) => {
      const url = getRequestEvent()?.request.url ?? "/";
      const locale = getLocaleFromPath(url) ?? defaultLocale;

      return (
        <html dir={getHTMLTextDir(locale)} lang={locale}>
          <head>
            <meta charset="utf-8" />
            <meta
              name="viewport"
              content="width=device-width, initial-scale=1"
            />
            <link rel="icon" href="/favicon.ico" />
            {assets}
          </head>
          <body>
            <div id="app">{children}</div>
            {scripts}
          </body>
        </html>
      );
    }}
  />
));
```

Bây giờ, các trình thu thập thông tin (crawlers) nhận được đúng ngôn ngữ ngay từ byte đầu tiên:

```html
<html dir="ltr" lang="fr"></html>
```

</Step>
<Step number={9} title="Sử dụng Intlayer trong các Trang của bạn">

Truy cập các từ điển nội dung trong toàn bộ ứng dụng của bạn:

```tsx fileName="src/routes/[[locale]]/index.tsx" codeFormat="typescript"
import { Meta, Title } from "@solidjs/meta";
import { useIntlayer } from "solid-intlayer";
import Counter from "~/components/Counter";

export default function Home() {
  const content = useIntlayer("home-page");

  return (
    <main>
      <Title>{content.metaTitle.value}</Title>
      <Meta content={content.metaDescription.value} name="description" />
      <h1>{content.title}</h1>
      <Counter />
      <p>{content.documentation}</p>
    </main>
  );
}
```

> Trong Solid, `useIntlayer` trả về nội dung phản ứng (ví dụ: `content`). Bạn có thể truy cập các thuộc tính của nó trực tiếp.

> Nếu bạn muốn sử dụng nội dung của mình trong một thuộc tính kiểu `string`, chẳng hạn như `alt`, `title`, `href`, `aria-label`, v.v., bạn có thể sử dụng giá trị của hàm, như:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> Để tìm hiểu thêm về hook `useIntlayer`, hãy tham khảo [tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useIntlayer.md).

- [useIntlayer Hook Documentation | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useIntlayer.md)

Các nút nội dung không chỉ giới hạn ở các bản dịch đơn thuần. Ví dụ, một bộ đếm số nhiều:

```typescript fileName="src/components/Counter.content.ts" codeFormat="typescript"
import { type Dictionary, plural, t } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    clicks: plural({
      one: t({
        en: "{{count}} click",
        fr: "{{count}} clic",
        es: "{{count}} clic",
      }),
      other: t({
        en: "{{count}} clicks",
        fr: "{{count}} clics",
        es: "{{count}} clics",
      }),
    }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/Counter.tsx" codeFormat="typescript"
import { useIntlayer } from "solid-intlayer";
import { createSignal } from "solid-js";

export default function Counter() {
  const [count, setCount] = createSignal(0);
  const content = useIntlayer("counter");

  return (
    <button onClick={() => setCount(count() + 1)} type="button">
      {content.clicks(count())}
    </button>
  );
}
```

`plural()` lựa chọn danh mục thông qua `Intl.PluralRules` cho locale đang hoạt động, do đó các ngôn ngữ có nhiều hơn hai dạng số nhiều vẫn hoạt động mà không cần thêm code.

</Step>
<Step number={10} title="Tạo Thành phần Link được Địa phương hóa">

Chọn một trong ba cách: một component nhỏ (nhẹ nhất), `localize()` (giữ nguyên kiểu của router) hoặc tùy chọn `navigation` của plugin (không cần đổi import, phù hợp với ứng dụng có sẵn).

<Tabs group="localized-link">
  <Tab label="Component" value="component">

Một component bản địa hóa đích đến bằng `localizeHref`:

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat="typescript"
import { A } from "@solidjs/router";
import { localizeHref } from "intlayer";
import type { ComponentProps } from "solid-js";
import { useLocale } from "solid-intlayer";

export const LocalizedLink = (props: ComponentProps<typeof A>) => {
  const { locale } = useLocale();

  return <A {...props} href={localizeHref(props.href, locale())} />;
};
```

- Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.

Trong code, bản địa hóa đích đến theo cùng cách. Với hook bên dưới, `navigate("/about")` sẽ đi tới `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts" codeFormat="typescript"
import { type NavigateOptions, useNavigate } from "@solidjs/router";
import { localizeHref } from "intlayer";
import { useLocale } from "solid-intlayer";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: string, options?: Partial<NavigateOptions>) =>
    navigate(localizeHref(to, locale()), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Bọc `A` (`@solidjs/router`) bằng `localize`: props và kiểu dữ liệu được giữ nguyên, còn các URL nội bộ được bản địa hóa theo locale hiện tại. Người dùng nói tiếng Pháp nhấp vào `/about` sẽ đến `/fr/about`.

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat="typescript"
import { A } from "@solidjs/router";
import { localize } from "solid-intlayer/navigation";

export const LocalizedLink = localize(A);
```

- Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.
- Truyền `locale` để liên kết tới locale khác: `<LocalizedLink href="/about" locale="es">` trỏ tới `/es/about`.

`localize` cũng bọc các hook điều hướng. Với hook bên dưới, `navigate("/about")` sẽ đi tới `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts" codeFormat="typescript"
import { useNavigate } from "@solidjs/router";
import { localize } from "solid-intlayer/navigation";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

Tùy chọn `navigation` bản địa hóa `A`, `Navigate`, `useNavigate` (`@solidjs/router`) lúc build, chỉ trong code của bạn: import giữ nguyên và `<A href="/about">` sẽ đi tới `/fr/about`.

```ts fileName="vite.config.ts"
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { solidRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    solidStart(),
    nitro(),
    intlayer({ navigation: solidRouterNavigation() }),
  ],
});
```

Với plugin, link sẽ theo ngôn ngữ hiện tại. Với link sang ngôn ngữ khác, như trong bộ chuyển ngôn ngữ, hãy dùng `localize()` và prop `locale` của nó (tab trước).

  </Tab>
</Tabs>

```tsx fileName="src/components/Nav.tsx" codeFormat="typescript"
import { useIntlayer } from "solid-intlayer";
import type { Component } from "solid-js";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { LocalizedLink } from "./LocalizedLink";

export const Nav: Component = () => {
  const content = useIntlayer("nav");

  return (
    <nav>
      <LocalizedLink href="/">{content.home}</LocalizedLink>
      <LocalizedLink href="/about">{content.about}</LocalizedLink>
      <LocaleSwitcher />
    </nav>
  );
};
```

`Nav` đọc file nội dung `nav` với các trường `home` và `about`. Việc viết `href="/about"` một lần giờ đây sẽ tạo ra `/about`, `/fr/about` hoặc `/es/about` tùy thuộc vào locale đang hoạt động, không cần thêm tiền tố thủ công ở bất kỳ đâu trên các trang của bạn.

</Step>
<Step number={11} title="Tạo Thành phần Chuyển đổi Locale">

Render bộ chuyển đổi dưới dạng **thẻ anchor thực sự** thay vì `<select>`: mỗi ngôn ngữ của trang hiện tại trở thành một liên kết có thể thu thập thông tin và có thể mở trong thẻ mới, điều mà trình điều khiển chỉ bằng JavaScript không thể cung cấp.

`getPathWithoutLocale` loại bỏ segment locale khỏi đường dẫn hiện tại, và `getLocalizedUrl` xây dựng lại nó cho locale đích, để các liên kết tuân theo chế độ định tuyến của bạn mà không cần hard-code bất kỳ điều gì. Việc điều hướng là thứ thay đổi locale được render, route `[[locale]]` suy ra locale từ URL, trong khi `setLocale` lưu lựa chọn vào cookie `INTLAYER_LOCALE` để lần truy cập sau vào URL không có locale sẽ giải quyết về cùng một ngôn ngữ. Component này đọc file nội dung `locale-switcher` với một trường duy nhất, `label`.

```tsx fileName="src/components/LocaleSwitcher.tsx" codeFormat={["typescript", "esm"]}
import { A, useLocation } from "@solidjs/router";
import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "solid-intlayer";
import { type Component, For } from "solid-js";

export const LocaleSwitcher: Component = () => {
  const content = useIntlayer("locale-switcher");
  const location = useLocation();
  const { locale, setLocale, availableLocales } = useLocale();

  // Đường dẫn chuẩn (không có locale) của trang đang hiển thị
  const pathWithoutLocale = () => getPathWithoutLocale(location.pathname);

  return (
    <div>
      <button
        aria-label={content.label.value}
        popoverTarget="localePopover"
        type="button"
      >
        {getLocaleName(locale())}
      </button>
      <div id="localePopover" popover="auto">
        <For each={availableLocales}>
          {(localeItem) => (
            <A
              dir={getHTMLTextDir(localeItem)}
              // Chỉ khớp chính xác, để liên kết locale mặc định không bị đánh dấu
              // hoạt động trên mọi trang
              end
              href={getLocalizedUrl(pathWithoutLocale(), localeItem)}
              hreflang={localeItem}
              lang={localeItem}
              onClick={() => setLocale(localeItem)}
              // Đảm bảo nút "quay lại" của trình duyệt trở về trang trước đó
              replace
            >
              {/* Ngôn ngữ theo locale của chính nó - ví dụ: Français */}
              {getLocaleName(localeItem)}
            </A>
          )}
        </For>
      </div>
    </div>
  );
};
```

> Trong Solid, `locale` từ `useLocale` là một **signal accessor**. Sử dụng `locale()` (có dấu ngoặc đơn) để đọc giá trị hiện tại của nó một cách phản ứng.
>
> `getLocaleName(localeItem)` render mỗi ngôn ngữ bằng chính ngôn ngữ đó, `English / Français / Español`. Truyền tham số thứ hai để dịch tên ngôn ngữ sang ngôn ngữ đang hiển thị: `getLocaleName(localeItem, locale())` trả về `English / French / Spanish` bằng tiếng Anh, `Anglais / Français / Espagnol` bằng tiếng Pháp.
>
> `<A>` đã tự động thiết lập `aria-current="page"` trên liên kết khớp với URL hiện tại, nên không cần thêm gì cho việc đó. `replace` được đọc từ thuộc tính được render bởi router: nó thay thế mục lịch sử thay vì đẩy thêm một mục mới, để nút "quay lại" của trình duyệt trở về trang đã truy cập trước khi chuyển đổi thay vì trở về cùng trang đó ở ngôn ngữ trước.
>
> `dir` và `hreflang` trên mỗi liên kết giữ cho tên ngôn ngữ viết từ phải sang trái được định hướng đúng và báo cho các công cụ hỗ trợ cũng như trình thu thập thông tin biết mỗi liên kết trỏ đến ngôn ngữ nào.
>
> Để tìm hiểu thêm về hook `useLocale`, hãy tham khảo [tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useLocale.md).

- [useLocale Hook Documentation | solid-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useLocale.md)

</Step>
<Step number={12} title="Phát ra các liên kết canonical và hreflang" isOptional={true}>

Các chú thích `hreflang` báo cho các công cụ tìm kiếm biết rằng `/about`, `/fr/about` và `/es/about` là cùng một trang ở các ngôn ngữ khác nhau. `getMultilingualUrls` suy ra chúng từ đường dẫn chuẩn (không có locale), tuân theo chế độ định tuyến của bạn, nên không có gì bị hard-code:

```tsx fileName="src/components/AlternateLinks.tsx" codeFormat="typescript"
import {
  defaultLocale,
  getMultilingualUrls,
  getPathWithoutLocale,
} from "intlayer";
import { type Component, For } from "solid-js";

export type AlternateLinksProps = {
  /** URL tuyệt đối của trang đang được render. */
  url: string;
};

export const AlternateLinks: Component<AlternateLinksProps> = (props) => {
  const multilingualUrls = () => {
    const { origin, pathname } = new URL(props.url);

    return Object.entries(
      getMultilingualUrls(`${origin}${getPathWithoutLocale(pathname)}`)
    );
  };

  const canonicalUrl = () =>
    new URL(props.url).origin + new URL(props.url).pathname;

  return (
    <>
      <link href={canonicalUrl()} rel="canonical" />
      <For each={multilingualUrls()}>
        {([locale, localizedUrl]) => (
          <link href={localizedUrl} hreflang={locale} rel="alternate" />
        )}
      </For>
      <link
        href={
          multilingualUrls().find(([locale]) => locale === defaultLocale)?.[1]
        }
        hreflang="x-default"
        rel="alternate"
      />
    </>
  );
};
```

Render nó trong thẻ head của tài liệu, nơi URL yêu cầu khả dụng:

```tsx fileName="src/entry-server.tsx" codeFormat="typescript"
import { AlternateLinks } from "~/components/AlternateLinks";

// … bên trong <head>, bên cạnh các thẻ meta khác:
<AlternateLinks url={url} />;
```

`GET /fr/about` sau đó sẽ trả về:

```html
<link href="https://example.com/fr/about" rel="canonical" />
<link href="https://example.com/about" hreflang="en" rel="alternate" />
<link href="https://example.com/fr/about" hreflang="fr" rel="alternate" />
<link href="https://example.com/es/about" hreflang="es" rel="alternate" />
<link href="https://example.com/about" hreflang="x-default" rel="alternate" />
```

</Step>
<Step number={13} title="Quản lý trang không tìm thấy (404)" isOptional={true}>

Một splat route ở thư mục gốc của `src/routes` sẽ bắt mọi đường dẫn mà segment locale không khớp, bao gồm các tiền tố locale không hợp lệ bị từ chối bởi `matchFilters`. Trang này đọc file nội dung `not-found-page` với các trường `metaTitle`, `title` và `backHome`. Vì locale vẫn đến từ URL thông qua root layout, trang 404 sẽ hiển thị bằng ngôn ngữ của người truy cập:

```tsx fileName="src/routes/[...404].tsx" codeFormat="typescript"
import { Title } from "@solidjs/meta";
import { HttpStatusCode } from "@solidjs/start";
import { useIntlayer } from "solid-intlayer";
import { LocalizedLink } from "~/components/LocalizedLink";

export default function NotFound() {
  const content = useIntlayer("not-found-page");

  return (
    <main>
      <Title>{content.metaTitle.value}</Title>
      <HttpStatusCode code={404} />
      <h1>{content.title}</h1>
      <LocalizedLink href="/">{content.backHome}</LocalizedLink>
    </main>
  );
}
```

| Yêu cầu           | Kết quả                                      |
| ----------------- | -------------------------------------------- |
| `/xx`             | `404`, `xx` không phải là locale đã cấu hình |
| `/nonexistent`    | `404` theo locale mặc định                   |
| `/fr/nonexistent` | `404` bằng tiếng Pháp (`Page introuvable`)   |

</Step>
<Step number={14} title="Tạo sitemap đa ngôn ngữ" isOptional={true}>

`generateSitemap` của Intlayer thêm các liên kết thay thế `xhtml:link` của mọi locale vào từng path, nên route chỉ cần liệt kê các path chuẩn không có locale.

> Không giống như các trình tạo cơ bản chỉ phát ra các URL phẳng, Intlayer kết nối các liên kết hai chiều giữa mọi biến thể địa phương hóa của mỗi trang, giúp các công cụ tìm kiếm liên kết các URL địa phương hóa và phục vụ đúng URL cho đúng đối tượng.

SolidStart chuyển đổi một tệp xuất ra phương thức HTTP thành một API route và loại bỏ phần mở rộng `.ts` khỏi đường dẫn, do đó `src/routes/sitemap.xml.ts` được phục vụ tại `/sitemap.xml`:

```typescript fileName="src/routes/sitemap.xml.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { APIEvent } from "@solidjs/start/server";
import { generateSitemap } from "intlayer";

export const GET = (_event: APIEvent) => {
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
};
```

```xml fileName="output of GET /sitemap.xml"
<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
>
  <url>
    <loc>https://example.com/</loc>
    <changefreq>daily</changefreq>
    <priority>1</priority>
    <xhtml:link rel="alternate" hreflang="en" href="https://example.com/"/>
    <xhtml:link rel="alternate" hreflang="fr" href="https://example.com/fr"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://example.com/es"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/"/>
  </url>
  <url>
    <loc>https://example.com/about</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
    <xhtml:link rel="alternate" hreflang="en" href="https://example.com/about"/>
    <xhtml:link rel="alternate" hreflang="fr" href="https://example.com/fr/about"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://example.com/es/about"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/about"/>
  </url>
</urlset>
```

> Các API route không hỗ trợ các tham số tùy chọn, vì vậy hãy giữ tệp này ở thư mục gốc của `src/routes`, bên ngoài segment `[[locale]]`. Sitemap đã chứa mọi locale.

Bạn có thể xây dựng `robots.txt` theo cách tương tự với `getMultilingualUrls`, để các mục `Disallow` bao phủ mọi cách viết địa phương hóa của đường dẫn nhạy cảm:

```typescript fileName="src/routes/robots.txt.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { getMultilingualUrls } from "intlayer";

const disallowedPaths = ["/admin", "/private"].flatMap((path) =>
  Object.values(getMultilingualUrls(path))
);

export const GET = () =>
  new Response(
    [
      "User-agent: *",
      "Allow: /",
      ...disallowedPaths.map((path) => `Disallow: ${path}`),
      "",
      `Sitemap: https://example.com/sitemap.xml`,
    ].join("\n"),
    { headers: { "Content-Type": "text/plain" } }
  );
```

</Step>
<Step number={15} title="Lấy locale trong các hàm server của bạn" isOptional={true}>

Bạn có thể muốn truy cập locale hiện tại từ bên trong một hàm server hoặc một API route.

Trong một thiết lập dựa trên tiền tố như thế này, **URL có thẩm quyền quyết định**: `getLocaleFromPath` đọc tiền tố từ URL yêu cầu. `getLocale` là phương án dự phòng cho các yêu cầu không mang tiền tố locale, nó kiểm tra cookie `INTLAYER_LOCALE`, sau đó đến header `x-intlayer-locale`, sau đó thương lượng `Accept-Language`.

```tsx fileName="src/routes/[[locale]]/index.tsx" codeFormat="typescript"
import { createAsync } from "@solidjs/router";
import { getCookie, getIntlayer, getLocale, getLocaleFromPath } from "intlayer";
import { getRequestEvent } from "solid-js/web";

const loadLocalizedData = async () => {
  "use server";

  const request = getRequestEvent()?.request;

  const locale =
    getLocaleFromPath(request?.url) ??
    (await getLocale({
      // Lấy cookie từ yêu cầu (mặc định: 'INTLAYER_LOCALE')
      getCookie: (name) =>
        getCookie(name, request?.headers.get("cookie") ?? ""),
      // Lấy header từ yêu cầu (mặc định: 'x-intlayer-locale'),
      // chuyển sang thương lượng Accept-Language nếu cần
      getHeader: (name) => request?.headers.get(name) ?? undefined,
    }));

  // Truy xuất một số nội dung ngoài thành phần bằng getIntlayer()
  const content = getIntlayer("home-page", locale);

  return { locale, title: String(content.title) };
};

export default function Page() {
  const data = createAsync(() => loadLocalizedData());

  return <p>{data()?.title}</p>;
}
```

> Đừng chỉ dựa vào `getLocale` ở đây: cookie locale chỉ được ghi sau khi người truy cập chủ động chuyển đổi ngôn ngữ, vì vậy lần truy cập đầu tiên vào `/fr/...` sẽ giải quyết về locale mặc định.

</Step>
<Step number={16} title="Trích xuất nội dung của các thành phần" isOptional={true}>

Trong ứng dụng có sẵn, bạn không phải tự tay chuyển văn bản.

`intlayer extract` lấy văn bản ra khỏi các component và ghi một tệp `.content` bên cạnh mỗi component. Trình biên dịch làm điều tương tự ở mỗi lần build.

- [bộ biên dịch (compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)
- [bộ trích xuất (extractor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Để thiết lập, bạn có thể thêm phần `compiler` vào tệp `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Phần còn lại trong cấu hình của bạn
  compiler: {
    /**
     * Cho biết bộ biên dịch có nên được bật hay không.
     */
    enabled: true,

    /**
     * Cho biết các thành phần có nên được lưu sau khi chuyển đổi hay không.
     *
     * - Nếu `true`, bộ biên dịch sẽ ghi đè tệp thành phần trên đĩa. Do đó, việc chuyển đổi sẽ là vĩnh viễn và bộ biên dịch sẽ bỏ qua việc chuyển đổi cho trình xử lý tiếp theo. Bằng cách đó, bộ biên dịch có thể chuyển đổi ứng dụng, sau đó có thể loại bỏ nó.
     *
     * - Nếu `false`, bộ biên dịch sẽ chèn cuộc gọi hàm `useIntlayer()` vào code trong kết quả build và giữ nguyên codebase gốc. Việc chuyển đổi chỉ được thực hiện trong bộ nhớ.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Extract command'>

Chạy bộ trích xuất để chuyển đổi các thành phần và trích xuất nội dung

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

> Di chuyển các tệp nội dung đã tạo của các trang ra khỏi `src/routes` sau đó, vì lý do đã giải thích ở bước 6.

 </Tab>
 <Tab value='Babel compiler'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Kể từ v9, `intlayerCompiler` được bao gồm trong plugin `intlayer`. Vì vậy bạn không cần thêm nó thủ công.

 </Tab>
 <Tab value='intlayer < 9'>

Cập nhật `vite.config.ts` của bạn để bao gồm plugin `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    solidStart(),
    nitro(),
    intlayer(),
    intlayerCompiler(), // Thêm plugin bộ biên dịch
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
<Step number={17} title="Cấu hình TypeScript">

Intlayer dùng module augmentation để định kiểu cho nội dung của bạn.

Đảm bảo cấu hình TypeScript của bạn bao gồm các kiểu được tạo tự động:

```json5 fileName="tsconfig.json"
{
  compilerOptions: {
    // ... các cấu hình hiện có của bạn
  },
  include: [
    "src",
    "*.ts",
    ".intlayer/**/*.ts", // Bao gồm các kiểu được tự động tạo
  ],
}
```

Các khóa từ điển và đường dẫn nội dung hiện được kiểm tra tại thời điểm biên dịch:

```tsx
useIntlayer("home-page"); // ✅
useIntlayer("hom-page"); // ❌ Argument of type '"hom-page"' is not assignable to parameter of type 'keyof __DictionaryRegistry'
```

</Step>

</Steps>

## Xác minh thiết lập của bạn

Build và khởi chạy server, sau đó kiểm tra xem các yêu cầu này có hoạt động như mong đợi hay không:

```bash
npm run build
node .output/server/index.mjs
```

| Yêu cầu                                 | Phản hồi mong đợi                     |
| --------------------------------------- | ------------------------------------- |
| `GET /`                                 | `200`, Tiếng Anh                      |
| `GET /` với `Accept-Language: fr`       | `302` → `/fr`                         |
| `GET /` với cookie `INTLAYER_LOCALE=es` | `302` → `/es`                         |
| `GET /fr`                               | `200`, Tiếng Pháp, `<html lang="fr">` |
| `GET /fr/about`                         | `200`, Trang giới thiệu tiếng Pháp    |
| `GET /en/about`                         | `302` → `/about` (chuyển hướng chuẩn) |
| `GET /xx`                               | `404`                                 |
| `GET /fr/nonexistent`                   | `404` bằng tiếng Pháp                 |
| `GET /sitemap.xml`                      | `200`, sitemap XML đa ngôn ngữ        |

Với `vite dev`, các request này hoạt động giống hệt, trừ chuyển hướng theo cookie: server dev bỏ qua locale đã lưu trừ khi `routing.enableProxy` là `true`.

> Chạy dev server trên Node (`vite dev`) thay vì trên Bun (`bun --bun vite dev`): SSR của SolidStart hiện tại thất bại dưới Bun runtime với `Expected a Response object, but received 'NodeResponse'`. Điều này không liên quan đến Intlayer, nó lặp lại trên template thông thường, và chỉ ảnh hưởng đến dev server, không ảnh hưởng đến `vite build`.

## Cấu hình Git

Thư mục `.intlayer` được tạo từ các tệp nội dung, vì vậy hãy để nó ngoài Git.

`intlayer init` làm việc này cho bạn:

```plaintext fileName=".gitignore"
# Bỏ qua các tệp được tạo bởi Intlayer
.intlayer
```

## Tiện ích mở rộng VS Code

Để cải thiện trải nghiệm phát triển của bạn với Intlayer, bạn có thể cài đặt **Intlayer VS Code Extension** chính thức.

- [Cài đặt từ VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![Nhấn F12 trên useIntlayer trong Home.tsx để mở tệp nội dung home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Tiện ích mở rộng này cung cấp:

- **Autocompletion** cho các khóa dịch.
- **Phát hiện lỗi thời gian thực** cho các bản dịch còn thiếu.
- **Inline previews** cho nội dung đã dịch.
- **Quick actions** để dễ dàng tạo và cập nhật các bản dịch.

Để biết thêm chi tiết về cách sử dụng tiện ích mở rộng, hãy tham khảo [tài liệu Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md).

- [tài liệu Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

## Đi xa hơn

Người dịch có thể sửa văn bản ngay trong ứng dụng đang chạy, hoặc bên ngoài mã nguồn trong Intlayer Studio:

![Trình soạn thảo trực quan: một văn bản được chọn trong ứng dụng, với giá trị tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha ở bảng bên cạnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

## Tài liệu tham khảo

- [Tài liệu Intlayer](https://intlayer.org)
- [Tài liệu SolidStart](https://start.solidjs.com)
- [Hook useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useIntlayer.md)
- [Hook useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/solid-intlayer/useLocale.md)
- [Khai báo Nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)
- [Cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Intlayer có hỗ trợ Solid 2 không?">

Có. `solid-intlayer` hoạt động với Solid 1.9 và Solid 2 từ cùng một package, với cùng một API (`IntlayerProvider`, `useIntlayer`, `useLocale`, v.v.). Nó phát hiện phiên bản `solid-js` đã cài đặt khi runtime và dùng các primitive tương ứng, ví dụ `<Suspense>` trên Solid 1 và `<Loading>` trên Solid 2 cho dictionary động. Framework của bạn quyết định phiên bản Solid bạn dùng, và Intlayer làm theo. Một thiết lập Solid 2 đầy đủ có trong [ví dụ Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app).

- [ví dụ Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app)

</Question>
<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng Solid Start?">

- **`@solid-primitives/i18n`**: primitive của cộng đồng, một từ điển phẳng mà bạn tự ghép, tải và định kiểu.
- **`i18next`** với wrapper cho Solid: các catalog trưởng thành, nhưng không có gì cho routing theo locale hay server rendering trong Solid Start.
- **`Intlayer`**: giải pháp tiên tiến nhất. Nội dung được khai báo ở bất kỳ đâu trong codebase ([cạnh từng component hoặc tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/per-component_vs_centralized_i18n.md)) và được biên dịch lúc build, kèm route bản địa hóa, xác định locale phía server, liên kết canonical và hreflang, sitemap đa ngôn ngữ, dịch bằng AI, trình chỉnh sửa trực quan và Intlayer Studio.

Trên Solid Start, khác biệt nằm ở các phần phía server, được hướng dẫn này trình bày thành từng bước riêng thay vì để bạn tự làm. Xem [vì sao chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md) và [benchmark i18n cho Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md).

- [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md)
- [Giải pháp i18n tốt nhất cho Solid năm 2027 - Báo cáo Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md)

</Question>
<Question title="i18n làm tăng kích thước bundle Solid Start của tôi bao nhiêu?">

Trang không tải về phần text mà nó không hiển thị: compiler thay các lời gọi `useIntlayer` bằng đúng các mục mà component dùng, và [từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md) tách chúng theo ngôn ngữ. Con số đó nhỏ hơn nhiều so với cấu hình dựa trên namespace: markup render phía máy chủ lấy nội dung ngay trên máy chủ, còn key và ngôn ngữ không dùng bị loại bỏ. Trong các cấu hình tĩnh của [benchmark Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md), bundle của một trang trung bình ~35,4 KB với Intlayer, so với ~91,8 KB với Tolgee. Xem [tối ưu bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md).

- [từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [Giải pháp i18n tốt nhất cho Solid năm 2027 - Báo cáo Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md)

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

Không. Chạy `npx intlayer extract` và Intlayer sẽ đọc các tệp nguồn của bạn, trích xuất các chuỗi dành cho người dùng và tạo tệp `.content` bên cạnh mỗi tệp, nhờ đó bạn xem lại diff thay vì sao chép chuỗi vào catalog thủ công. Bước 16 của hướng dẫn này trình bày chi tiết.

[Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) làm điều tương tự ở mỗi lần build. Nó quét mã nguồn JSX, TSX, Vue và Svelte sau mỗi thay đổi, tạo từ điển và đồng bộ qua hot module replacement, nên không có key nào phải duy trì thủ công.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

Hai giới hạn đáng lưu ý trước khi bạn bật compiler. Nó hoạt động bằng phân tích tĩnh, do đó các chuỗi chỉ tồn tại khi runtime, chẳng hạn như mã lỗi API hoặc các trường CMS, nằm ngoài phạm vi tiếp cận. Và nó phải phân biệt văn bản hiển thị cho người dùng với logic ứng dụng như `className="active"` hoặc mã trạng thái, điều này cần một vài chú thích trong một codebase lớn. [Lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md) tránh cả hai điều này bằng cách giữ bạn luôn kiểm soát.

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
<Question title="Intlayer có hoạt động với server side rendering (SSR) trong Solid Start không?">

Có. Bước 7 cung cấp locale cho ứng dụng ở phía máy chủ và bước 8 đặt các thuộc tính `lang` và `dir` tại đó, nên phản hồi HTML đầu tiên đã mang đúng ngôn ngữ. Đây chính là phản hồi mà các crawler và bot xem trước của mạng xã hội đọc.

</Question>
<Question title="Việc chuyển đổi ngôn ngữ có làm re-render toàn bộ ứng dụng không?">

Không. Nội dung được hỗ trợ bởi các signal của Solid, do đó việc thay đổi ngôn ngữ chỉ cập nhật các DOM node văn bản thay đổi mà không cần dựng lại cây component.

</Question>
<Question title="Làm cách nào để thêm liên kết canonical và thẻ hreflang?">

Xem bước 12. `getMultilingualUrls` tạo các liên kết thay thế cho mọi locale đã khai báo, kể cả `x-default`, và bước 14 đưa cùng dữ liệu đó vào sitemap đa ngôn ngữ để mọi phiên bản ngôn ngữ của một trang liên kết với nhau.

</Question>
<Question title="Làm cách nào để xử lý các trang 404 trên các tuyến đường được bản địa hóa?">

Xem bước 13. `matchFilters` (bước 6) chỉ chấp nhận các locale đã khai báo ở đoạn locale, nên `/xx/about` rơi vào route catch-all và trả về 404 thực sự thay vì bị index như một trang trùng lặp.

</Question>
<Question title="Tôi có bắt buộc phải đưa locale vào URL không?">

Không. `routing.mode` chấp nhận `"prefix-no-default"` (mặc định), `"prefix-all"`, `"no-prefix"`, và `"search-params"`, và `routing.domains` ánh xạ mỗi locale tới domain riêng của nó. Xem [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Question>
<Question title="Làm cách nào để lấy locale trong hàm server?">

Xem bước 15. Locale đã xác định cho request có sẵn bên trong server function, nên dữ liệu lấy ở đó được bản địa hóa ngay trong cùng lượt thay vì phải dịch lại ở client.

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

Thông qua [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), cho phép bất kỳ ai chỉnh sửa văn bản trực tiếp trên ứng dụng đang chạy, hoặc qu[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md), giúp tách biệt nội dung để cập nhật mà không cần triển khai lại mã nguồn.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Question>
<Question title="Intlayer có phải là mã nguồn mở và miễn phí không?">

Có, theo giấy phép Apache 2.0, bao gồm cả mục đích thương mại. Studio lưu trữ trên đám mây là một dịch vụ trả phí tùy chọn và cũng có thể [tự lưu trữ (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [tự lưu trữ (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>

</FAQ>
