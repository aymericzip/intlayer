---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Di chuyển từ react-intl (FormatJS) sang Intlayer"
description: "Di chuyển ứng dụng React từ react-intl sang Intlayer từng bước. Giữ cho useIntl, FormattedMessage và mọi component Formatted* tiếp tục hoạt động với compat adapter @intlayer/react-intl."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Đọc file thông điệp bằng content rule thay vì plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Di chuyển từ react-intl (FormatJS) sang Intlayer

## Tại sao nên chuyển từ react-intl sang Intlayer?

<AccordionGroup>
<Accordion header="Kích thước bundle">

Với react-intl, mọi thông điệp của locale được truyền vào `IntlProvider`, nên mỗi trang mang theo toàn bộ catalog. Intlayer chỉ tải nội dung mà mỗi trang cần. Trên ứng dụng TanStack Start (React) gồm 10 trang và 10 ngôn ngữ, ở chế độ static, một trang tải **135,0 KB** JavaScript (gzip) với `react-intlayer`, so với 196,7 KB với `react-intl` và 117,3 KB khi không có thư viện i18n. Khi nội dung được chia theo trang và ngôn ngữ, khoảng cách thu hẹp còn 127,8 so với 132,9 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)). Các con số này là của API gốc `react-intlayer` (Bước 7). Adapter `@intlayer/react-intl` chưa được đo, và các adapter đã đo cho thư viện khác (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) không đạt được mức này.

![JavaScript tải xuống mỗi trang với 13 cấu hình i18n cho TanStack Start, static và scoped dynamic: từ 120.8 KB với lingo.dev đến 199.3 KB với @intlayer/use-intl, so với 117.3 KB khi không có i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="Khả năng bảo trì">

Id thông điệp được **định kiểu** theo từ điển của bạn khi bạn import từ `@intlayer/react-intl` (Bước 6): id không hợp lệ sẽ không qua được kiểm tra kiểu. Nội dung có thể đặt cạnh các component sử dụng nó.

</Accordion>
<Accordion header="AI Agent">

Nội dung đặt cạnh component **giảm ngữ cảnh cần thiết** cho LLM. Intlayer cung cấp **CLI** để kiểm tra bản dịch còn thiếu, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**, **[máy chủ MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)** và **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**.

</Accordion>
<Accordion header="Tự động hóa">

Dịch các thông điệp còn thiếu trong pipeline CI/CD bằng LLM bạn chọn, hoặc chạy nền với [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md).

</Accordion>
<Accordion header="Mở rộng cùng người không phải lập trình viên">

Intlayer cung cấp **[trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)** tự host và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** để người dịch và copywriter chỉnh sửa nội dung theo thời gian thực.

</Accordion>
</AccordionGroup>

> Để hiểu các thư viện này đến từ đâu, hãy đọc [lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md).

## Chiến lược di chuyển

1. **Compat adapter (khuyến nghị cho ứng dụng hiện có)**: cài `@intlayer/react-intl`. Package này cung cấp cùng API với `react-intl` (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…) và phục vụ thông điệp từ các từ điển Intlayer. ICU MessageFormat, số nhiều, select và thẻ rich text hoạt động như trước.
2. **Di chuyển hoàn toàn**: thay dần các lời gọi react-intl bằng `useIntlayer` và các file `.content.ts` đặt cạnh component.

## Mục lục

<TOC/>

## Di chuyển nhanh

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

Lệnh này phát hiện `react-intl` và kết nối Intlayer phía sau nó, không thay đổi các component của bạn:

- cài Intlayer và adapter `@intlayer/react-intl`
- chuyển `react-intl` vào `devDependencies`, vì adapter sẽ thay thế nó trong bundle
- tạo `intlayer.config.ts` với một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) trỏ đến các file thông điệp hiện có của bạn
- thêm `reactIntl()` vào `vite.config.ts`
- giữ nguyên các route, provider và layout của bạn

Với `--interactive`, bạn cũng có thể thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo, sau đó tiếp tục với bước 5.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói Intlayer và adapter tương thích:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> Giữ `react-intl` được cài đặt: adapter khai báo nó là peer dependency và dùng kiểu của nó (`devDependencies` là đủ).

</Step>
<Step number={3} title="Cấu hình Intlayer">

