---
createdAt: 2025-04-18
updatedAt: 2026-12-23
priority: 9
title: "Vite + Solid (1 & 2) i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn"
description: "Thiết lập Intlayer trong ứng dụng Vite và Solid: nội dung dịch có tính phản ứng, bộ chuyển ngôn ngữ, route bản địa hóa và từ điển có kiểu."
keywords:
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Vite
  - Solid
  - JavaScript
slugs:
  - doc
  - environment
  - vite-and-solid
applicationTemplate: https://github.com/aymericzip/intlayer-vite-solid-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Dùng content rules thay vì `contentDir` và `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Dùng `localize` cho link và điều hướng đã bản địa hóa"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Thêm tab Solid 2 / Solid 1 vào các ví dụ code"
  - version: 9.8.2
    date: 2026-11-18
    changes: "Bổ sung tài liệu hỗ trợ Solid 1 và Solid 2"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Cập nhật cách sử dụng API useIntlayer của Solid sang truy cập thuộc tính trực tiếp"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Thêm lệnh init"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Dịch trang web Vite và Solid của bạn bằng Intlayer

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="The best i18n solution for Vite and Solid? Discover Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?si=VaKmrYMmXjo3xpk2"/>

  </Tab>

  <Tab label="Mã nguồn" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-vite-solid-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>

<Tab label="Demo" value="demo">

<iframe
  src="https://vite-solid.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer Vite + Solid Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Mục Lục

<TOC/>

## Tại sao Intlayer thay thế các lựa chọn thay thế?

Intlayer khác `@solid-primitives/i18n` và `i18next` ở điểm nào:

<AccordionGroup>
<Accordion header="Độ che phủ toàn diện">

Intlayer được tối ưu hóa để hoạt động hoàn hảo với Solid bằng cách cung cấp **phạm vi nội dung cấp thành phần**, **bản dịch phản ứng** và tất cả các tính năng cần thiết để mở rộng quy mô quốc tế hóa (i18n).

</Accordion>
<Accordion header="Kích thước bundle">

Một trang chỉ tải nội dung mà các component của nó dùng, không tải cả tệp JSON. Nhờ đó kích thước bundle và trang của bạn giảm xuống. Trong [benchmark Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md), `solid-i18next` nặng hơn `solid-intlayer` khoảng 3,5×, còn `@tolgee/web` nặng hơn khoảng 3,0×.

</Accordion>
<Accordion header="Khả năng bảo trì">

Xác định phạm vi nội dung ứng dụng của bạn **tạo điều kiện bảo trì** cho các ứng dụng quy mô lớn. Bạn có thể sao chép hoặc xóa một thư mục tính năng mà không phải lo lắng về việc xem lại toàn bộ cơ sở mã nội dung của mình. Ngoài ra, Intlayer **được nhập đầy đủ** để đảm bảo tính chính xác cho nội dung của bạn.

</Accordion>
<Accordion header="Đại lý AI">

Nội dung cùng định vị **giảm ngữ cảnh cần thiết** của Mô hình ngôn ngữ lớn (LLM). Intlayer cũng đi kèm một bộ công cụ, chẳng hạn như **CLI** để kiểm tra các bản dịch bị thiếu, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)** và **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**, để giúp trải nghiệm của nhà phát triển (DX) trở nên mượt mà hơn nữa đối với các tác nhân AI.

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

## Hướng Dẫn Từng Bước Cài Đặt Intlayer trong Ứng Dụng Vite và Solid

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

Gói cốt lõi cung cấp các công cụ quốc tế hóa cho quản lý cấu hình, dịch thuật, [khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md), biên dịch lại, và [các lệnh CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md).

- **solid-intlayer**  
  Gói tích hợp Intlayer với ứng dụng Solid. Nó cung cấp các context provider và hook cho việc quốc tế hóa trong Solid.

> `solid-intlayer` hỗ trợ cả Solid 1.9 và Solid 2 với cùng một package và cùng một API. Nó phát hiện phiên bản `solid-js` đã cài đặt khi runtime, và plugin Vite của Solid biên dịch các component của nó bằng chính runtime Solid của ứng dụng (thông qua điều kiện export `solid`). Không cần cấu hình gì.

