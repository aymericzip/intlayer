---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn"
description: "Thiết lập Intlayer trong Remix 3: nhận diện locale trong middleware của router, handler route và view đã dịch, URL bản địa hóa."
keywords:
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Tiêu chuẩn Web
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Thêm link đã bản địa hóa: `localizeHref`, `localize(redirect)` và JSX runtime của `remix-intlayer`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Sử dụng middleware và hook remix-intlayer"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Tài liệu ban đầu cho Remix 3"
author: aymericzip
---

# Dịch trang web Remix 3 của bạn bằng Intlayer

Thiết lập i18n cho ứng dụng **Remix 3** với **Intlayer**: định tuyến theo ngôn ngữ, khai báo nội dung an toàn kiểu và các thành phần JSX kết xuất phía máy chủ, trên Node.js, Bun, Deno và Cloudflare Workers.

## Remix 3 là gì?

**Remix 3** là một **framework web có thể kết hợp, không phụ thuộc runtime và được xây dựng hoàn toàn trên các tiêu chuẩn web**. Nó không gắn với bundler hay API máy chủ độc quyền, và được phân phối dưới dạng các gói đơn mục đích:

- **`remix/fetch-router`** (hoặc `remix/router`): Định tuyến nhẹ, tuân thủ tiêu chuẩn dựa trên Fetch API (`Request` và `Response`).
- **`remix/component`**: Mô hình thành phần JSX (`jsxImportSource: "remix/component"`). Một thành phần là một hàm thiết lập (setup function) trả về một hàm kết xuất (render function), nhận props qua một handle có định kiểu.
- **`remix/middleware/render`**: Cài đặt `context.render(<Page />)` trên mỗi yêu cầu, truyền phát (streaming) cây JSX sang một `Response` HTML.
- **`remix/node-fetch-server`**: Bộ điều hợp máy chủ cho Node.js, hỗ trợ nguyên bản cho Bun, Deno và các môi trường edge.
- **`remix/cookie`**: Phân tích cú pháp và tuần tự hóa cookie được ký bằng mật mã.

**`remix-intlayer`** bổ sung một middleware ngôn ngữ và các hook `useIntlayer` / `useDictionary` / `useLocale` của `react-intlayer`, liên kết với ngữ cảnh yêu cầu Remix. Với **Intlayer**, bạn có an toàn kiểu lúc biên dịch, bản dịch AI tự động, kết xuất máy chủ không tốn chi phí và định tuyến ngôn ngữ.

## Mục lục

<TOC/>

## Tại sao nên chọn Intlayer thay vì các giải pháp khác?

So với `i18next` hay các trình tải bản dịch tự viết, Intlayer mang lại:

<AccordionGroup>
<Accordion header="Hỗ trợ đầy đủ Remix 3 & Tiêu chuẩn Web">

`remix-intlayer` cắm vào router Fetch của Remix 3 dưới dạng middleware dựa trên tiêu chuẩn web (`Request`, `Response`, `Headers`, `URL`). Nó đọc ngôn ngữ từ đường dẫn URL, cookie hoặc header `Accept-Language` và cung cấp cho trình xử lý, chế độ xem và thành phần `remix/component`, không cần truyền qua lại và không khóa bạn vào một runtime.

</Accordion>
<Accordion header="Khai báo nội dung an toàn kiểu dữ liệu">

Không còn khóa JSON lỏng lẻo hay sự cố lúc chạy do thiếu khóa. TypeScript kiểm tra mọi ngôn ngữ đã khai báo và cảnh báo khi build nếu bản dịch bị thiếu hoặc không hợp lệ.

