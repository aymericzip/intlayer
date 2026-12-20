---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "GT tiếp quản Paraglide: có nên chuyển sang Intlayer vào năm 2027?"
description: "Paraglide JS đã về với General Translation. Nếu bạn chọn Paraglide vì bundle nhỏ, hãy xem cách đưa thông báo trở lại component, để trình biên dịch Intlayer trích xuất nội dung và chỉ tải ngôn ngữ hiện tại."
keywords:
  - Paraglide
  - Paraglide JS
  - Chuyển đổi
  - General Translation
  - Intlayer
  - Trình biên dịch
  - TanStack Start
  - Quốc tế hóa
  - i18n
  - Kích thước bundle
  - Blog
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# Vì sao nên cân nhắc chuyển từ Paraglide JS sang Intlayer vào năm 2027?

Paraglide JS từng là một trong những thư viện i18n được TanStack giới thiệu. Cả hướng dẫn i18n chính thức của TanStack Router lẫn ví dụ `start-i18n-paraglide` đều dùng thư viện này.

Ngày 16 tháng 11 năm 2026, Paraglide JS gia nhập General Translation (GT). Dự án vẫn dùng giấy phép MIT và các ứng dụng hiện có vẫn hoạt động. Tuy nhiên, định hướng đã thay đổi. [README của Paraglide](https://github.com/opral/paraglide-js) hiện khuyên dùng GT để dịch các tệp thông báo. Nếu bạn muốn đưa văn bản trở lại component, GT đề xuất dùng SDK của họ là [`gt-react` hoặc `gt-next`](https://github.com/generaltranslation/gt).

Có rủi ro là việc bảo trì Paraglide sẽ chậm lại trong những tháng tới. Thông báo cho biết nhóm GT tiếp quản việc bảo trì nhưng không nói tác giả sẽ gia nhập GT. Inlang, công ty đứng sau Paraglide, cũng không gia nhập GT. Hầu hết những người từng phát triển phần lõi đã chuyển sang công ty khác.
GT cũng đang thúc đẩy SDK riêng, dù đến tháng 12 năm 2026 SDK này vẫn chưa trưởng thành (xem phần dưới). GT cam kết sửa lỗi và vá lỗ hổng bảo mật, nhưng lộ trình phát triển tập trung vào CLI dịch thuật, dashboard và dịch vụ suy luận của GT. Lượt tải [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) hằng tuần trên npm giảm từ 1,51 triệu (7–13 tháng 11) xuống 1,32 triệu (27 tháng 11 đến 3 tháng 12), tức khoảng 13%. Giai đoạn thứ hai trùng tuần Lễ Tạ ơn ở Mỹ, nên một phần mức giảm là do yếu tố mùa vụ.

Nếu bạn muốn tự quản lý bản dịch thay vì phụ thuộc vào công ty bán dịch vụ dịch thuật, Intlayer có thể tạo bản dịch miễn phí trên máy của bạn. Bạn dùng khóa API của mình (OpenAI, Anthropic, Mistral...) hoặc chạy mô hình cục bộ bằng Ollama hay LM Studio.

<TOC/>

## Điểm mạnh của Paraglide

Paraglide biên dịch từng thông báo thành một hàm JavaScript riêng, chẳng hạn `m.hero_title()`. Mỗi trang chỉ import các hàm thực sự gọi, nên bundler có thể loại bỏ thông báo của trang khác. Trong [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md), phần nội dung từ các trang khác mà Paraglide tải là 0%, trong khi đa số thư viện gửi một tệp JSON lớn cho mỗi ngôn ngữ.

- [Thư viện i18n cho TanStack Start - Báo cáo Benchmark 2026](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)

## Cái giá phải trả

Mỗi hàm thông báo đều import văn bản của tất cả các ngôn ngữ:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...mỗi locale một nhánh
};
```

Người dùng tiếng Pháp cũng phải tải bản tiếng Anh, Tây Ban Nha, Đức... của mọi chuỗi trên trang. Với hai ngôn ngữ, một nửa số bản dịch tải về là dư thừa. Với mười ngôn ngữ, 90% nội dung dịch gửi tới trang sẽ không bao giờ hiển thị. Paraglide không có chế độ tải động để khắc phục việc này. Nếu tải từng hàm khi cần, trình duyệt có thể phải gửi hàng nghìn request.

Chi phí thứ hai đến từ `getLocale()`. Không có provider, mỗi lần gọi `m.key()` đều phải xác định lại locale qua cookie, storage hoặc URL. Trang có 200 chuỗi sẽ phải xác định locale 200 lần trong mỗi lượt render.

Xem thêm [Intlayer có nhẹ hơn Paraglide không?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/is_intlayer_lighter_than_paraglide.md).

- [Intlayer có nhẹ hơn Paraglide không?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/is_intlayer_lighter_than_paraglide.md)

## Phù hợp với Svelte hơn React

Paraglide sinh JavaScript thuần ngay trong dự án, nên cùng một mã đầu ra có thể chạy với Svelte, Vue, JavaScript thuần hoặc React. Trong template Svelte, `{m.hero_title()}` là cách viết tự nhiên. Tree shaking cũng đạt hiệu quả cao nhất trong benchmark dùng Svelte và Vite.

- Trong React, gọi một hàm cho từng chuỗi (`<>{m.hero_title()}</>`) có thể bị coi là một anti-pattern.
- React không biết kết quả phụ thuộc vào locale, nên khi locale thay đổi sẽ không có gì render lại. Mặc định, `setLocale()` của Paraglide tải lại toàn bộ trang.
- Mỗi lần mỗi component render, hàm lại chạy, kể cả bước xác định locale.
- Hàm trả về chuỗi không phù hợp với nội dung có định dạng, chẳng hạn liên kết hoặc thẻ `<strong>` ở giữa câu.

Intlayer cũng hỗ trợ nhiều framework, với tích hợp riêng cho cách render của từng framework: context và Server Components của React, ref của Vue, store của Svelte, signal của Solid và Angular. Ngoài ra còn có Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro và các framework phía server như Express hoặc Hono.

## Còn General Translation thì sao?

GT là một framework còn mới, kinh doanh bản dịch bằng AI được phân phối qua CDN của họ. Khi phân tích [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/t3code_i18n_reverse_engineered.md), một ứng dụng thực tế dùng `gt-react`, chúng tôi nhận thấy:

- Runtime sau khi nén gzip là **38 KB**, khoảng gấp đôi `react-i18next`.
- Cả ứng dụng dùng một catalog cho mỗi locale. Do đó **63%** dữ liệu người dùng tiếng Pháp tải về thuộc về những màn hình họ chưa mở.
- Mỗi chuỗi được gửi **hai lần**: bản gốc tiếng Anh nằm trong mã nguồn, bản dịch nằm trong catalog.
- Khóa là giá trị băm của văn bản tiếng Anh, nên sửa lỗi chính tả cũng làm thay đổi khóa.

- [Chúng tôi đã dịch ngược i18n của T3 Code: Chất lượng không còn là một lời hứa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/t3code_i18n_reverse_engineered.md)

Nếu bạn chọn Paraglide vì kích thước bundle, GT đi theo hướng ngược lại.

## Vì sao chọn Intlayer?

Intlayer cũng import từ điển tại nơi sử dụng, nên không tải nội dung của trang khác. Với `importMode: "dynamic"`, Intlayer chỉ tải locale hiện tại, điều Paraglide chưa làm được. Provider đọc locale một lần cho mỗi lượt render. Bạn viết văn bản trực tiếp trong JSX và trình biên dịch trích xuất văn bản khi build.

Kết quả đo trên mười trang dùng TanStack Start, sau khi nén gzip:

| Cấu hình                           | JS trung bình mỗi trang | Phần tăng so với mức nền | Nội dung locale khác | Nội dung trang khác |
| ---------------------------------- | ----------------------- | ------------------------ | -------------------- | ------------------- |
| Mức nền (không i18n)               | 111,0 KB                | -                        | 0,0%                 | 0,0%                |
| `paraglide` (mọi chiến lược)       | 125,1 KB                | +14,1 KB                 | 49,7%                | 0,0%                |
| `intlayer` (`importMode: dynamic`) | **118,6 KB**            | **+7,6 KB**              | **0,0%**             | **0,0%**            |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> Xem toàn bộ số liệu trong [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md) và [benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md).

- [Thư viện i18n cho TanStack Start - Báo cáo Benchmark 2026](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)
- [Thư viện i18n cho Next.js - Báo cáo Benchmark 2026](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md)

## So sánh tính năng

| Tính năng                                     | Intlayer                                                                                | Paraglide JS                                    | General Translation (`gt-react`, `gt-next`)                         |
| --------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------- |
| **Đơn vị bảo trì**                            | Nhóm Intlayer (Apache-2.0)                                                              | Nhóm GT từ tháng 11 năm 2026 (MIT)              | GT, công ty bán dịch vụ dịch bằng AI (SDK theo MIT)                 |
| **Bản dịch gần component**                    | ✅ Tệp nội dung cạnh component hoặc văn bản trực tiếp với trình biên dịch               | ❌ Một tệp JSON mỗi locale                      | ⚠️ Bản gốc trong mã, bản dịch trong catalog tập trung               |
| **Tích hợp TypeScript**                       | ✅ Tự sinh kiểu                                                                         | ✅ Hàm thông báo có kiểu                        | ⚠️ Không có khóa để khai báo kiểu (khóa là giá trị băm của bản gốc) |
| **Phát hiện bản dịch thiếu**                  | ✅ Lỗi kiểu, cảnh báo khi build, `npx intlayer test` trong CI                           | ⚠️ Dùng locale mặc định khi thiếu               | ⚠️ Dùng văn bản gốc khi thiếu                                       |
| **Nội dung có định dạng (JSX, Markdown)**     | ✅ Hỗ trợ trực tiếp                                                                     | ⚠️ Chỉ có chuỗi                                 | ✅ JSX trong `<T>`                                                  |
| **Dạng số nhiều**                             | ✅ `plural()`, `enu()`                                                                  | ✅ Các biến thể                                 | ✅ `<Plural>`, `<Branch>`                                           |
| **Định tuyến theo locale**                    | ✅ Tích hợp sẵn, đường dẫn bản địa hóa (Next.js, Vite)                                  | ✅ `urlPatterns` và quy tắc viết lại của router | ✅ Middleware `gt-next`                                             |
| **Chia nội dung theo trang**                  | ✅ Theo từ điển                                                                         | ✅ Theo thông báo (tùy bundler)                 | ❌ Một catalog cho toàn ứng dụng ở mỗi locale                       |
| **Chỉ tải locale hiện tại**                   | ✅ `importMode: "dynamic"` hoặc `"fetch"`                                               | ❌ Mỗi thông báo chứa mọi locale                | ⚠️ Một catalog kèm văn bản tiếng Anh trong mã                       |
| **Xác định locale**                           | ✅ Một lần qua provider                                                                 | ⚠️ Mỗi lần gọi hàm thông báo                    | ✅ Một lần qua provider                                             |
| **Kích thước runtime (gzip)**                 | Khoảng 5 KB                                                                             | 1,8 KB cộng phần runtime sinh vào ứng dụng      | Khoảng 38 KB                                                        |
| **Dịch bằng AI**                              | ✅ Miễn phí với khóa API riêng hoặc mô hình cục bộ (Ollama, LM Studio)                  | ⚠️ Không tích hợp, tài liệu giới thiệu GT       | ⚠️ Dịch vụ trả phí do GT vận hành                                   |
| **Trình biên tập trực quan / CMS**            | ✅ Trình biên tập cục bộ và CMS tùy chọn                                                | ⚠️ Các ứng dụng inlang                          | ✅ Dashboard do GT vận hành                                         |
| **Tiện ích VS Code**                          | ✅ Đi tới định nghĩa, trích xuất, gợi ý ngay trong mã, đổi tên khóa                     | ⚠️ Sherlock (inlang) qua plugin                 | ❌ Chưa tìm thấy                                                    |
| **LSP (Zed, Neovim và trình soạn thảo khác)** | ✅ `@intlayer/lsp`                                                                      | ❌ Không                                        | ❌ Không                                                            |
| **Framework**                                 | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, backend và nhiều nền tảng khác | Mọi framework JS                                | React, Next.js, React Native, TanStack Start, Vue                   |

> Số liệu runtime lấy từ [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md) và [phân tích T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/t3code_i18n_reverse_engineered.md). Xem thêm [tiện ích VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md) và [cấu hình nhà cung cấp AI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [Thư viện i18n cho TanStack Start - Báo cáo Benchmark 2026](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)
- [Chúng tôi đã dịch ngược i18n của T3 Code: Chất lượng không còn là một lời hứa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/t3code_i18n_reverse_engineered.md)
- [Tiện ích mở rộng chính thức cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [Máy chủ LSP Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [Tài liệu Cấu hình Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

## Đối chiếu API

| Paraglide JS                            | Intlayer                                                               |
| --------------------------------------- | ---------------------------------------------------------------------- |
| `project.inlang/settings.json`          | `intlayer.config.ts`                                                   |
| `messages/{locale}.json`                | Văn bản trực tiếp trong component (trình biên dịch) hoặc `.content.ts` |
| `m.hero_title()`                        | `Ship faster` trong JSX hoặc `content.title`                           |
| `m.greeting({ name })`                  | `Hello {name}` trong JSX hoặc `content.greeting({ name })`             |
| `getLocale()` / `setLocale()`           | `useLocale()` từ `react-intlayer`                                      |
| `localizeHref()`                        | `getLocalizedUrl()` từ `intlayer`                                      |
| `paraglideMiddleware` trong `server.ts` | Tích hợp trong plugin Vite `intlayer()`                                |
| `rewrite` của router (`deLocalizeUrl`)  | Đoạn đường dẫn `{-$locale}`                                            |
| `urlPatterns` (đường dẫn bản địa hóa)   | `routing.rewrite` trong `intlayer.config.ts`                           |
| `paraglideVitePlugin`                   | `intlayer()` từ `vite-intlayer`                                        |

## Các bước chuyển đổi

Ví dụ dưới đây dùng TanStack Start với React. Bạn có thể làm tương tự trong Next.js, Svelte, Vue hoặc Astro với gói Intlayer tương ứng.

<Steps>
<Step number={1} title="Cài đặt Intlayer">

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

Lệnh này nhận diện framework, cài đặt `intlayer`, `react-intlayer` và `vite-intlayer`, rồi tạo `intlayer.config.ts`. Khi được hỏi, hãy chọn **Compiler**.

</Step>
<Step number={2} title="Chuyển cấu hình locale và bật trình biên dịch">

Sao chép danh sách locale từ `project.inlang/settings.json`:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // chỉ tải locale hiện tại
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Ghi nội dung trích xuất bên cạnh từng component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="Thay plugin Vite và bỏ middleware Paraglide">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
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

Plugin `intlayer()` đã bao gồm chức năng phát hiện locale và chuyển hướng của `paraglideMiddleware`. Vì vậy, bạn có thể xóa `src/server.ts` (hoặc lời gọi middleware trong tệp này) và khối `rewrite` trong `src/router.tsx`.

</Step>
<Step number={4} title="Di chuyển các route vào {-$locale}">

Paraglide bỏ tiền tố locale bằng cách viết lại đường dẫn ở router. Intlayer dùng một đoạn đường dẫn tùy chọn, nên TanStack Router vẫn nhận biết được locale và các liên kết có kiểu vẫn hoạt động:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Kiểm tra tiền tố và render <IntlayerProvider>
    ├── index.tsx      # / và /fr
    └── about.tsx      # /about và /fr/about
```