- **vite-intlayer**  
  Bao gồm plugin Vite để tích hợp Intlayer với [trình đóng gói Vite](https://vite.dev/guide/why.html#why-bundle-for-production), cũng như middleware để phát hiện locale ưu tiên của người dùng, quản lý cookie, và xử lý chuyển hướng URL.

</Step>
<Step number={3} title="Cấu hình dự án của bạn">

### Kiến trúc

Trong kiến trúc này, `solid-intlayer` cung cấp `IntlayerProvider` được gắn trong `index.tsx` để bao bọc cây Solid. Các khai báo nội dung nằm trong `src/` cùng với các thành phần.

```bash
.
├── src
│   ├── app.content.tsx
│   ├── App.css
│   ├── App.tsx                       # Main Solid component
│   ├── index.css
│   ├── index.tsx                     # Entry point with IntlayerProvider
│   └── vite-env.d.ts
├── index.html
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Cấu hình

Tạo một file cấu hình để cấu hình các ngôn ngữ cho ứng dụng của bạn:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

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
};

export default config;
```

> Thông qua tệp cấu hình này, bạn có thể thiết lập các URL địa phương hóa, chuyển hướng middleware, tên cookie, vị trí và phần mở rộng của các khai báo nội dung của bạn, tắt các log của Intlayer trên console, và nhiều hơn nữa. Để xem danh sách đầy đủ các tham số có sẵn, hãy tham khảo [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Step>
<Step number={4} title="Tích hợp Intlayer vào cấu hình Vite của bạn">

Thêm plugin intlayer vào cấu hình của bạn.

<Tabs group="solid-version">
<Tab label="Solid 2" value="solid-2">

Solid 2 dùng `@solidjs/vite-plugin` thay cho `vite-plugin-solid`, cùng với runtime `@solidjs/web`:

```bash packageManager="npm"
npm install solid-js @solidjs/web
npm install @solidjs/vite-plugin --save-dev
```

```bash packageManager="pnpm"
pnpm add solid-js @solidjs/web
pnpm add @solidjs/vite-plugin --save-dev
```

```bash packageManager="yarn"
yarn add solid-js @solidjs/web
yarn add @solidjs/vite-plugin --save-dev
```

```bash packageManager="bun"
bun add solid-js @solidjs/web
bun add @solidjs/vite-plugin --dev
```

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [solid(), intlayer()],
});
```

</Tab>
<Tab label="Solid 1" value="solid-1">

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [solid(), intlayer()],
});
```

</Tab>
</Tabs>

> Plugin `intlayer()` của Vite được sử dụng để tích hợp Intlayer với Vite. Nó đảm bảo việc xây dựng các file khai báo nội dung và giám sát chúng trong chế độ phát triển. Nó định nghĩa các biến môi trường Intlayer trong ứng dụng Vite. Ngoài ra, nó còn cung cấp các bí danh để tối ưu hiệu suất.

</Step>
<Step number={5} title="Khai báo Nội dung của Bạn">

Tạo và quản lý các khai báo nội dung để lưu trữ bản dịch:

```tsx fileName="src/app.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { insert, t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    viteLogo: t({
      en: "Vite logo",
      fr: "Logo Vite",
      es: "Logo Vite",
    }),
    solidLogo: t({
      en: "Solid logo",
      fr: "Logo Solid",
      es: "Logo Solid",
    }),
    title: "Vite + Solid",
    count: insert(
      t({
        en: "count is {{count}}",
        fr: "le compte est {{count}}",
        es: "el recuento es {{count}}",
      })
    ),
    edit: t({
      en: "Edit src/App.tsx and save to test HMR",
      fr: "Éditez src/App.tsx et enregistrez pour tester HMR",
      es: "Edita src/App.tsx y guarda para probar HMR",
    }),
    readTheDocs: t({
      en: "Click on the Vite and Solid logos to learn more",
      fr: "Cliquez sur les logos Vite et Solid pour en savoir plus",
      es: "Haga clic en los logotipos de Vite y Solid para obtener más información",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "viteLogo": {
      "$t": {
        "en": "Vite logo",
        "fr": "Logo Vite",
        "es": "Logo Vite"
      }
    },
    "solidLogo": {
      "$t": {
        "en": "Solid logo",
        "fr": "Logo Solid",
        "es": "Logo Solid"
      }
    },
    "title": {
      "$t": {
        "en": "Vite + Solid",
        "fr": "Vite + Solid",
        "es": "Vite + Solid"
      }
    },
    "count": {
      "$insert": {
        "$t": {
          "en": "count is {{count}}",
          "fr": "le compte est {{count}}",
          "es": "el recuento es {{count}}"
        }
      }
    },
    "edit": {
      "$t": {
        "en": "Edit src/App.tsx and save to test HMR",
        "fr": "Éditez src/App.tsx et enregistrez pour tester HMR",
        "es": "Edita src/App.tsx y guarda para probar HMR"
      }
    },
    "readTheDocs": {
      "$t": {
        "en": "Click on the Vite and Solid logos to learn more",
        "fr": "Cliquez sur les logos Vite et Solid pour en savoir plus",
        "es": "Haga clic en los logotipos de Vite y Solid para obtener más información"
      }
    }
  }
}
```