![Lỗi TypeScript trong home.content.ts: thiếu bản dịch en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="Không phát sinh phụ phí gói bundle trên máy chủ">

Remix 3 kết xuất JSX trên máy chủ và stream HTML, nên chỉ văn bản của ngôn ngữ được yêu cầu xuất hiện ở đầu ra. Không cần bundle hydration hay danh mục bản dịch, trừ khi thành phần được đánh dấu là `clientEntry`.

</Accordion>
<Accordion header="Sẵn sàng cho AI Agent & Tự động hóa">

Khai báo nội dung (`.content.ts`) nằm cạnh logic tuyến đường, giúp giảm ngữ cảnh mà mô hình ngôn ngữ lớn (LLM) cần. `intlayer fill` và `intlayer test` tự động hóa bản dịch trong CI/CD, với chi phí từ nhà cung cấp AI của riêng bạn.

</Accordion>
<Accordion header="Trình biên tập trực quan & Intlayer Studio">

[Trình biên tập trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) tự lưu trữ và [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) cho phép biên tập viên không rành kỹ thuật, dịch giả và người viết nội dung cập nhật nội dung mà không cần triển khai lại mã.

![Trình soạn thảo trực quan: một văn bản được chọn trong ứng dụng, với giá trị tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha ở bảng bên cạnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Trình biên tập trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Hướng dẫn từng bước

<Tabs defaultTab="code">
  <Tab label="Mã nguồn" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Bản thử nghiệm CodeSandbox - Cách quốc tế hóa ứng dụng của bạn bằng Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Bản xem trước" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Bản thử nghiệm mẫu Intlayer Remix 3"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Xem [Mẫu ứng dụng](https://github.com/aymericzip/intlayer-remix-3-template) trên GitHub.

<Steps>
<Step number={1} title="Cài đặt các gói phụ thuộc">

Cài đặt `intlayer`, `remix-intlayer` và `remix` (phiên bản 3) bằng trình quản lý gói ưa thích của bạn:

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`**: Công cụ quốc tế hóa cốt lõi cung cấp quản lý cấu hình, khai báo từ điển (`t()`, `Dictionary`), các công cụ CLI và trình thông dịch lúc chạy.
- **`remix-intlayer`**: Tích hợp Remix 3: middleware bộ định tuyến `intlayer()` phân giải ngôn ngữ của mỗi yêu cầu, và các hook `useIntlayer`, `useDictionary` và `useLocale` đọc ngôn ngữ đó ở bất kỳ vị trí nào phía sau.
- **`remix`**: Gói khung thống nhất Remix 3 xuất ra `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render` và `remix/node-fetch-server`.

</Step>
<Step number={2} title="Cấu hình Intlayer">

### Kiến trúc

`intlayer()` được đăng ký trong `createRouter()` trước `render()`. Nó loại bỏ tiền tố ngôn ngữ trước khi router so khớp, nên `src/routes.ts` chỉ khai báo mỗi tuyến một lần, không có đoạn `:locale`. Phần còn lại của yêu cầu chạy trong phạm vi `AsyncLocalStorage`, nên `useIntlayer` / `useLocale` đọc ngôn ngữ mà không cần đối số. Khai báo nội dung nằm cạnh các chế độ xem trong `src/`:

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### Cấu hình

Tạo tệp `intlayer.config.ts` trong thư mục gốc của dự án để khai báo các ngôn ngữ được hỗ trợ và cài đặt quốc tế hóa:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.VIETNAMESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.VIETNAMESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.VIETNAMESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> Để biết thêm các tùy chọn cấu hình bổ sung, hãy tham khảo [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Step>
<Step number={3} title="Khai báo nội dung đa ngôn ngữ">

Khai báo nội dung đã dịch của bạn trong tệp `.content.ts`:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      vi: "Chào mừng bạn đến với Remix 3",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      vi: "Một ứng dụng theo tiêu chuẩn web, có thể kết hợp với tính năng i18n nguyên bản.",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      vi: "Đổi ngôn ngữ:",
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer cũng hỗ trợ các định dạng JSON, YAML và CommonJS. Xem [Tài liệu Khai báo Nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

- [Tài liệu Khai báo Nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

![Nhấn F12 trên useIntlayer trong Home.tsx để mở tệp nội dung home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Xây dựng từ điển Intlayer">

Biên dịch các định nghĩa từ điển để tạo các kiểu TypeScript và sổ đăng ký runtime:

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

Thao tác này sẽ biên dịch nội dung của bạn vào thư mục tạo phẩm `.intlayer`, cho phép tự động hoàn thành TypeScript đầy đủ và tra cứu từ điển nhanh chóng.

</Step>
<Step number={5} title="Thêm Middleware Intlayer">

Remix 3 cung cấp quy trình middleware có thể kết hợp thông qua `createRouter({ middleware: [...] })`.

`remix-intlayer` cung cấp middleware `intlayer()`, phiên bản Remix của các proxy `next-intlayer` và `vite-intlayer`. Với mỗi yêu cầu đến, nó:

1. **Định tuyến ngôn ngữ** theo `routing.mode` (mặc định `prefix-no-default`). URL không có tiền tố ngôn ngữ được chuyển hướng tới URL bản địa hóa của ngôn ngữ phát hiện được (cookie lưu trữ `INTLAYER_LOCALE` hoặc header tùy chỉnh `x-intlayer-locale`, sau đó là thương lượng `Accept-Language` chuẩn, rồi `defaultLocale` của bạn), trừ khi ngôn ngữ đó không cần tiền tố. URL có tiền tố như `/fr/about` được phục vụ **từ tuyến `/about`** bằng tiếng Pháp, `/en/about` được chuyển hướng tới `/about`, và các quy tắc `routing.rewrite` áp dụng theo cả hai chiều (`/fr/about` → `/fr/a-propos`). Ở chế độ `search-params`, URL mang ngôn ngữ dưới dạng `?locale=`. Tài nguyên tĩnh và, với `routing.domains`, tên miền theo ngôn ngữ được xử lý như trong các tích hợp khác.
2. **Phân giải ngôn ngữ** vào ngữ cảnh yêu cầu Remix dưới dạng `context.intlayer` (hoặc `context.get(Intlayer)`), cùng `locale`, `defaultLocale` và `availableLocales`.
3. **Lưu ngôn ngữ** qua cookie / header đã cấu hình, để các yêu cầu tiếp theo phân giải cùng ngôn ngữ.

Vì vậy các tuyến chỉ được khai báo một lần, không có đoạn `:locale`, ở mọi chế độ định tuyến. Phần còn lại của yêu cầu chạy trong phạm vi `AsyncLocalStorage` gắn với ngữ cảnh yêu cầu, nên các hook đọc ngôn ngữ không cần đối số trong trình xử lý tuyến đường, chế độ xem và thành phần `remix/component`:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// Bất cứ nơi nào phía sau middleware
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` hoặc `useIntlayer("faq", { item: 2 })` ghi đè ngôn ngữ yêu cầu cho một lệnh gọi, và `useDictionary(homeContent)` đọc từ điển đã nhập thay vì một khóa. Bên ngoài một yêu cầu, các hook sẽ quay về ngôn ngữ mặc định.

> Middleware cũng chuẩn bị các từ điển Intlayer khi máy chủ khởi động, do đó việc thiếu `intlayer build` sẽ không để lại sổ đăng ký trống rỗng.

> Đặt `routing.enableProxy: false` trong `intlayer.config.ts` để chỉ giữ lại việc xác định locale và tự xử lý routing. `intlayer({ ignore })` giữ nguyên các request khớp (ví dụ một tiền tố API), và `intlayer({ isDevServer })` kiểm soát việc locale đã lưu có điều khiển các chuyển hướng trong chế độ tự động mặc định của `enableProxy` hay không.

</Step>
<Step number={6} title="Xác định các tuyến an toàn kiểu">

Định nghĩa các tuyến của ứng dụng bằng `route()` từ `remix/routes`. Khai báo một lần, không có đoạn ngôn ngữ. Middleware phục vụ mọi ngôn ngữ từ các tuyến đó:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()` cho phép tạo URL an toàn kiểu trên toàn ứng dụng, và `getLocalizedPath` áp dụng chế độ định tuyến cho chúng:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="Kết xuất các trang được bản địa hóa bằng JSX">

Remix 3 sử dụng `remix/component` cho các thành phần JSX. Một thành phần là một **hàm thiết lập (setup function)** trả về một **hàm kết xuất (render function)**. Props được truyền qua một `handle` có định kiểu (ví dụ: `handle.props.locale`):

Bắt đầu với một khung `Document` dùng chung thiết lập các thuộc tính `<html lang="..." dir="...">` từ ngôn ngữ được phân giải bởi middleware:

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

Sau đó tạo trang chủ. Nó đọc từ điển bản địa hóa bằng `useIntlayer` và hiển thị bộ chuyển đổi ngôn ngữ từ prop `pathname`, do router truyền vào ở bước 8:

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> Remix JSX không phải là React: `class` được viết nguyên trạng (`className` cũng được chấp nhận), và việc kết xuất lại được kích hoạt rõ ràng bằng `handle.update()`. Các giá trị nội suy được thoát tự động. Các hook Intlayer là các hàm thông thường đọc phạm vi yêu cầu, vì vậy chúng có thể được gọi từ hàm setup hoặc hàm render.

</Step>
<Step number={8} title="Kết nối router và máy chủ">

Tạo `src/router.tsx` để đăng ký middleware và định nghĩa các hành động định tuyến. Sử dụng `remix/middleware/render` để cài đặt trình trợ giúp `context.render()`, và truyền trực tiếp thành phần JSX của bạn:

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers: `/`, `/fr`, `/es`… → `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> `context.render` chấp nhận một `ResponseInit` tùy chọn làm đối số thứ hai, ví dụ: `context.render(<NotFoundPage />, { status: 404 })`. Ngôn ngữ đã phân giải vẫn có thể truy cập được từ trình xử lý dưới dạng `context.intlayer.locale`, chẳng hạn để tạo tải trọng `Response.json`.

Bây giờ hãy kết nối `src/server.ts` bằng cách sử dụng `remix/node-fetch-server` cho Node.js (hoặc xuất trình xử lý `fetch` trực tiếp cho Bun, Deno, hoặc Cloudflare Workers):

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Máy chủ HTTP Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`Máy chủ đang chạy tại http://localhost:${PORT}`);
  });
}