[Hướng dẫn TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_tanstack.md) có toàn bộ tệp `route.tsx`, layout gốc, liên kết bản địa hóa và bộ chuyển locale.

- [Dịch trang web Tanstack Start của bạn bằng Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="Đưa chuỗi trở lại component">

Thay mỗi lời gọi `m.key()` bằng văn bản tiếng Anh mà hàm trả về:

```tsx fileName="src/components/Hero.tsx"
// Trước khi chuyển
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// Sau khi chuyển
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

Component không còn import thông báo hoặc tham chiếu đến khóa. Với dự án lớn, bạn có thể đưa yêu cầu sau cho trợ lý lập trình:

```text
Gỡ Paraglide JS khỏi dự án. Với mỗi lời gọi hàm thông báo từ
"paraglide/messages" (m.key() hoặc m.key({ ... })), thay lời gọi bằng
văn bản tiếng Anh tương ứng trong messages/en.json. Viết trực tiếp vào JSX
hoặc dùng chuỗi literal cho thuộc tính. Chuyển {param} thành biểu thức JSX
({param}) hoặc template literal. Xóa các import không còn dùng.
Chưa sửa các tệp messages/*.json.
```

</Step>
<Step number={6} title="Để trình biên dịch trích xuất nội dung">

Chạy máy chủ phát triển hoặc build dự án. Trình biên dịch nhận diện văn bản dành cho người dùng trong component (văn bản JSX, `title`, `placeholder`, `alt`, `aria-label`...), ghi tệp nội dung bên cạnh từng component và thay văn bản bằng lời gọi `useIntlayer()` trong kết quả build. Mã nguồn vẫn giữ nguyên như bạn viết.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

Dùng chú thích `intlayer-ignore-next-line` để bỏ qua các chuỗi như tên thương hiệu hoặc ID. Xem [tài liệu trình biên dịch](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md).

- [Trình Biên Dịch Intlayer: Trích Xuất Nội Dung Tự Động cho i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

</Step>
<Step number={7} title="Khôi phục các bản dịch hiện có">

Các tệp vừa trích xuất chỉ chứa tiếng Anh. Bản dịch tiếng Pháp, Tây Ban Nha... vẫn nằm trong `messages/*.json`. Hãy sao chép chúng trước khi xóa:

```text
Với từng tệp *.content.json do trình biên dịch Intlayer tạo, tìm giá trị
tiếng Anh trong messages/en.json, lấy bản dịch có cùng khóa từ
messages/{locale}.json và thêm vào "translation" cho từng locale.
Chuyển các tham số {param} thành {{param}}.
```

Tiếp theo, kiểm tra bản dịch còn thiếu và dịch phần còn lại bằng khóa API của bạn hoặc mô hình cục bộ:

```bash packageManager="npm"
npx intlayer test   # liệt kê các bản dịch còn thiếu
npx intlayer fill   # dịch phần còn thiếu
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

</Step>
<Step number={8} title="Gỡ Paraglide">

Xóa `project.inlang/`, `messages/`, `src/paraglide/` và dependency `@inlang/paraglide-js`. Mở công cụ phân tích bundle để xác nhận mỗi trang chỉ chứa nội dung của chính nó bằng một ngôn ngữ.

</Step>
</Steps>

## Muốn tự khai báo tệp nội dung?

Trình biên dịch là tùy chọn. Nếu muốn tự viết và quản lý tệp nội dung, hãy khai báo ngay bên cạnh component:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      vi: "Phát hành ứng dụng bằng mọi ngôn ngữ",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        vi: "Chào mừng {{name}} quay trở lại",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

Để trích xuất nội dung từ các component hiện có trong một lượt, chạy `npx intlayer extract`. Xem [So sánh trình biên dịch với i18n khai báo](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md) để chọn cách phù hợp.

- [Lập Luận Ủng Hộ và Phản Đối i18n Dựa trên Trình Biên Dịch](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md)

## Câu hỏi thường gặp

<FAQ>

<Question title="Paraglide JS còn được bảo trì không?">

Có. General Translation cho biết Paraglide vẫn miễn phí theo giấy phép MIT và họ sẽ tiếp tục sửa lỗi, vá lỗ hổng bảo mật. Các tính năng mới tập trung vào CLI dịch thuật, dashboard và dịch vụ suy luận của GT.

</Question>

<Question title="Tôi có thể giữ nguyên các tệp messages/*.json không?">

Một phần. Một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) với `format: "icu"` đọc `messages/{locale}.json` thành dictionary Intlayer, và các thông điệp `{param}` đơn giản hoạt động nguyên trạng. Các biến thể số nhiều của Paraglide có cấu trúc khác và cần được viết lại bằng [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md). Bạn cũng sẽ giữ một dictionary lớn, nên mất khả năng tách theo trang.

- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md)
- [Nội dung số nhiều / Số nhiều trong Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md)

</Question>

<Question title="Các URL bản địa hóa có thay đổi không?">

Không, miễn là bạn giữ cùng chế độ định tuyến. `prefix-no-default` cho ra `/about` và `/fr/about`, giống mẫu mặc định của chiến lược `url` trong Paraglide. Khai báo đường dẫn bản địa hóa như `/fr/a-propos` trong `routing.rewrite`. Xem [Tùy chỉnh quy tắc viết lại URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/custom_url_rewrites.md).

- [Triển khai Viết lại URL Tùy chỉnh](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/custom_url_rewrites.md)

</Question>

<Question title="Tôi có thể chuyển đổi từng trang không?">

Có. Paraglide và Intlayer độc lập khi chạy, nên bạn có thể dùng song song khi chuyển từng component. Gỡ Paraglide sau khi đã xóa import `m.` cuối cùng.

</Question>

</FAQ>

## Đọc thêm

- [Intlayer có nhẹ hơn Paraglide không?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/is_intlayer_lighter_than_paraglide.md)
- [Cách quốc tế hóa ứng dụng TanStack Start của bạn bằng Paraglide JS trong năm 2026](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18n_using_tanstack-start_paraglide.md)
- [Chúng tôi đã dịch ngược i18n của T3 Code: Chất lượng không còn là một lời hứa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/t3code_i18n_reverse_engineered.md)
- [Trình Biên Dịch Intlayer: Trích Xuất Nội Dung Tự Động cho i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)
- [Tối ưu hóa dung lượng Bundle & Hiệu suất i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