> Khai báo nội dung có thể được định nghĩa ở bất kỳ đâu trong ứng dụng: tất cả file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` của dự án đều được đọc. Để giới hạn nơi tìm kiếm, hãy dùng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).
>
> Để biết thêm chi tiết, hãy tham khảo [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

- [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

</Step>
<Step number={6} title="Sử dụng Intlayer trong Mã của Bạn">

Truy cập các từ điển nội dung của bạn trong toàn bộ ứng dụng:

```tsx {5,9} fileName="src/App.tsx" codeFormat="typescript"
import { createSignal, type Component } from "solid-js";
import solidLogo from "./assets/solid.svg";
import viteLogo from "/vite.svg";
import "./App.css";
import { IntlayerProvider, useIntlayer } from "solid-intlayer";

const AppContent: Component = () => {
  const [count, setCount] = createSignal(0);
  const content = useIntlayer("app");

  return (
    <>
      <div>
        <a href="https://vitejs.dev" target="_blank">
          <img src={viteLogo} class="logo" alt={content.viteLogo.value} />
        </a>
        <a href="https://www.solidjs.com/" target="_blank">
          <img
            src={solidLogo}
            class="logo solid"
            alt={content.solidLogo.value}
          />
        </a>
      </div>
      <h1>{content.title}</h1>
      <div class="card">
        <button onClick={() => setCount((count) => count + 1)}>
          {content.count({ count: count() })}
        </button>
        <p>{content.edit}</p>
      </div>
      <p class="read-the-docs">{content.readTheDocs}</p>
    </>
  );
};

const App: Component = () => (
  <IntlayerProvider>
    <AppContent />
  </IntlayerProvider>
);

export default App;
```

> Trong Solid, `useIntlayer` trả về nội dung phản ứng (ví dụ: `content`). Bạn có thể truy cập các thuộc tính của nó trực tiếp.

> Nếu bạn muốn sử dụng nội dung của mình trong một thuộc tính kiểu `string`, chẳng hạn như `alt`, `title`, `href`, `aria-label`, v.v., bạn có thể sử dụng giá trị của hàm, như:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

</Step>
<Step number={7} title="Thay đổi ngôn ngữ của nội dung" isOptional={true}>

Để thay đổi ngôn ngữ của nội dung, bạn có thể sử dụng hàm `setLocale` được cung cấp bởi hook `useLocale`. Hàm này cho phép bạn đặt locale của ứng dụng và cập nhật nội dung tương ứng.

```tsx fileName="src/components/LocaleSwitcher.tsx" codeFormat="typescript"
import { type Component, For } from "solid-js";
import { Locales } from "intlayer";
import { useLocale } from "solid-intlayer";

