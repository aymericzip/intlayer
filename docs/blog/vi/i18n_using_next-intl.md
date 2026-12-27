---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl trên Next.js 16: hướng dẫn cài đặt App Router"
description: "Cài đặt next-intl trong Next.js 16 với next/root-params và proxy.ts, xem điểm khác biệt trên Next.js 14 và 15, rồi tự động hóa bản dịch với Intlayer."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - quốc tế hóa
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Cách cài đặt next-intl trong Next.js 16 (App Router)

Từ Next.js 16.3, next-intl đọc locale từ `next/root-params`. Các trang vẫn là trang tĩnh mà không cần `setRequestLocale`. Phần đầu hướng dẫn cài đặt, phần hai để Intlayer trích xuất và dịch nội dung của chính ứng dụng đó.

## Mục lục

<TOC/>

## Những gì thay đổi theo phiên bản Next.js

| Next.js       | File routing    | Cách next-intl đọc locale          | Để giữ trang tĩnh                                                       |
| :------------ | :-------------- | :--------------------------------- | :---------------------------------------------------------------------- |
| 16.3+         | `proxy.ts`      | `next/root-params`                 | `generateStaticParams` trong root layout                                |
| 16.0 đến 16.2 | `proxy.ts`      | `next/root-params`, cần bật flag   | `generateStaticParams` trong root layout                                |
| 15.5          | `middleware.ts` | `next/root-params`, cần bật flag   | `generateStaticParams` trong root layout                                |
| Đến 15.4      | `middleware.ts` | `requestLocale`, do middleware gửi | `generateStaticParams`, và `setRequestLocale` trong mọi layout và trang |

Flag này là `experimental: { rootParams: true }` trong `next.config.ts`. `requestLocale` và `setRequestLocale` vẫn hoạt động trên các phiên bản mới, nhưng next-intl hiện gọi chúng là legacy.

## Phần 1: Cài đặt next-intl

Nếu coding agent viết phần cài đặt, hãy đưa cho nó prompt này và dùng các bước bên dưới để kiểm tra kết quả:

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
```

<Steps>
<Step number={1} title="Cài next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

Sau đó đăng ký plugin. Plugin tự tìm thấy `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Khai báo locale và proxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

Proxy lấy locale từ URL, rồi từ cookie `NEXT_LOCALE`, rồi từ ngôn ngữ trình duyệt.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="Tải message bằng getRequestConfig">

Tạo một file JSON cho mỗi locale. Cấp key đầu tiên là namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

Request config sẽ tải chúng. Đây là file phụ thuộc vào phiên bản Next.js của bạn.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 trở lên'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` lấy tên từ thư mục `[locale]`. Trước 16.3, hãy bật flag `rootParams`, nếu không build sẽ lỗi ở import này.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 trở xuống'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

Gọi `setRequestLocale(locale)` trong mọi layout và trang, trước mọi hàm next-intl khác. Trang nào thiếu lệnh này sẽ được render ở mỗi request.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="Chuyển route vào app/[locale]">

`[locale]/layout.tsx` phải là root layout, tức là layout render `<html>`. Nếu không, `locale` không phải là root param.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider` gửi mọi message đến trình duyệt, kể cả message của các trang khác. Với ứng dụng lớn, hãy truyền cho nó prop `messages` chỉ gồm những namespace mà trang cần.

</Step>
<Step number={5} title="Đọc message: useTranslations vs getTranslations">

| Ở đâu                                          | API                                                     |
| :--------------------------------------------- | :------------------------------------------------------ |
| Server Component async, `generateMetadata`     | `await getTranslations("about")`                        |
| Client Component, Server Component không async | `useTranslations("about")`                              |
| Server Actions, Route Handlers                 | `await getTranslations({ locale, namespace: "about" })` |

Root params không tồn tại trong Server Actions và Route Handlers, nên hãy tự truyền locale ở đó.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

Chạy `next build` để kiểm tra kết quả. Mỗi trang phải xuất hiện một lần cho mỗi locale với ký hiệu `●`. Ký hiệu `ƒ` nghĩa là trang được render ở mỗi request.

Về `hreflang`, sitemap và `robots.txt`, xem [Quốc tế hóa và SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/internationalization_and_SEO.md).

- [Quốc tế hóa và SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/internationalization_and_SEO.md)

## Phần 2: Tự động hóa nội dung với Intlayer

next-intl hiển thị message của bạn. Bạn vẫn phải viết key, chuyển string vào JSON và dịch từng file. Intlayer có thể đảm nhận việc đó mà không thay thế các lệnh gọi `useTranslations` của bạn.

<Steps>
<Step number={1} title="Chạy intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

Lệnh này phát hiện next-intl và thay đổi bốn thứ:

| Mục                  | Thay đổi                                                                                                       |
| :------------------- | :------------------------------------------------------------------------------------------------------------- |
| Package              | Thêm `intlayer`, `next-intlayer` và `@intlayer/next-intl`, đồng thời chuyển `next-intl` sang `devDependencies` |
| `next.config.ts`     | Import plugin từ `@intlayer/next-intl/plugin`                                                                  |
| `intlayer.config.ts` | File mới, gồm các locale và đường dẫn đến message JSON của bạn                                                 |
| Type, `.gitignore`   | Thêm thư mục `.intlayer` được sinh ra                                                                          |

Component, route và file JSON của bạn giữ nguyên.

</Step>
<Step number={2} title="Kiểm tra routing">

[Adapter `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-intl.md) đáp ứng các import `next-intl` trong code của bạn. Có hai điểm cần kiểm tra sau `init`:

