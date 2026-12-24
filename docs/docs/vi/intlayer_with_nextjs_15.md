---
createdAt: 2025-10-25
updatedAt: 2026-12-23
priority: 9
title: "Next.js 15 i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn"
description: "Thiết lập Intlayer trong Next.js 15 App Router: middleware định tuyến, params bất đồng bộ, Server và Client Components, metadata và sitemap bản địa hóa."
keywords:
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Next.js 15
  - JavaScript
  - React
slugs:
  - doc
  - environment
  - nextjs
  - 15
applicationTemplate: https://github.com/aymericzip/intlayer-next-15-template
applicationShowcase: https://next-15.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=e_PPG7PTqGU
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
  - version: 7.0.6
    date: 2025-11-01
    changes: "Thêm đề cập đến `x-default` trong đối tượng `alternates`"
  - version: 7.0.0
    date: 2025-10-25
    changes: "Thêm đề cập đến hàm `withIntlayerSync()`"
  - version: 6.2.0
    date: 2025-10-09
    changes: "Thêm tài liệu cho hook `useLocale` với tùy chọn `onLocaleChange`"
  - version: 5.6.6
    date: 2025-10-02
    changes: "Thêm tài liệu cho hàm `getLocale` trong các hành động server"
  - version: 5.6.2
    date: 2025-09-23
    changes: "Thêm tài liệu cho việc theo dõi thay đổi từ điển trên Turbopack. Thêm tài liệu cho helper `multipleMiddlewares`"
  - version: 5.6.0
    date: 2025-07-06
    changes: "Chuyển hàm `withIntlayer()` thành hàm dựa trên promise"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Dịch trang web Next.js 15 của bạn bằng Intlayer

## Mục lục

<TOC/>

## Tại sao Intlayer thay thế các lựa chọn thay thế?

Intlayer khác `next-intl` và `i18next` ở điểm nào:

<AccordionGroup>
<Accordion header="Phạm vi bảo hiểm đầy đủ của Next.js">