const LocaleSwitcher: Component = () => {
  const { locale, setLocale, availableLocales } = useLocale();

  return (
    <select
      value={locale()}
      onChange={(e) => setLocale(e.currentTarget.value as Locales)}
    >
      <For each={availableLocales}>
        {(loc) => (
          <option value={loc} selected={loc === locale()}>
            {loc}
          </option>
        )}
      </For>
    </select>
  );
};
```

</Step>
<Step number={8} title="Thêm định tuyến địa phương hóa vào ứng dụng của bạn" isOptional={true}>

Mục đích của bước này là tạo các tuyến đường duy nhất cho mỗi ngôn ngữ. Điều này hữu ích cho SEO và URL thân thiện với SEO.
Ví dụ:

```plaintext
- https://example.com/about
- https://example.com/es/about
- https://example.com/fr/about
```

Để thêm định tuyến địa phương hóa vào ứng dụng của bạn, bạn có thể sử dụng `@solidjs/router`.

<Tabs group="solid-version">
<Tab label="Solid 2" value="solid-2">

Trước tiên, cài đặt các phụ thuộc cần thiết:

```bash packageManager="npm"
npm install @solidjs/router
```

Sau đó, tạo router bằng `createRouter` và xác định các tuyến đường của bạn bằng `localeMap`:

```tsx fileName="src/index.tsx" codeFormat="typescript"
import { render } from "@solidjs/web";
import { Router } from "./App";

const root = document.getElementById("root");

render(() => <Router>{(props) => props.children}</Router>, root!);
```

```tsx fileName="src/App.tsx" codeFormat="typescript"
import { createRouter, type RouteSectionProps } from "@solidjs/router";
import { localeMap } from "intlayer";
import { IntlayerProvider } from "solid-intlayer";
import Home from "./pages/Home";
import About from "./pages/About";

export const Router = createRouter({
  routes: localeMap(({ locale, urlPrefix }) => ({
    path: urlPrefix || "/",
    component: (props: RouteSectionProps) => (
      <IntlayerProvider locale={locale}>{props.children}</IntlayerProvider>
    ),
    children: [
      { path: "/", component: Home },
      { path: "/about", component: About },
    ],
  })),
});
```

</Tab>
<Tab label="Solid 1" value="solid-1">

Trước tiên, cài đặt các phụ thuộc cần thiết:

```bash packageManager="npm"
npm install @solidjs/router@1
```

Sau đó, bọc ứng dụng của bạn bằng `Router` và xác định các tuyến đường của bạn bằng `localeMap`:

```tsx fileName="src/index.tsx"  codeFormat="typescript"
import { render } from "solid-js/web";
import { Router } from "@solidjs/router";
import App from "./App";

const root = document.getElementById("root");

render(
  () => (
    <Router>
      <App />
    </Router>
  ),
  root!
);
```

```tsx fileName="src/App.tsx" codeFormat="typescript"
import { type Component } from "solid-js";
import { Route } from "@solidjs/router";
import { localeMap } from "intlayer";
import { IntlayerProvider } from "solid-intlayer";
import Home from "./pages/Home";
import About from "./pages/About";

const App: Component = () => (
  <IntlayerProvider>
    {localeMap(({ locale, urlPrefix }) => (
      <Route
        path={urlPrefix || "/"}
        component={(props: any) => (
          <IntlayerProvider locale={locale}>{props.children}</IntlayerProvider>
        )}
      >
        <Route path="/" component={Home} />
        <Route path="/about" component={About} />
      </Route>
    ))}
  </IntlayerProvider>
);

export default App;
```

</Tab>
</Tabs>

</Step>
<Step number={9} title="Thay đổi URL khi ngôn ngữ thay đổi" isOptional={true}>

Để thay đổi URL khi locale thay đổi, bạn có thể sử dụng prop `onLocaleChange` được cung cấp bởi hook `useLocale`. Bạn có thể sử dụng các hook `useNavigate` và `useLocation` từ `@solidjs/router` để cập nhật đường dẫn URL.

```tsx fileName="src/components/LocaleSwitcher.tsx" codeFormat="typescript"
import { type Component, For } from "solid-js";
import { useLocation, useNavigate } from "@solidjs/router";
import { getLocalizedUrl } from "intlayer";
import { useLocale } from "solid-intlayer";