- Trong `intlayer.config.ts`, đặt `routing.enableProxy` thành `true`. `proxy.ts` của bạn giờ chạy qua Intlayer và không làm gì khi giá trị này là `false`.
- Adapter chưa đọc `next/root-params`. Hãy gọi `setRequestLocale` trong các layout và trang để giữ chúng tĩnh, như trên Next.js 15.4.

- [Adapter `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-intl.md)

</Step>
<Step number={3} title="Trích xuất văn bản hard-code">

Viết component với văn bản thông thường, rồi chạy:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

Văn bản được chuyển vào một file nội dung, và component đọc từ đó:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

Mặc định, văn bản được đưa vào file `.content.ts` cạnh component. Để giữ mọi thứ trong các file JSON của next-intl, hãy thêm một [quy tắc nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md):

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [Quy tắc nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md)

</Step>
<Step number={4} title="Hoặc để compiler làm việc đó">

[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) trích xuất văn bản khi Next.js build và không đụng đến component của bạn. Cài `@intlayer/babel`, rồi bật nó lên:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| Bạn muốn                                                    | Dùng               |
| :---------------------------------------------------------- | :----------------- |
| Xem lại từng thay đổi, hoặc dọn dẹp một ứng dụng có sẵn     | `intlayer extract` |
| Viết văn bản thông thường và không bao giờ phải quản lý key | Compiler           |

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

</Step>
<Step number={5} title="Dịch những phần còn thiếu">

```bash
npx intlayer fill
```

`fill` dịch các locale còn thiếu bằng nhà cung cấp AI và key được đặt trong `intlayer.config.ts`, đồng thời giữ nguyên các bản dịch hiện có. Hãy chạy lệnh này trước khi build production: file nội dung mới chỉ có locale mặc định, và TypeScript sẽ từ chối nó cho đến khi có đủ các locale khác. `npx intlayer test` liệt kê những gì còn thiếu, ví dụ trong CI của bạn.

- [Lệnh `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)
- [Lệnh `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/test.md)

</Step>
<Step number={6} title="Thiết lập editor và agent">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

[Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md) hiểu `useTranslations` và `getTranslations`. Di chuột lên một key để đọc các bản dịch, nhấp vào để mở message, và trích xuất văn bản từ gợi ý ở cuối dòng.

[Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md) và [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md) cung cấp cho coding agent tài liệu và các lệnh của Intlayer, nên bạn có thể yêu cầu nó "trích xuất và dịch trang bảng giá".

- [Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)

</Step>
</Steps>

[Template next-intl](https://github.com/aymericzip/next-intl-template) là một ứng dụng hoàn chỉnh chạy trên adapter.

## Kích thước bundle: next-intl và adapter

[Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md) build cùng một ứng dụng 10 trang, 10 locale với từng cấu hình (`next-intl` 4.14.2) và đo những gì được gửi xuống trình duyệt.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Số liệu chính (gzip):

| Cấu hình                       | Kích thước thư viện | JS trung bình mỗi trang | Rò rỉ locale khác | Rò rỉ trang khác |
| :----------------------------- | ------------------: | ----------------------: | ----------------: | ---------------: |
| Cơ bản (không i18n)            |                   - |                141.0 KB |              0.0% |             0.0% |
| `next-intl`                    |             14.7 KB |                153.6 KB |              4.2% |            89.8% |
| `@intlayer/next-intl` (compat) |              8.0 KB |                148.7 KB |              0.0% |             0.0% |
| `next-intlayer` (Intlayer gốc) |              5.5 KB |                141.3 KB |              0.0% |             0.0% |

Trong cấu hình `next-intl`, mọi message được tải trong một layout dùng chung. Vì vậy 89.8% văn bản gửi đến một trang thuộc về các trang khác.

## Câu hỏi thường gặp

<FAQ>

<Question title="Tôi còn cần setRequestLocale với next-intl không?">

Từ Next.js 16.3 thì không, nếu `src/i18n/request.ts` đọc locale từ `next/root-params`. Từ 15.5 đến 16.2, hãy bật `experimental.rootParams` trước. Trên các phiên bản cũ hơn, hãy gọi nó trong mọi layout và trang bạn muốn giữ tĩnh.

</Question>

<Question title="next-intl có hoạt động với Next.js 16 và proxy.ts không?">

Có. Next.js 16 đổi tên `middleware.ts` thành `proxy.ts`. Nội dung file không thay đổi.

</Question>

<Question title="Tôi có cần NextIntlClientProvider không?">

Chỉ với các Client Component gọi hook của next-intl. Server Component đọc trực tiếp request config.

</Question>

<Question title="Tôi có phải viết lại code next-intl để dùng Intlayer không?">

Không. `@intlayer/next-intl` có cùng API, nên các lệnh gọi `useTranslations` và `getTranslations` vẫn giữ nguyên. Bạn có thể chuyển sang `useIntlayer` từng component một, hoặc không bao giờ chuyển.

</Question>

<Question title="next-intl hay next-i18next?">

Cả hai đều hoạt động với App Router. next-intl dùng message ICU, next-i18next dùng định dạng và plugin của i18next. Xem [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## Tìm hiểu thêm

- [Chuyển từ next-intl sang Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer với Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)
- [Tham khảo `intlayer init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)
- [Bộ benchmark i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)