// Xuất cho Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="Liên kết quốc tế hóa" isOptional={true}>

Middleware chuyển hướng khách truy cập tiếng Pháp từ `/about` sang `/fr/about`. Hãy liên kết thẳng tới URL đã bản địa hóa: bạn bớt được một lần chuyển hướng và công cụ tìm kiếm nhận đúng URL. Component này bản địa hóa `href` của nó theo locale của request:

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.

<Tabs group="localized-link">
  <Tab label="Component" value="component">

Trong route handler, bản địa hóa việc chuyển hướng theo cùng cách. Với hàm bên dưới, `localizedRedirect("/about")` chuyển hướng tới `/fr/about`:

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Trong route handler, bọc `redirect` (`remix/response/redirect`) bằng `localize`: `localizedRedirect("/about")` chuyển hướng tới `/fr/about`.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- Truyền `locale` để chuyển hướng tới locale khác: `localize(redirect, { locale: "es" })("/about")` chuyển hướng tới `/es/about`.

  </Tab>
  <Tab label="Plugin" value="plugin">

Dùng `remix-intlayer` làm nguồn import JSX thay cho `remix/component`: các phần tử `<a>` trong view của bạn được bản địa hóa khi render, không cần `LocalizedLink`, và `<a href="/about">` sẽ đi tới `/fr/about`.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