const LocaleSwitcher: Component = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { locale, setLocale, availableLocales } = useLocale({
    onLocaleChange: (loc) => {
      const pathWithLocale = getLocalizedUrl(location.pathname, loc);
      navigate(pathWithLocale);
    },
  });

  return (
    <select
      value={locale()}
      onChange={(e) => setLocale(e.currentTarget.value as any)}
    >
      <For each={availableLocales}>
        {(loc) => (
          <option value={loc} selected={loc === locale()}>
            {loc}
          </option>
        )}
      </For>
    </select>
  );
};
```

</Step>
<Step number={10} title="Chuyển đổi thuộc tính Ngôn ngữ và Hướng của HTML" isOptional={true}>

Cập nhật các thuộc tính `lang` và `dir` của thẻ `<html>` để khớp với locale hiện tại để hỗ trợ khả năng truy cập và SEO.

<Tabs group="solid-version">
<Tab label="Solid 2" value="solid-2">

```tsx fileName="src/App.tsx" codeFormat="typescript"
import { createEffect, type Component } from "solid-js";
import { useLocale } from "solid-intlayer";
import { getHTMLTextDir } from "intlayer";

const AppContent: Component = () => {
  const { locale } = useLocale();

  createEffect(
    () => locale(),
    (currentLocale) => {
      document.documentElement.lang = currentLocale;
      document.documentElement.dir = getHTMLTextDir(currentLocale);
    }
  );

  return <>{/* ... Nội dung ứng dụng của bạn */}</>;
};
```

</Tab>
<Tab label="Solid 1" value="solid-1">

```tsx fileName="src/App.tsx" codeFormat="typescript"
import { createEffect, type Component } from "solid-js";
import { useLocale } from "solid-intlayer";
import { getHTMLTextDir } from "intlayer";

const AppContent: Component = () => {
  const { locale } = useLocale();

  createEffect(() => {
    document.documentElement.lang = locale();
    document.documentElement.dir = getHTMLTextDir(locale());
  });

  return <>{/* ... Nội dung ứng dụng của bạn */}</>;
};
```

</Tab>
</Tabs>

</Step>
<Step number={11} title="Tạo thành phần Liên kết Địa phương hóa" isOptional={true}>

Chọn một trong ba cách: một component nhỏ (nhẹ nhất), `localize()` (giữ nguyên kiểu của router) hoặc tùy chọn `navigation` của plugin (không cần đổi import, phù hợp với ứng dụng có sẵn).

<Tabs group="localized-link">
  <Tab label="Component" value="component">

Một component bản địa hóa đích đến bằng `localizeHref`:

```tsx fileName="src/components/Link.tsx" codeFormat="typescript"
import { localizeHref } from "intlayer";
import type { JSX } from "@solidjs/web"; // Solid 1: solid-js
import { useLocale } from "solid-intlayer";