Trỏ một content rule đến các file thông điệp hiện có. Catalog react-intl là các map phẳng với id có dấu chấm:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → dictionary `home`, key `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> Phân đoạn đầu tiên của mỗi id (`home`) trở thành một từ điển Intlayer, nên mỗi trang chỉ tải các từ điển nó dùng. Khi Intlayer ghi ngược bản dịch, file vẫn giữ cấu trúc phẳng.

</Step>
<Step number={4} title="Thêm plugin Vite">

`reactIntl()` chạy build Intlayer và tạo alias `react-intl` sang `@intlayer/react-intl`, không cần thay đổi file nguồn.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> Dùng bundler khác? Đổi tên import thành `@intlayer/react-intl` (xem bước 6) và dùng plugin Intlayer cho bundler của bạn, ví dụ `withIntlayer` từ `next-intlayer/server` cho Next.js.

</Step>
<Step number={5} title="Ngừng truyền thông điệp vào IntlProvider">

`IntlProvider` vẫn hoạt động, nhưng thông điệp giờ được Intlayer tải. Hãy xóa prop `messages` và import catalog:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> Nếu `messages` vẫn được truyền vào, nó sẽ bị bỏ qua và một cảnh báo hiển thị khi phát triển.

</Step>
</Steps>

Các component của bạn tiếp tục hoạt động mà không cần thay đổi (về id được định kiểu, xem Bước 6):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## Di chuyển hoàn toàn

<Steps>
<Step number={6} title="Đổi tên import tường minh (tùy chọn)" isOptional={true}>

Plugin Vite đã xử lý alias. Đổi tên các import để phụ thuộc trở nên tường minh và id thông điệp được định kiểu theo từ điển của bạn:

| Trước                                           | Sau                                                       |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="Chuyển nội dung sang file .content.ts" isOptional={true}>

Các component mới có thể dùng nội dung Intlayer gốc, song song với các lời gọi react-intl hiện có:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

</Step>
<Step number={8} title="Bật dịch bằng AI" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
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

Các bản dịch được điền sẽ ghi ngược lại vào các file JSON của bạn. Xem [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) để cấu hình AI.

</Step>
</Steps>

## Những gì có thể xóa sau khi di chuyển

| File / mẫu                           | Lý do không còn cần                                              |
| ------------------------------------ | ---------------------------------------------------------------- |
| Prop `messages` và việc tải catalog  | Từ điển được Intlayer biên dịch và tải.                          |
| Bước `formatjs compile`              | Intlayer phân tích thông điệp ICU trực tiếp từ file JSON.        |
| Sinh id bằng `babel-plugin-formatjs` | Dùng id tường minh có dấu chấm để mỗi id ánh xạ tới một từ điển. |

## Cấu hình TypeScript

Thêm các kiểu được sinh ra vào `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Cấu hình Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tại sao message react-intl bị thiếu sau khi migrate sang Intlayer?">

Kiểm tra id message. Đoạn đầu tiên trước dấu chấm của id là tên từ điển, nên `home.title` đọc `title` trong `home`. Id do `babel-plugin-formatjs` sinh ra là các hash không khớp mục nào trong catalog. Hãy đặt cho mỗi message một id tường minh có dấu chấm. Message thiếu sẽ dùng `defaultMessage`, rồi đến id.

</Question>

<Question title="Tôi có thể migrate từ react-intl trong dự án Next.js hoặc Webpack không?">

Có, với một bước thêm. `reactIntl()` chỉ dành cho Vite, nên ở nơi khác hãy đổi import từ `react-intl` sang `@intlayer/react-intl` và thêm plugin Intlayer của bundler để build từ điển, như `withIntlayer` từ `next-intlayer/server` cho Next.js.

</Question>

<Question title="Có nên giữ IntlProvider sau khi migrate từ react-intl không?">

Có. `IntlProvider` vẫn cung cấp locale và thiết lập định dạng cho component, nên cứ truyền `locale` và `defaultLocale`. Chỉ prop `messages` là bỏ đi: Intlayer tải message từ từ điển của nó, bỏ qua prop này và cảnh báo khi phát triển. Sau đó bạn có thể xóa đoạn code import mỗi locale một catalog.

</Question>

</FAQ>

## Go Further

- [Compat adapter react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/react-intl.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md)
- [Intlayer với Vite và React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md)
- [Di chuyển từ react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_react-i18next_to_intlayer.md)
- [Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