Với plugin, link sẽ theo ngôn ngữ của request. Link sang ngôn ngữ khác, như trong bộ chuyển ngôn ngữ, chỉ rõ ngôn ngữ đó bằng `hreflang`: `<a href="/about" hreflang="es">` sẽ đi tới `/es/about`. Với chuyển hướng, hãy dùng `localize(redirect)` (tab trước).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Kiểm tra và tự động điền bản dịch">

Intlayer cung cấp một CLI để kiểm tra các bản dịch còn thiếu và tự động điền chúng bằng AI:

```bash packageManager="npm"
# Kiểm tra các bản dịch còn thiếu
npx intlayer test

# Tự động điền các bản dịch còn thiếu bằng AI
npx intlayer fill
```

```bash packageManager="pnpm"
# Kiểm tra các bản dịch còn thiếu
pnpm dlx intlayer test

# Tự động điền các bản dịch còn thiếu bằng AI
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# Kiểm tra các bản dịch còn thiếu
yarn dlx intlayer test

# Tự động điền các bản dịch còn thiếu bằng AI
yarn dlx intlayer fill
```

```bash packageManager="bun"
# Kiểm tra các bản dịch còn thiếu
bun x intlayer test

# Tự động điền các bản dịch còn thiếu bằng AI
bun x intlayer fill
```

</Step>
</Steps>

## Cấu hình TypeScript

Cấu hình `tsconfig.json` để trỏ JSX đến runtime `remix/component` và bao gồm các kiểu `.intlayer` đã tạo:

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"` là yếu tố giúp `<HomePage />` phân giải thành hàm `createElement` của Remix thay vì của React. Không có runtime React nào được tải.

## Kết luận

Remix 3 và Intlayer mang đến một stack gọn nhẹ, đầy đủ kiểu, chạy được trên nhiều runtime và dựa trên tiêu chuẩn web mở, từ các trang tiếp thị bản địa hóa đến dịch vụ phân tán toàn cầu kết xuất tại edge.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để phát hiện ngôn ngữ của người dùng trong Remix 3?">

Đăng ký `intlayer()` trong `createRouter()`, trước `render()`. Ở chế độ routing mặc định, nó dùng tiền tố URL trước. Nếu không có, nó đọc locale đã lưu (cookie `INTLAYER_LOCALE` hoặc header `x-intlayer-locale`), rồi `Accept-Language`, rồi `defaultLocale` của bạn. Đọc kết quả bằng `useLocale()` ở bất kỳ đâu trong request, hoặc `context.intlayer.locale` trong handler.

</Question>

<Question title="Làm thế nào để thêm thẻ hreflang cho ứng dụng Remix 3?">

Render một `<link rel="alternate">` cho mỗi locale trong `<head>` của component document. `getMultilingualUrls` từ `intlayer` trả về URL bản địa hóa của một đường dẫn cho mọi locale đã khai báo:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

Thêm origin của trang vào trước mỗi URL, vì công cụ tìm kiếm yêu cầu link `hreflang` tuyệt đối.

</Question>

<Question title="Intlayer có hoạt động với Remix 3 trên Cloudflare Workers hoặc Bun không?">

Có. `remix-intlayer` là middleware của Fetch router, nên cùng router đó chạy trên Node.js, Bun, Deno và Cloudflare Workers. Nó giữ locale của request trong `AsyncLocalStorage` từ `node:async_hooks`. Trên Cloudflare Workers, bật compatibility flag `nodejs_compat` trong cấu hình Wrangler để module này khả dụng.

</Question>

</FAQ>