export const Link = (props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) => {
  const { locale } = useLocale();

  return <a {...props} href={localizeHref(props.href, locale())} />;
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

Bọc `A` (Solid 1) / `<a>` (Solid 2) bằng `localize`: props và kiểu dữ liệu được giữ nguyên, còn các URL nội bộ được bản địa hóa theo locale hiện tại. Người dùng nói tiếng Pháp nhấp vào `/about` sẽ đến `/fr/about`.

<Tabs group="solid-version">
<Tab label="Solid 2" value="solid-2">

```tsx fileName="src/components/Link.tsx" codeFormat="typescript"
import type { JSX } from "@solidjs/web";
import { localize } from "solid-intlayer/navigation";

const Anchor = (props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a {...props} />
);

export const Link = localize(Anchor);
```

> Solid Router 2 không có component `<A>`: router bắt các lượt click trên thẻ `<a>` thông thường và đặt `aria-current` cho link của trang hiện tại.

</Tab>
<Tab label="Solid 1" value="solid-1">

```tsx fileName="src/components/Link.tsx" codeFormat="typescript"
import { A } from "@solidjs/router";
import { localize } from "solid-intlayer/navigation";

export const Link = localize(A);
```

</Tab>
</Tabs>

- Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.
- Truyền `locale` để liên kết tới locale khác: `<Link href="/about" locale="es">` trỏ tới `/es/about`.

`localize` cũng bọc các hook điều hướng. Với hook bên dưới, `navigate("/about")` sẽ đi tới `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts" codeFormat="typescript"
import { useNavigate } from "@solidjs/router";
import { localize } from "solid-intlayer/navigation";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

Tùy chọn `navigation` bản địa hóa `A`, `Navigate` (Solid 1), `useNavigate` (`@solidjs/router`) lúc build, chỉ trong code của bạn: import giữ nguyên và `navigate("/about")` sẽ đi tới `/fr/about`.

```ts fileName="vite.config.ts"
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { solidRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    solid(),
    // Solid 1: solidRouterNavigation()
    intlayer({ navigation: solidRouterNavigation({ version: 2 }) }),
  ],
});
```

Với plugin, `useNavigate` đi theo locale hiện tại, `A` và `Navigate` trên Solid 1 cũng vậy. Các phần tử `<a>` thuần, tức link của Solid 2, không được viết lại: hãy bọc chúng bằng `localize()` (tab trước). Prop `locale` của nó cũng cho phép liên kết sang locale khác, như trong bộ chuyển ngôn ngữ.

  </Tab>
</Tabs>

`intlayerProxy` thêm định tuyến phía máy chủ: nó phát hiện locale từ URL và đặt cookie locale. Nếu URL không có locale, nó chọn theo tùy chọn ngôn ngữ của trình duyệt, nếu không thì chuyển hướng về locale mặc định.

> Lưu ý rằng để sử dụng `intlayerProxy` trong môi trường production, bạn cần chuyển package `vite-intlayer` từ `devDependencies` sang `dependencies`.

> Từ Intlayer v9, `intlayer()` đã bao gồm `intlayerProxy()`, được điều khiển bởi `routing.enableProxy`. Khi không đặt (mặc định), nó chạy ở chế độ auto: trên máy chủ dev và preview, định tuyến theo URL, còn ở production hoạt động như `true`. Đặt `false` để tắt. Việc đăng ký proxy riêng là tùy chọn, dành cho tương thích ngược và thứ tự plugin. Ví dụ dưới đây chỉ truyền tùy chọn cho nó, để bỏ qua các route `/api`. Xem [ghi chú phát hành v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/releases/v9.md).

- [ghi chú phát hành v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/releases/v9.md)

```typescript {3,9} fileName="vite.config.ts"
import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin"; // Solid 1: vite-plugin-solid
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    solid(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={12} title="Trích xuất nội dung các thành phần của bạn" isOptional={true}>

Nếu bạn có một cơ sở mã hiện có, việc chuyển đổi hàng nghìn tệp có thể tốn nhiều thời gian.

Để đơn giản hóa quy trình này, Intlayer đề xuất một [trình biên dịch](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) / [trình trích xuất](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md) để chuyển đổi các thành phần của bạn và trích xuất nội dung.

- [trình biên dịch](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)
- [trình trích xuất](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Để thiết lập, bạn có thể thêm phần `compiler` vào tệp `intlayer.config.ts` của mình:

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

> Kể từ v9, `intlayerCompiler` được bao gồm trong plugin `intlayer`. Vì vậy bạn không cần thêm nó thủ công.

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

### (Tuỳ chọn) Sitemap và robots.txt (sinh lúc build)

Intlayer cung cấp `generateSitemap` và `getMultilingualUrls` để định dạng `sitemap.xml` đa ngôn ngữ và `robots.txt` cho crawler rồi tự ghi vào `public/`. Thường chạy một script Node nhỏ **trước** Vite (ví dụ hook npm `predev` / `prebuild`).

#### Sitemap

Trình tạo sitemap của Intlayer tôn trọng cấu hình locale và thêm metadata cho crawler.

> Sitemap hỗ trợ không gian tên `xhtml:link` (hreflang). Thay vì chỉ liệt kê URL phẳng, Intlayer nối hai chiều mọi bản địa phương của từng trang (ví dụ `/about`, `/fr/about` hoặc `/about?locale=fr` tùy chế độ routing). Điều này giúp công cụ tìm kiếm liên kết các URL đã bản địa hóa với nhau.

#### Robots.txt

Dùng `getMultilingualUrls` để quy tắc `Disallow` áp dụng cho mọi biến thể URL của đường dẫn nhạy cảm.

#### 1. Thêm `generate-seo.mjs` ở thư mục gốc dự án

```javascript fileName="generate-seo.mjs"
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { generateSitemap, getMultilingualUrls } from "intlayer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SITE_URL = (process.env.SITE_URL || "http://localhost:5173").replace(
  /\/$/,
  ""
);

const pathList = [
  { path: "/", changefreq: "daily", priority: 1.0 },
  { path: "/about", changefreq: "monthly", priority: 0.7 },
];

const sitemapXml = generateSitemap(pathList, {
  siteUrl: SITE_URL,
});
fs.writeFileSync(path.join(__dirname, "public", "sitemap.xml"), sitemapXml);

const getAllMultilingualUrls = (urls) =>
  urls.flatMap((url) => Object.values(getMultilingualUrls(url)));

const disallowedPaths = getAllMultilingualUrls(["/admin", "/private"]);

const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  ...disallowedPaths.map((path) => `Disallow: ${path}`),
  "",
  `Sitemap: ${SITE_URL}/sitemap.xml`,
].join("\n");

fs.writeFileSync(path.join(__dirname, "public", "robots.txt"), robotsTxt);

console.log("SEO files generated successfully.");
```

Cần cài `intlayer` để script import. Môi trường production đặt `SITE_URL` (ví dụ trong CI).

> Nên dùng `generate-seo.mjs` cho ESM của Node. Nếu dùng `generate-seo.js`, đặt `"type": "module"` trong `package.json` hoặc bật ESM tương đương.

#### 2. Chạy script trước Vite

```json fileName="package.json"
{
  "scripts": {
    "dev": "vite",
    "prebuild": "node generate-seo.mjs",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

Chỉnh lệnh nếu dùng pnpm hoặc yarn. Có thể gọi từ CI hoặc bước pipeline khác.

### Cấu hình TypeScript

Đảm bảo cấu hình TypeScript của bạn bao gồm các kiểu được tự động tạo.

<Columns>
  <Column>

![Autocompletion](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![Translation error](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

```json5 fileName="tsconfig.json"
{
  "compilerOptions": {
    // ...
    "jsx": "preserve",
    "jsxImportSource": "@solidjs/web", // Solid 1: solid-js
  },
  "include": ["src", ".intlayer/**/*.ts"],
}
```

### Cấu hình Git

Nên bỏ qua các tệp được tạo bởi Intlayer. Điều này cho phép bạn tránh commit chúng vào kho Git của mình.

Để thực hiện điều này, bạn có thể thêm các hướng dẫn sau vào tệp `.gitignore` của mình:

```bash
# Bỏ qua các tệp được tạo bởi Intlayer
.intlayer
```

### VS Code Extension

Để cải thiện trải nghiệm phát triển của bạn với Intlayer, bạn có thể cài đặt **Intlayer VS Code Extension** chính thức.

- [Cài đặt từ VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Tiện ích mở rộng này cung cấp:

- **Autocompletion** cho các khóa dịch.
- **Phát hiện lỗi thời gian thực** cho các bản dịch còn thiếu.
- **Inline previews** cho nội dung đã dịch.
- **Quick actions** để dễ dàng tạo và cập nhật các bản dịch.

Để biết thêm chi tiết về cách sử dụng tiện ích mở rộng, hãy tham khảo [tài liệu Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md).

- [tài liệu Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

![Nhấn F12 trên useIntlayer trong Home.tsx để mở tệp nội dung home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

### Tiến xa hơn

Để tiến xa hơn, bạn có thể triển khai [trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) hoặc tách nội dung của bạn ra bên ngoài bằng cách sử dụng [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md).

- [trình soạn thảo trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

![Trình soạn thảo trực quan: một văn bản được chọn trong ứng dụng, với giá trị tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha ở bảng bên cạnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Intlayer có hỗ trợ Solid 2 không?">

Có. `solid-intlayer` hoạt động với Solid 1.9 và Solid 2 từ cùng một package, với cùng một API (`IntlayerProvider`, `useIntlayer`, `useLocale`, v.v.). Nó phát hiện phiên bản `solid-js` đã cài đặt khi runtime và dùng các primitive tương ứng, ví dụ `<Suspense>` trên Solid 1 và `<Loading>` trên Solid 2 cho dictionary động. Framework của bạn quyết định phiên bản Solid bạn dùng, và Intlayer làm theo. Một thiết lập Solid 2 đầy đủ có trong [ví dụ Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app).

- [ví dụ Vite + Solid](https://github.com/aymericzip/intlayer/tree/main/examples/vite-solid-app)

</Question>
<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng Vite và Solid?">

Vite không có định kiến nào về i18n, vì vậy các tùy chọn thuộc hệ sinh thái Solid:

- **`@solid-primitives/i18n`**: primitive của cộng đồng, một từ điển phẳng mà bạn tự ghép và tự tải.
- **`i18next`** với wrapper cho Solid: catalog trưởng thành, nhưng không có cơ chế reactivity riêng.
- **`Intlayer`**: giải pháp tiên tiến nhất. Nội dung được khai báo ở bất cứ đâu trong codebase ([cạnh từng component hoặc tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md)) và được plugin Vite biên dịch lúc build, có kiểu đầy đủ, kèm dịch bằng AI, visual editor và Intlayer Studio.

Lợi ích riêng với Vite là bản dịch được phân giải và tree shake lúc biên dịch thay vì được tải dưới dạng JSON lúc runtime, nên mỗi trang chỉ gửi những mục nó render. Xem [vì sao chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md).

- [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md)
- [Benchmark thư viện i18n: bundle và hiệu năng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)

</Question>
<Question title="i18n làm tăng kích thước bundle Solid của tôi bao nhiêu?">

Ít hơn đáng kể so với các giải pháp dựa trên namespace, vì trang không bao giờ tải catalog mà nó không hiển thị. Trong các cấu hình tĩnh của [benchmark Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md), bundle của một trang trung bình ~35,4 KB với Intlayer, so với ~91,8 KB với Tolgee. Xem [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md).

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

Không. Chạy `npx intlayer extract` và Intlayer sẽ đọc các tệp nguồn của bạn, trích xuất các chuỗi dành cho người dùng và tạo tệp `.content` bên cạnh mỗi tệp, nhờ đó bạn xem lại diff thay vì sao chép chuỗi vào catalog thủ công. Bước 12 của hướng dẫn này trình bày cách làm.

Để tự động hóa hoàn toàn, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) thực hiện việc tương tự trong quá trình build: quét mã nguồn trên mỗi thay đổi, tạo từ điển và đồng bộ hóa với HMR.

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
<Question title="Làm cách nào để sử dụng nội dung dịch bên trong component Solid?">

Gọi `useIntlayer` trong component và truy cập trực tiếp các giá trị. Nội dung được hỗ trợ bởi một signal của Solid, nên khi đổi locale chỉ những phần DOM đọc nội dung mới được cập nhật, component không re-render. Bước 6 minh họa cách dùng.

</Question>
<Question title="Intlayer có hoạt động với dev server Vite và HMR không?">

Có. Plugin Vite theo dõi các tệp `.content.ts` của bạn và biên dịch lại từ điển ngay khi bạn lưu tệp, nhờ đó các thay đổi xuất hiện tức thì mà không cần khởi động lại dev server.

</Question>
<Question title="Làm cách nào để thiết lập định tuyến được bản địa hóa?">

Bước 8 và 9 trình bày các route được bản địa hóa và việc viết lại URL khi locale thay đổi, bước 11 thêm một component link bản địa hóa. `routing.mode` quyết định cấu trúc URL: `"prefix-no-default"` (mặc định, `/about` và `/fr/about`), `"prefix-all"`, `"no-prefix"` (xác định từ cookie, header hoặc domain) hoặc `"search-params"` (`/about?locale=fr`). Xem [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Question>
<Question title="Làm cách nào để hỗ trợ các ngôn ngữ viết từ phải sang trái như tiếng Ả Rập hoặc tiếng Do Thái?">

`getHTMLTextDir` trả về `ltr`, `rtl`, hoặc `auto` cho một locale nhất định, nhờ đó bạn có thể gắn `lang` và `dir` trên phần tử gốc từ locale đang hoạt động và để các thuộc tính logic CSS xử lý phần còn lại.

</Question>
<Question title="Làm cách nào để quản lý metadata SEO trong ứng dụng Vite render phía client?">

Đặt `lang` và `dir` trên phần tử `html` theo locale đang dùng, và phát các liên kết `hreflang` cho mọi locale đã khai báo bằng `getMultilingualUrls`, gồm cả `x-default`. Với những trang cần được crawl đáng tin cậy, nên chọn thiết lập pre-render hoặc render phía server.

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