Intlayer hoạt động với **Server Components** và [**Turbopack**](https://nextjs.org/docs/architecture/turbopack), không chặn static rendering và đi kèm middleware cho việc routing theo locale.

> Intlayer tương thích với Next.js 12, 13, 14, 15 và 16. Nếu đang sử dụng Bộ định tuyến trang Next.js, bạn có thể tham khảo [hướng dẫn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_page_router.md).
> Định tuyến ngôn ngữ rất hữu ích cho SEO, kích thước bundle và hiệu suất. Nếu không cần, bạn có thể tham khảo [hướng dẫn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md).
> Đối với Next.js 12, 13, 14 và 15 với Bộ định tuyến ứng dụng, hãy tham khảo [hướng dẫn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_14.md).

- [i18n Next.js Pages Router: Hướng dẫn dịch thuật đầy đủ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_page_router.md)
- [hướng dẫn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)
- [i18n Next.js 14 - Hướng dẫn đầy đủ để dịch ứng dụng của bạn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_14.md)

</Accordion>
<Accordion header="Kích thước bundle">

Một trang chỉ tải nội dung mà các component của nó dùng, không tải cả tệp JSON.

![Kích thước thư viện trên Next.js, nén gzip: 5,2 KiB cho next-intlayer, 12,2 cho lingui, 13,2 cho next-intl và 21,3 cho next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Khả năng bảo trì">

Xác định phạm vi nội dung ứng dụng của bạn **tạo điều kiện bảo trì** cho các ứng dụng quy mô lớn. Bạn có thể sao chép hoặc xóa một thư mục tính năng mà không phải lo lắng về việc xem lại toàn bộ cơ sở mã nội dung của mình. Ngoài ra, Intlayer **được nhập đầy đủ** để đảm bảo tính chính xác cho nội dung của bạn.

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

Không chỉ là giải pháp i18n, Intlayer còn cung cấp **[trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)** và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** để giúp bạn quản lý nội dung đa ngôn ngữ của mình trong **thời gian thực**, giúp việc cộng tác với người dịch, người viết quảng cáo và các thành viên khác trong nhóm trở nên liền mạch. Nội dung có thể được lưu trữ cục bộ và/hoặc từ xa.

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Hướng Dẫn Từng Bước Để Cài Đặt Intlayer Trong Ứng Dụng Next.js

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="Giải pháp i18n tốt nhất cho Next.js? Khám phá Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/e_PPG7PTqGU?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-next-15-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cách quốc tế hóa ứng dụng của bạn bằng Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://next-15.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Bản demo - intlayer-next-15-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Xem [Application Template](https://github.com/aymericzip/intlayer-next-15-template) trên GitHub.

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
- bọc `next.config.ts` bằng `withIntlayer()`
- tạo `middleware.ts` và bọc layout của bạn bằng `IntlayerProvider`, đồng thời chuyển các trang vào `app/[locale]` khi locale là một phần của URL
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
npm install intlayer next-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer
```

```bash packageManager="bun"
bun add intlayer next-intlayer
```

- **intlayer**

  Gói cốt lõi cung cấp các công cụ quốc tế hóa cho quản lý cấu hình, dịch thuật, [khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md), biên dịch lại, và [các lệnh CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md).

- **next-intlayer**

  Phần tích hợp Next.js: provider, hook, plugin cho [Webpack](https://webpack.js.org/) hoặc [Turbopack](https://nextjs.org/docs/app/api-reference/turbopack), và middleware phát hiện locale, quản lý cookie và chuyển hướng.

</Step>
<Step number={3} title="Cấu hình Dự án của Bạn">

Đây là cấu trúc cuối cùng mà chúng ta sẽ tạo:

```bash
.
├── src
│   ├── app
│   │   ├── [locale]
│   │   │   ├── layout.tsx            # Locale layout for the Intlayer provider
│   │   │   ├── page.content.ts
│   │   │   └── page.tsx
│   │   └── layout.tsx                # Root layout for style and global providers
│   ├── components
│   │   ├── client-component-example.content.ts
│   │   ├── ClientComponentExample.tsx
│   │   ├── LocaleSwitcher.tsx
│   │   ├── server-component-example.content.ts
│   │   └── ServerComponentExample.tsx
│   └── middleware.ts
├── intlayer.config.ts
├── next.config.ts
├── package.json
└── tsconfig.json
```

> If you don't want locale routing, intlayer can be used as a simple provider / hook. See [this guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md) for more details.

- [this guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)

Tạo một file cấu hình để cấu hình các ngôn ngữ cho ứng dụng của bạn:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Các ngôn ngữ khác của bạn
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Thông qua tệp cấu hình này, bạn có thể thiết lập URL địa phương hóa, chuyển hướng middleware, tên cookie, vị trí và phần mở rộng của các khai báo nội dung của bạn, tắt các bản ghi Intlayer trong console, và nhiều hơn nữa. Để xem danh sách đầy đủ các tham số có sẵn, hãy tham khảo [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Step>
<Step number={4} title="Tích hợp Intlayer vào Cấu hình Next.js của Bạn">

Cấu hình thiết lập Next.js của bạn để sử dụng Intlayer:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { withIntlayer } from "next-intlayer/server";

const nextConfig: NextConfig = {/* các tùy chọn cấu hình ở đây */};

export default withIntlayer(nextConfig);
```

> Plugin `withIntlayer()` của Next.js được sử dụng để tích hợp Intlayer với Next.js. Nó đảm bảo việc xây dựng các tệp khai báo nội dung và giám sát chúng trong chế độ phát triển. Nó định nghĩa các biến môi trường Intlayer trong môi trường [Webpack](https://webpack.js.org/) hoặc [Turbopack](https://nextjs.org/docs/app/api-reference/turbopack). Ngoài ra, nó cung cấp các bí danh để tối ưu hiệu suất và đảm bảo tương thích với các thành phần server.

> Hàm `withIntlayer()` là một hàm promise. Nó cho phép chuẩn bị các từ điển intlayer trước khi quá trình build bắt đầu. Nếu bạn muốn sử dụng nó cùng với các plugin khác, bạn có thể dùng await. Ví dụ:
>
> ```tsx
> const intlayerNextConfig = await withIntlayer(nextConfig);
> const nextConfigWithOtherPlugins = withOtherPlugins(intlayerNextConfig);
>
> export default nextConfigWithOtherPlugins;
> ```
>
> Nếu bạn muốn sử dụng nó một cách đồng bộ, bạn có thể dùng hàm `withIntlayerSync()`. Ví dụ:
>
> ```tsx
> const nextConfig = withIntlayerSync(nextConfig);
> const nextConfigWithOtherPlugins = withOtherPlugins(nextConfig);
>
> export default nextConfigWithOtherPlugins;
> ```

</Step>
<Step number={5} title="Định nghĩa các tuyến đường Locale động">

Xóa tất cả nội dung trong `RootLayout` và thay thế bằng đoạn mã sau:

```tsx {3} fileName="src/app/layout.tsx" codeFormat={["typescript", "esm"]}
import type { PropsWithChildren, FC } from "react";
import "./globals.css";

const RootLayout: FC<PropsWithChildren> = ({ children }) => (
  // Bạn vẫn có thể bao bọc các children với các provider khác, như `next-themes`, `react-query`, `framer-motion`, v.v.
  <>{children}</>
);

export default RootLayout;
```

> Giữ cho component `RootLayout` trống cho phép thiết lập các thuộc tính [`lang`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang) và [`dir`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/dir) trên thẻ `<html>`.

Để triển khai dynamic routing, cung cấp đường dẫn cho locale bằng cách thêm một layout mới trong thư mục `[locale]` của bạn:

<Tabs>
<Tab label='Intlayer >=9.4' value='>=9.4'>

```tsx fileName="src/app/[locale]/layout.tsx" codeFormat={["typescript", "esm"]}
import { type NextLayoutIntlayer } from "next-intlayer";
import { IntlayerProvider } from "next-intlayer/server";
import { Inter } from "next/font/google";
import { getHTMLTextDir } from "intlayer";

const inter = Inter({ subsets: ["latin"] });

const LocaleLayout: NextLayoutIntlayer = async ({ children, params }) => {
  const { locale } = await params;
  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <body className={inter.className}>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
      </body>
    </html>
  );
};

export default LocaleLayout;
```

> Một `IntlayerProvider` duy nhất bao phủ cả hai nửa của cây: nó seeds the request-scoped server context được đọc bởi các server hooks, và mounts the client provider để các client components nhận cùng một locale.

</Tab>
<Tab label='Intlayer <9.4' value='<9.4'>

```tsx fileName="src/app/[locale]/layout.tsx" codeFormat={["typescript", "esm"]}
import { type NextLayoutIntlayer, IntlayerClientProvider } from "next-intlayer";
import { Inter } from "next/font/google";
import { getHTMLTextDir } from "intlayer";

const inter = Inter({ subsets: ["latin"] });

const LocaleLayout: NextLayoutIntlayer = async ({ children, params }) => {
  const { locale } = await params;
  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <body className={inter.className}>
        <IntlayerClientProvider locale={locale}>
          {children}
        </IntlayerClientProvider>
      </body>
    </html>
  );
};

export default LocaleLayout;
```

</Tab>
</Tabs>

> Đoạn đường dẫn `[locale]` được sử dụng để xác định locale. Ví dụ: `/en-US/about` sẽ tham chiếu đến `en-US` và `/fr/about` sẽ tham chiếu đến `fr`.

> Cho đến khi bạn xóa `app/page.tsx`, bạn sẽ gặp `Error: Missing <html> and <body> tags in the root layout.`. Các trang giờ nằm trong `/app/[locale]/page.tsx`, được phục vụ tại `/en`, `/fr`, `/es`. Để phục vụ locale mặc định tại `/`, hãy thiết lập middleware (bước 8).

Sau đó, triển khai hàm `generateStaticParams` trong Layout ứng dụng của bạn.

```tsx {1} fileName="src/app/[locale]/layout.tsx" codeFormat={["typescript", "esm"]}
export { generateStaticParams } from "next-intlayer"; // Dòng cần chèn

const LocaleLayout: NextLayoutIntlayer = async ({ children, params }) => {
  /*... Phần còn lại của mã */
};

export default LocaleLayout;
```

> `generateStaticParams` đảm bảo rằng ứng dụng của bạn sẽ tiền xây dựng các trang cần thiết cho tất cả các locale, giảm thiểu tính toán khi chạy và cải thiện trải nghiệm người dùng. Để biết thêm chi tiết, tham khảo [tài liệu Next.js về generateStaticParams](https://nextjs.org/docs/app/building-your-application/rendering/static-and-dynamic-rendering#generate-static-params).

> Intlayer hoạt động với `export const dynamic = 'force-static';` để đảm bảo các trang được xây dựng trước cho tất cả các ngôn ngữ.

</Step>
<Step number={6} title="Khai báo Nội dung của Bạn">

Tạo và quản lý các khai báo nội dung để lưu trữ bản dịch:

```tsx fileName="src/app/[locale]/page.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const pageContent = {
  key: "page",
  content: {
    getStarted: {
      main: t({
        en: "Get started by editing",
        fr: "Commencez par éditer",
        es: "Comience por editar",
      }),
      pageLink: "src/app/page.tsx",
    },
  },
} satisfies Dictionary;

export default pageContent;
```

```json fileName="src/app/[locale]/page.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "getStarted": {
      "main": {
        "$t": {
          "en": "Get started by editing",
          "fr": "Commencez par éditer",
          "es": "Comience por editar"
        }
      },
      "pageLink": "src/app/page.tsx"
    }
  }
}
```

> Khai báo nội dung có thể được định nghĩa ở bất kỳ đâu trong ứng dụng: tất cả file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` của dự án đều được đọc. Để giới hạn nơi tìm kiếm, hãy dùng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).

> Để biết thêm chi tiết, tham khảo [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

- [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

</Step>
<Step number={7} title="Sử dụng Nội dung trong Mã của Bạn">

Truy cập các từ điển nội dung của bạn trong toàn bộ ứng dụng:

<Tabs>
<Tab label='Intlayer >=9.4' value='>=9.4'>

```tsx fileName="src/app/[locale]/page.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { ClientComponentExample } from "@components/ClientComponentExample";
import { ServerComponentExample } from "@components/ServerComponentExample";
import { type NextPageIntlayer, useIntlayer } from "next-intlayer";

const PageContent: FC = () => {
  const content = useIntlayer("page");

  return (
    <>
      <p>{content.getStarted.main}</p>
      <code>{content.getStarted.pageLink}</code>
    </>
  );
};

const Page: NextPageIntlayer = () => (
  <>
    <PageContent />
    <ServerComponentExample />

    <ClientComponentExample />
  </>
);

export default Page;
```

- **`IntlayerProvider`** được gắn kết một lần, trong locale layout. Nó cung cấp locale cho cả server và client components, vì vậy các trang không còn phải tự gói bọc nữa.
- Server hooks giải quyết locale theo thứ tự này: locale được truyền tại call site, sau đó là server context được seed bởi provider, sau đó là locale được mang theo request (header `x-intlayer-locale` được set bởi Intlayer proxy, sau đó là locale cookie). Bước cuối cùng này là những gì giữ cho nội dung chính xác trên client-side navigation mà chỉ re-render page segment, nơi layout, và cùng với nó provider, không chạy lại.

</Tab>
<Tab label='Intlayer <9.4' value='<9.4'>

```tsx fileName="src/app/[locale]/page.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { ClientComponentExample } from "@components/ClientComponentExample";
import { ServerComponentExample } from "@components/ServerComponentExample";
import { type NextPageIntlayer } from "next-intlayer";
import { IntlayerServerProvider, useIntlayer } from "next-intlayer/server";

const PageContent: FC = () => {
  const content = useIntlayer("page");

  return (
    <>
      <p>{content.getStarted.main}</p> {/* Nội dung chính để bắt đầu */}
      <code>{content.getStarted.pageLink}</code>{" "}
      {/* Liên kết trang để bắt đầu */}
    </>
  );
};

const Page: NextPageIntlayer = async ({ params }) => {
  const { locale } = await params;

  return (
    <IntlayerServerProvider locale={locale}>
      <PageContent />
      <ServerComponentExample />

      <ClientComponentExample />
    </IntlayerServerProvider>
  );
};

export default Page;
```

- **`IntlayerClientProvider`** được sử dụng để cung cấp locale cho các component phía client. Nó có thể được đặt trong bất kỳ component cha nào, bao gồm cả layout. Tuy nhiên, việc đặt nó trong layout được khuyến nghị vì Next.js chia sẻ mã layout giữa các trang, giúp hiệu quả hơn. Bằng cách sử dụng `IntlayerClientProvider` trong layout, bạn tránh phải khởi tạo lại cho mỗi trang, cải thiện hiệu suất và duy trì ngữ cảnh localization nhất quán trong toàn bộ ứng dụng của bạn.
- **`IntlayerServerProvider`** được sử dụng để cung cấp locale cho các component con phía server. Nó không thể được đặt trong layout.

  > Layout và trang không thể chia sẻ một ngữ cảnh server chung vì hệ thống ngữ cảnh server dựa trên kho dữ liệu theo từng yêu cầu (thông qua cơ chế [React’s cache](https://react.dev/reference/react/cache)), khiến mỗi “context” được tạo lại cho các phân đoạn khác nhau của ứng dụng. Việc đặt provider trong layout dùng chung sẽ phá vỡ sự cô lập này, ngăn cản việc truyền đúng giá trị ngữ cảnh server đến các component server của bạn.

</Tab>
</Tabs>

```tsx {4,7} fileName="src/components/ClientComponentExample.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

export const ClientComponentExample: FC = () => {
  const content = useIntlayer("client-component-example"); // Tạo khai báo nội dung liên quan

  return (
    <div>
      <h2>{content.title}</h2>
      <p>{content.content}</p>
    </div>
  );
};
```

<Tabs>
<Tab label='Intlayer >=9.4' value='>=9.4'>

```tsx {2} fileName="src/components/ServerComponentExample.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

export const ServerComponentExample: FC = () => {
  const content = useIntlayer("server-component-example"); // Tạo khai báo nội dung liên quan

  return (
    <div>
      <h2>{content.title}</h2>
      <p>{content.content}</p>
    </div>
  );
};
```

> `next-intlayer` là đường dẫn import đẳng cấu: điều kiện xuất `react-server` cung cấp cho các server components triển khai ambient-locale, trong khi các client components nhận được triển khai dựa trên context. Lệnh gọi tương tự hoạt động trên cả hai phía.

</Tab>
<Tab label='Intlayer <9.4' value='<9.4'>

```tsx {2} fileName="src/components/ServerComponentExample.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "next-intlayer/server";

export const ServerComponentExample: FC = () => {
  const content = useIntlayer("server-component-example"); // Tạo khai báo nội dung liên quan

  return (
    <div>
      <h2>{content.title}</h2>
      <p>{content.content}</p>
    </div>
  );
};
```

</Tab>
</Tabs>

> Nếu bạn muốn sử dụng nội dung của mình trong một thuộc tính `string`, chẳng hạn như `alt`, `title`, `href`, `aria-label`, v.v., bạn phải gọi giá trị của hàm, như sau:

> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> Để tìm hiểu thêm về hook `useIntlayer`, hãy tham khảo [tài liệu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/next-intlayer/useIntlayer.md).

- [Tài liệu Hook useIntlayer | next-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/next-intlayer/useIntlayer.md)

</Step>
<Step number={8} title="Cấu hình Middleware để Phát hiện Ngôn ngữ" isOptional={true}>

Thiết lập middleware để phát hiện ngôn ngữ ưu tiên của người dùng:

```typescript fileName="src/middleware.ts" codeFormat={["typescript", "esm", "commonjs"]}
export { intlayerMiddleware as middleware } from "next-intlayer/middleware";

export const config = {
  matcher:
    "/((?!api|static|assets|robots|sitemap|sw|service-worker|manifest|.*\\..*|_next).*)",
};
```

> `intlayerMiddleware` được sử dụng để phát hiện ngôn ngữ ưu tiên của người dùng và chuyển hướng họ đến URL phù hợp như được chỉ định trong [cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md). Ngoài ra, nó còn cho phép lưu ngôn ngữ ưu tiên của người dùng trong cookie.

- [cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

> Kể từ Intlayer v9, middleware này tôn trọng tùy chọn `routing.enableProxy` (`true` theo mặc định). Đặt `routing.enableProxy: false` trong cấu hình của bạn để biến nó thành pass-through mà không cần xóa tệp này. Xem [ghi chú phát hành v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/releases/v9.md).

- [ghi chú phát hành v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/releases/v9.md)

> Nếu bạn cần kết hợp nhiều middleware với nhau (ví dụ, `intlayerMiddleware` cùng với xác thực hoặc các middleware tùy chỉnh), Intlayer hiện cung cấp một helper gọi là `multipleMiddlewares`.

```ts
import {
  multipleMiddlewares,
  intlayerMiddleware,
} from "next-intlayer/middleware";
import { customMiddleware } from "@utils/customMiddleware";

export const middleware = multipleMiddlewares([
  intlayerMiddleware,
  customMiddleware,
]);
```

</Step>
<Step number={9} title="Quốc tế hóa metadata của bạn" isOptional={true}>

Để dịch metadata như tiêu đề trang, hãy đọc nội dung bằng `getIntlayer` trong hàm `generateMetadata` của Next.js.

```typescript fileName="src/app/[locale]/metadata.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";
import { Metadata } from "next";

const metadataContent = {
  key: "page-metadata",
  content: {
    title: t({
      en: "Create Next App",
      fr: "Créer une application Next.js",
      es: "Crear una aplicación Next.js",
      vi: "Tạo ứng dụng Next",
    }),
    description: t({
      en: "Generated by create next app",
      fr: "Généré par create next app",
      es: "Generado por create next app",
      vi: "Được tạo bởi create next app",
    }),
  },
} satisfies Dictionary<Metadata>;

export default metadataContent;
```

```json fileName="src/app/[locale]/metadata.content.json" contentDeclarationFormat="json"
{
  "key": "page-metadata",
  "content": {
    "title": {
      "$t": {
        "en": "Create Next App",
        "fr": "Créer une application Next.js",
        "es": "Crear una aplicación Next.js",
        "vi": "Tạo ứng dụng Next"
      }
    },
    "description": {
      "$t": {
        "en": "Generated by create next app",
        "fr": "Généré par create next app",
        "es": "Generado por create next app",
        "vi": "Được tạo bởi create next app"
      }
    }
  }
}
```

````typescript fileName="src/app/[locale]/layout.tsx or src/app/[locale]/page.tsx" codeFormat={["typescript", "esm"]}
import { getIntlayer, getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";
import type { LocalPromiseParams } from "next-intlayer";

export const generateMetadata = async ({
  params,
}: LocalPromiseParams): Promise<Metadata> => {
  const { locale } = await params;

  const metadata = getIntlayer("page-metadata", locale);

  /**
   * Tạo một đối tượng chứa tất cả các url cho mỗi ngôn ngữ.
   *
   * Ví dụ:
   * ```ts
   *  getMultilingualUrls('/about');
   *
   *  // Trả về
   *  // {
   *  //   en: '/about',
   *  //   fr: '/fr/about',
   *  //   es: '/es/about',
   *  // }
   * ```
   */
  const multilingualUrls = getMultilingualUrls("/");
  const localizedUrl =
    multilingualUrls[locale as keyof typeof multilingualUrls];

  return {
    ...metadata,
    alternates: {
      canonical: localizedUrl,
      languages: { ...multilingualUrls, "x-default": "/" },
    },
    openGraph: {
      url: localizedUrl,
    },
  };
};

// ... Phần còn lại của mã
````

> Lưu ý rằng hàm `getIntlayer` được nhập từ `next-intlayer` trả về nội dung của bạn được bao bọc trong một `IntlayerNode`, cho phép tích hợp với trình chỉnh sửa trực quan. Ngược lại, hàm `getIntlayer` được nhập từ `intlayer` trả về nội dung của bạn trực tiếp mà không có các thuộc tính bổ sung.

> Tìm hiểu thêm về tối ưu hóa metadata [trong tài liệu chính thức của Next.js](https://nextjs.org/docs/app/building-your-application/optimizing/metadata).

</Step>
<Step number={10} title="Quốc tế hóa sitemap.xml và robots.txt của bạn" isOptional={true}>

`getMultilingualUrls` tạo các URL đã bản địa hóa cho `sitemap.xml` và `robots.txt`.

```tsx fileName="src/app/sitemap.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { getMultilingualUrls } from "intlayer";
import type { MetadataRoute } from "next";

const sitemap = (): MetadataRoute.Sitemap => [
  {
    url: "https://example.com",
    alternates: {
      languages: {
        ...getMultilingualUrls("https://example.com"),
        "x-default": "https://example.com",
      },
    },
  },
  {
    url: "https://example.com/login",
    alternates: {
      languages: {
        ...getMultilingualUrls("https://example.com/login"),
        "x-default": "https://example.com/login",
      },
    },
  },
  {
    url: "https://example.com/register",
    alternates: {
      languages: {
        ...getMultilingualUrls("https://example.com/register"),
        "x-default": "https://example.com/register",
      },
    },
  },
];

export default sitemap;
```

```tsx fileName="src/app/robots.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { MetadataRoute } from "next";
import { getMultilingualUrls } from "intlayer";

// Lấy tất cả các URL đa ngôn ngữ từ một danh sách URL
const getAllMultilingualUrls = (urls: string[]) =>
  urls.flatMap((url) => Object.values(getMultilingualUrls(url)) as string[]);

// Định nghĩa cấu hình robots.txt
const robots = (): MetadataRoute.Robots => ({
  rules: {
    userAgent: "*",
    allow: ["/"],
    disallow: getAllMultilingualUrls(["/login", "/register"]), // Không cho phép truy cập các trang đăng nhập và đăng ký
  },
  host: "https://example.com",
  sitemap: `https://example.com/sitemap.xml`,
});

export default robots;
```

> Tìm hiểu thêm về tối ưu hóa sitemap [trong tài liệu chính thức của Next.js](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap). Tìm hiểu thêm về tối ưu hóa robots.txt [trong tài liệu chính thức của Next.js](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots).

</Step>
<Step number={11} title="Thay đổi ngôn ngữ nội dung của bạn" isOptional={true}>

Để thay đổi ngôn ngữ của nội dung trong Next.js, cách được khuyến nghị là sử dụng component `Link` để chuyển hướng người dùng đến trang đã được địa phương hóa phù hợp. Component `Link` cho phép tải trước trang, giúp tránh việc tải lại toàn bộ trang.

```tsx fileName="src/components/LocaleSwitcher.tsx" codeFormat={["typescript", "esm"]}
"use client";

import {
  Locales,
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
} from "intlayer";
import { useLocale } from "next-intlayer";
import { type FC } from "react";
import Link from "next/link";

export const LocaleSwitcher: FC = () => {
  const { locale, pathWithoutLocale, availableLocales, setLocale } =
    useLocale();

  return (
    <div>
      <button popoverTarget="localePopover">{getLocaleName(locale)}</button>
      <div id="localePopover" popover="auto">
        {availableLocales.map((localeItem) => (
          <Link
            href={getLocalizedUrl(pathWithoutLocale, localeItem)}
            hrefLang={localeItem}
            key={localeItem}
            aria-current={locale === localeItem ? "page" : undefined}
            onClick={() => setLocale(localeItem)}
            replace // Sẽ đảm bảo rằng nút "quay lại" trên trình duyệt sẽ chuyển hướng về trang trước đó
          >
            <span>
              {/* Locale - ví dụ: FR */}
              {localeItem}
            </span>
            <span>
              {/* Ngôn ngữ trong Locale hiện tại - ví dụ Francés với locale hiện tại được đặt thành Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Ngôn ngữ theo Locale của chính nó - ví dụ: Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* Ngôn ngữ bằng tiếng Anh - ví dụ French */}
              {getLocaleName(localeItem, Locales.ENGLISH)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};
```

> Một cách thay thế là sử dụng hàm `setLocale` được cung cấp bởi hook `useLocale`. Hàm này sẽ không cho phép prefetch trang. Xem thêm chi tiết trong [tài liệu hook `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/next-intlayer/useLocale.md).

- [tài liệu hook `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/next-intlayer/useLocale.md)

> Bạn cũng có thể thiết lập một hàm trong tùy chọn `onLocaleChange` để kích hoạt một hàm tùy chỉnh khi locale thay đổi.

```tsx fileName="src/components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";
import { getLocalizedUrl, Locales } from "intlayer";

// ... Phần còn lại của code

const { setLocale } = useLocale();

return (
  <button onClick={() => setLocale(Locales.FRENCH)}>
    Chuyển sang tiếng Pháp
  </button>
);
```

> Tài liệu tham khảo:
>
> - [hook `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/next-intlayer/useLocale.md)
> - [hook `getLocaleName`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getLocaleName.md)
> - [hook `getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getLocalizedUrl.md)
> - [hook `getHTMLTextDir`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getHTMLTextDir.md)
> - [thuộc tính `hrefLang`](https://developers.google.com/search/docs/specialty/international/localized-versions?hl=fr)
> - [thuộc tính `lang`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang)
> - [thuộc tính `dir`](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/dir)
> - [thuộc tính `aria-current`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current)

- [`useLocale` hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/next-intlayer/useLocale.md)
- [`getLocaleName` function](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getLocaleName.md)
- [`getLocalizedUrl` function](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getLocalizedUrl.md)
- [`getHTMLTextDir` function](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getHTMLTextDir.md)

</Step>
<Step number={12} title="Tạo một Component Link Đa Ngôn Ngữ" isOptional={true}>

Chọn một trong ba cách: một component nhỏ (nhẹ nhất), `localize()` (giữ nguyên kiểu của router) hoặc tùy chọn `navigation` của plugin (không cần đổi import, phù hợp với ứng dụng có sẵn).

<Tabs group="localized-link">
  <Tab label="Component" value="component">

Một component bản địa hóa đích đến bằng `localizeHref`:

```tsx fileName="src/components/Link.tsx" codeFormat={["typescript", "esm"]}
"use client";

import { localizeHref } from "intlayer";
import { useLocale } from "next-intlayer";
import NextLink from "next/link";
import type { ComponentProps } from "react";

export const Link = ({ href, ...props }: ComponentProps<typeof NextLink>) => {
  const { locale } = useLocale();

  return <NextLink {...props} href={localizeHref(href, locale)} />;
};
```

- Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.

Trong code, bản địa hóa đích đến theo cùng cách. Với hook bên dưới, `router.push("/about")` sẽ đi tới `/fr/about`:

```tsx fileName="src/hooks/useLocalizedRouter.ts" codeFormat={["typescript", "esm"]}
"use client";

import { localizeHref } from "intlayer";
import { useLocale } from "next-intlayer";
import { useRouter } from "next/navigation";

export const useLocalizedRouter = (): ReturnType<typeof useRouter> => {
  const router = useRouter();
  const { locale } = useLocale();

  return {
    ...router,
    push: (href, options) => router.push(localizeHref(href, locale), options),
    replace: (href, options) =>
      router.replace(localizeHref(href, locale), options),
  };
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Bọc `Link` (`next/link`) bằng `localize`: props và kiểu dữ liệu được giữ nguyên, còn các URL nội bộ được bản địa hóa theo locale hiện tại. Người dùng nói tiếng Pháp nhấp vào `/about` sẽ đến `/fr/about`.

```tsx fileName="src/components/Link.tsx" codeFormat={["typescript", "esm"]}
"use client";

import NextLink from "next/link";
import { localize } from "next-intlayer/navigation";

export const Link = localize(NextLink);
```

- Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.
- Truyền `locale` để liên kết tới locale khác: `<Link href="/about" locale="es">` trỏ tới `/es/about`.

`localize` cũng bọc các hook điều hướng. Với hook bên dưới, `router.push("/about")` sẽ đi tới `/fr/about`:

```tsx fileName="src/hooks/useLocalizedRouter.ts" codeFormat={["typescript", "esm"]}
"use client";

import { useRouter } from "next/navigation";
import { localize } from "next-intlayer/navigation";

export const useLocalizedRouter = localize(useRouter);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

Tùy chọn `navigation` bản địa hóa `Link` (`next/link`), `useRouter` (`next/navigation`) lúc build, chỉ trong code của bạn: import giữ nguyên và `<Link href="/about">` sẽ đi tới `/fr/about`.

```ts fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { withIntlayer } from "next-intlayer/server";

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig, { navigation: true });
```

Với plugin, link sẽ theo ngôn ngữ hiện tại. Với link sang ngôn ngữ khác, như trong bộ chuyển ngôn ngữ, hãy dùng `localize()` và prop `locale` của nó (tab trước).

  </Tab>
</Tabs>

</Step>
<Step number={13} title="Lấy ngôn ngữ hiện tại trong Server Actions" isOptional={true}>

Nếu bạn cần lấy locale đang hoạt động bên trong một Server Action (ví dụ: để địa phương hóa email hoặc chạy logic nhận biết locale), hãy gọi `getLocale` từ `next-intlayer/server`:

```tsx fileName="src/app/actions/getLocale.ts" codeFormat="typescript"
"use server";

import { getLocale } from "next-intlayer/server";

export const myServerAction = async () => {
  const locale = await getLocale();

  // Thực hiện một số việc với locale
};
```

> Hàm `getLocale` tuân theo chiến lược phân tầng để xác định locale của người dùng:
>
> 1. Đầu tiên, nó kiểm tra các header của yêu cầu để tìm giá trị locale có thể đã được middleware thiết lập
> 2. Nếu không tìm thấy locale trong header, nó sẽ tìm locale được lưu trong cookie
> 3. Nếu không tìm thấy cookie, nó sẽ cố gắng phát hiện ngôn ngữ ưu tiên của người dùng từ cài đặt trình duyệt của họ
> 4. Trong trường hợp cuối cùng, nó sẽ sử dụng locale mặc định được cấu hình trong ứng dụng
>
> Điều này đảm bảo locale phù hợp nhất được chọn dựa trên ngữ cảnh có sẵn.

</Step>
<Step number={14} title="Tối ưu kích thước bundle của bạn" isOptional={true}>

Khi sử dụng `next-intlayer`, các từ điển được bao gồm trong bundle cho mỗi trang theo mặc định. Để tối ưu kích thước bundle, Intlayer cung cấp một plugin SWC tùy chọn thay thế thông minh các lệnh gọi `useIntlayer` bằng cách sử dụng macro. Điều này đảm bảo các từ điển chỉ được bao gồm trong các bundle của những trang thực sự sử dụng chúng.

Để kích hoạt tối ưu này, hãy cài đặt gói `@intlayer/swc`. Khi đã cài đặt, `next-intlayer` sẽ tự động phát hiện và sử dụng plugin:

```bash packageManager="npm"
npm install @intlayer/swc --save-dev
```

```bash packageManager="pnpm"
pnpm add @intlayer/swc --save-dev
```

```bash packageManager="yarn"
yarn add @intlayer/swc --save-dev
```

```bash packageManager="bun"
bun add @intlayer/swc --dev
```

> Lưu ý: Tối ưu hóa này chỉ khả dụng cho Next.js 13 trở lên.

> Lưu ý: Gói này không được cài đặt mặc định vì các plugin SWC vẫn đang trong giai đoạn thử nghiệm trên Next.js. Điều này có thể thay đổi trong tương lai.

> Lưu ý: với `importMode: 'dynamic'` hoặc `'fetch'` (trong cấu hình `dictionary`), `useIntlayer` dựa vào Suspense. Hãy bọc các component gọi nó trong một boundary `Suspense`. Bạn không thể gọi nó ở cấp cao nhất của Page hay Layout.

</Step>

</Steps>

### Theo dõi các thay đổi từ điển trên Turbopack

<Tabs>
 <Tab label='Intlayer >=9.5' value='intlayer>=9.5'>

Kể từ next-intlayer v9.5, `withIntlayer` tự khởi động content watcher, không cần thiết lập thêm.

 </Tab>
 <Tab label='Intlayer <9.5' value='intlayer<9.5'>

Khi sử dụng Turbopack làm máy chủ phát triển của bạn với lệnh `next dev --turbopack`, các thay đổi từ điển sẽ không được tự động phát hiện theo mặc định.

Hạn chế này xảy ra vì Turbopack không thể chạy các plugin webpack song song để theo dõi các thay đổi trong tệp nội dung của bạn. Để giải quyết vấn đề này, bạn sẽ cần sử dụng lệnh `intlayer watch` để chạy đồng thời cả máy chủ phát triển và trình theo dõi xây dựng Intlayer.

```json5 fileName="package.json"
{
  // ... Các cấu hình package.json hiện có của bạn
  "scripts": {
    // ... Các cấu hình scripts hiện có của bạn
    "dev": "intlayer watch --with 'next dev --turbopack'",
  },
}
```

  </Tab>
</Tabs>

### Cấu hình TypeScript

Intlayer sử dụng module augmentation để tận dụng lợi ích của TypeScript và làm cho codebase của bạn mạnh mẽ hơn.

<Columns>
  <Column>

![Tự động hoàn thành](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![Lỗi dịch thuật](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

Thêm các kiểu được tạo tự động để có tự động hoàn thành và lỗi kiểu cho nội dung. `intlayer init` làm việc này cho bạn:

```json5 fileName="tsconfig.json"
{
  // ... Các cấu hình TypeScript hiện có của bạn
  "include": [
    // ... Các cấu hình TypeScript hiện có của bạn
    ".intlayer/**/*.ts", // Bao gồm các kiểu được tạo tự động
  ],
}
```

### Cấu hình Git

Thư mục `.intlayer` được tạo từ các tệp nội dung, vì vậy hãy để nó ngoài Git.

`intlayer init` làm việc này cho bạn:

```plaintext fileName=".gitignore"
# Bỏ qua các tệp được tạo bởi Intlayer
.intlayer
```

### Tiện ích mở rộng VS Code

Cài tiện ích Intlayer cho VS Code:

- [Cài đặt từ VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![Nhấn F12 trên useIntlayer trong Home.tsx để mở tệp nội dung home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Tiện ích mở rộng này cung cấp:

- **Tự động hoàn thành** cho các khóa dịch.
- **Phát hiện lỗi thời gian thực** cho các bản dịch bị thiếu.
- **Xem trước nội dung dịch ngay trong dòng**.
- **Các hành động nhanh** để dễ dàng tạo và cập nhật bản dịch.

Để biết thêm chi tiết về cách sử dụng tiện ích mở rộng, tham khảo [tài liệu Tiện ích mở rộng Intlayer cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md).

- [tài liệu Tiện ích mở rộng Intlayer cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

### Tiến xa hơn

Người dịch có thể sửa văn bản ngay trong ứng dụng đang chạy, hoặc bên ngoài mã nguồn trong Intlayer Studio:

![Trình soạn thảo trực quan: một văn bản được chọn trong ứng dụng, với giá trị tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha ở bảng bên cạnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng Next.js 15?">

Trường `i18n` của `next.config.js` không áp dụng cho App Router, do đó lớp bản địa hóa luôn là một lựa chọn thư viện:

- **`next-intl`**, **`next-i18next` / `i18next`** và **`react-intl`**: các lựa chọn lâu đời, dựa trên catalog tin nhắn JSON hoặc ICU được tải theo từng namespace.
- **`Lingui`**: dựa trên việc trích xuất, với tin nhắn ICU được biên dịch tại thời điểm build.
- **`Intlayer`**: giải pháp tiên tiến nhất. Nội dung được khai báo ở bất kỳ đâu trong codebase ([cạnh từng component hoặc tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md)), biên dịch tại thời điểm build thành từ điển theo từng component, fully typed, kèm dịch thuật AI, visual editor và Intlayer Studio.

Các thư viện dựa trên namespace gửi nguyên catalog JSON tới một trang. Intlayer chỉ gửi nội dung của những component được render. Xem [tại sao chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md) và [benchmark i18n cho Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md).

- [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md)
- [Giải pháp i18n tốt nhất cho Next.js năm 2027 - Báo cáo Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)

</Question>
<Question title="i18n làm tăng kích thước bundle Next.js của tôi bao nhiêu?">

Ít hơn đáng kể so với các giải pháp dựa trên namespace, vì trang không bao giờ tải catalog mà nó không hiển thị. Server Components phân giải nội dung ngay trên server, và compiler tại thời điểm build thay thế các lệnh gọi `useIntlayer` bằng chính xác các mục từ điển mà component sử dụng. [Từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md) chia phần còn lại theo từng locale. Trên Next.js, thư viện nặng 5,2 KB khi nén gzip, so với 13,2 KB của `next-intl` và 21,3 KB của `next-i18next` ([benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)). Xem [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md).

- [Từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [Giải pháp i18n tốt nhất cho Next.js năm 2027 - Báo cáo Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)

</Question>
<Question title="Tôi có thể di chuyển từ next-intl, next-i18next hoặc i18next mà không cần viết lại các component của mình không?">

Có, và có hai cách. Bạn có thể di chuyển nội dung dần dần bằng [hướng dẫn di chuyển từ next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md) hoặc [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md). Hoặc giữ nguyên hoàn toàn API hiện tại: [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) cung cấp chính xác API của `next-intl`, `react-i18next` và `react-intl`, nhưng chạy trên từ điển Intlayer, nên chỉ import thay đổi còn code component thì không.

- [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md)
- [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md)
- [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) giữ cho các tệp `/messages/{locale}/{namespace}.json` của bạn là nguồn sự thật duy nhất và tạo các từ điển Intlayer từ chúng theo cả hai hướng. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md) làm điều tương tự cho các catalog gettext, và [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) cho phép bạn chia nội dung theo ngôn ngữ thay vì nhóm các locale trong một tệp.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. Chạy `npx intlayer extract` và Intlayer sẽ đọc các tệp nguồn của bạn, trích xuất các chuỗi dành cho người dùng và tạo tệp `.content` bên cạnh mỗi tệp, nhờ đó bạn chỉ cần xem lại diff thay vì sao chép chuỗi vào catalog thủ công. Xem [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md).

- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Để tự động hóa hoàn toàn, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) làm việc tương tự tại thời điểm build trên mã JSX, TSX, Vue và Svelte, tạo từ điển sau mỗi thay đổi mà không cần quản lý khóa thủ công. Nó hoạt động bằng phân tích tĩnh, nên các chuỗi chỉ tồn tại ở runtime nằm ngoài tầm với, và nó cần một vài annotation để phân biệt văn bản dành cho người dùng với logic ứng dụng.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

</Question>
<Question title="Có những công cụ editor và AI agent nào có sẵn?">

Năm công cụ, tất cả đều tùy chọn:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)**: nhảy từ khóa `useIntlayer` đến tệp nội dung khai báo nó, trích xuất nội dung từ component, và chạy build, fill, test, push và pull từ command palette hoặc tab Intlayer riêng.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**: khả năng tương tự trong mọi trình soạn thảo hỗ trợ LSP, với go to definition, find all references, xem trước giá trị bản dịch khi hover, tự động hoàn thành khóa và trường, cùng cảnh báo khi một khóa không được khai báo ở đâu. Nó cũng nhận diện các lệnh gọi `i18next`, `react-i18next`, `next-intl` và `use-intl`, hữu ích trong lúc di chuyển.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)**: cung cấp tài liệu và CLI Intlayer cho Cursor, VS Code, Claude Desktop, Claude Code và ChatGPT, để trợ lý trả lời dựa trên tài liệu hiện hành thay vì đoán, và có thể tự chạy các lệnh như `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**: các kỹ năng chuyên biệt như `intlayer-config`, `intlayer-cli` và `intlayer-content`, cùng một kỹ năng cho mỗi framework, dạy agent về thiết lập routing của bạn và các loại node nội dung.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)**: `no-raw-text` phát hiện chuỗi hardcoded, cùng các quy tắc khác cho khóa từ điển tĩnh và nội dung không dùng đến.

</Question>
<Question title="Intlayer hỗ trợ những phiên bản Next.js nào?">

Next.js 12, 13, 14, 15 và 16. Hướng dẫn này dành cho Next.js 15. Với Next.js 16, hãy làm theo [hướng dẫn Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md). Với Next.js 14, hãy làm theo [hướng dẫn Next.js 14](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_14.md). Với Pages Router, hãy làm theo [hướng dẫn Pages Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_page_router.md).

- [hướng dẫn Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)
- [hướng dẫn Next.js 14](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_14.md)
- [hướng dẫn Pages Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_page_router.md)

</Question>
<Question title="Intlayer có hoạt động với React Server Components không?">

Có. Next.js 15 biến `params` thành một promise trong layout và page, và hướng dẫn này await nó trước khi truyền locale vào provider. Nội dung được phân giải trên server bên trong Server Components, nên không có từ điển nào được gửi tới client cho văn bản render phía server, và Client Components đọc cùng các từ điển đó qua provider.

</Question>
<Question title="Tôi có bắt buộc phải đưa locale vào URL như /vi/about không?">

Không. `routing.mode` chấp nhận `"prefix-no-default"` (mặc định: `/about` cho locale mặc định và `/vi/about` cho các locale khác), `"prefix-all"`, `"no-prefix"` (xác định từ cookie, header hoặc domain) và `"search-params"` (`/about?locale=vi`). `routing.domains` ánh xạ mỗi locale tới tên miền riêng. Xem [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md) và [hướng dẫn không dùng đường dẫn locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)
- [guide without locale path](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)

</Question>
<Question title="Làm cách nào để thêm thẻ hreflang và metadata được bản địa hóa cho SEO?">

Bước 9 trình bày `generateMetadata`, bước 10 trình bày `sitemap.xml` và `robots.txt`. `getMultilingualUrls` tạo map `alternates.languages` cho mọi locale đã khai báo, bao gồm mục `x-default`, để công cụ tìm kiếm trả về đúng phiên bản ngôn ngữ.

</Question>
<Question title="Tôi có cần middleware không?">

Chính middleware phát hiện locale của người truy cập và chuyển hướng tới tiền tố tương ứng, nên bạn cần nó trừ khi tự xử lý routing theo locale. Bước 8 trình bày cấu hình, gồm cả matcher loại trừ các route API, tài nguyên tĩnh và `_next`.

</Question>
<Question title="Làm cách nào để tạo component Link được bản địa hóa?">

Bước 12 minh họa điều này. `localize` bọc `Link` của Next.js, nên một liên kết nội bộ viết là `/about` sẽ thành `/fr/about` với người dùng nói tiếng Pháp mà bạn không cần lặp lại locale ở mỗi chỗ gọi.

</Question>
<Question title="Làm cách nào tôi có thể dịch ứng dụng tự động bằng AI?">

Chạy `npx intlayer fill`. CLI phát hiện các bản dịch còn thiếu và điền chúng bằng LLM bạn chọn sử dụng provider và API key của riêng bạn. Flag `--git-diff` giới hạn thao tác ở nội dung đã thay đổi trên branch hiện tại. Xem [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md) và [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md).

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

Thông qua [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), chạy trên hạ tầng của riêng bạn và cho phép bất kỳ ai sửa văn bản ngay trên ứng dụng đang chạy, hoặc [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md), đưa nội dung ra ngoài code để có thể thay đổi mà không cần triển khai.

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
