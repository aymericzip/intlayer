---
createdAt: 2025-03-09
updatedAt: 2026-12-26
priority: 3
title: "Lynx + React i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn"
description: "Thiết lập Intlayer trong ứng dụng di động Lynx và React: nội dung có kiểu theo component, nhận diện ngôn ngữ thiết bị và bộ chuyển ngôn ngữ."
keywords:
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Vite
  - React
  - Lynx
  - JavaScript
slugs:
  - doc
  - environment
  - lynx-and-react
applicationTemplate: https://github.com/aymericzip/intlayer-lynx-template
history:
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

# Dịch trang web ứng dụng di động Lynx và React của bạn bằng Intlayer

Xem [Application Template](https://github.com/aymericzip/intlayer-lynx-template) trên GitHub.

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-lynx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cách quốc tế hóa ứng dụng của bạn bằng Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

## Tại sao Intlayer thay thế các lựa chọn thay thế?

Intlayer khác `react-native-localize` và `i18next` ở điểm nào:

<AccordionGroup>
<Accordion header="Bảo hiểm Lynx đầy đủ">

**Nội dung khai báo theo từng component**, **hỗ trợ TypeScript** và mọi thứ cần thiết để mở rộng quốc tế hóa (i18n) trong ứng dụng Lynx và React.

</Accordion>
<Accordion header="Kích thước bundle">

Khi build, plugin Lynx loại khỏi bundle của bạn phần mã Intlayer mà nội dung và cấu hình của bạn không dùng đến.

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

`intlayer fill` dịch nội dung còn thiếu, kể cả trong CI/CD, bằng LLM bạn chọn: bạn chỉ trả tiền cho nhà cung cấp AI của mình. Intlayer còn cung cấp **trình biên dịch** để tự động trích xuất nội dung, và Intlayer Studio dịch ở chế độ nền:

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Các tệp JSON lớn gắn với component có thể làm chậm việc tải và re-render. Intlayer chuẩn bị nội dung lúc build.

</Accordion>
<Accordion header="Mở rộng quy mô không có nhà phát triển">

Người dịch và người viết nội dung sửa văn bản trong trình soạn thảo trực quan mà bạn có thể tự lưu trữ, hoặc trong Intlayer Studio. Nội dung có thể nằm trong repository, ở xa, hoặc cả hai. Họ có thể cộng tác theo thời gian thực với các thành viên khác trong nhóm.

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

![Trình soạn thảo trực quan: một văn bản được chọn trong ứng dụng, với giá trị tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha ở bảng bên cạnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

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

- cài đặt gói lõi `intlayer`
- tạo tệp cấu hình `intlayer.config.ts`
- thêm các kiểu của Intlayer vào `tsconfig.json` và `.intlayer` vào `.gitignore`
- đăng ký các plugin lint và Prettier của Intlayer nếu dự án của bạn dùng ESLint, oxlint hoặc Prettier

Với `--interactive`, lệnh còn hỏi locale xuất hiện thế nào trong URL và bạn khai báo nội dung ra sao, sau đó cho phép bạn thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, bước 3 đã hoàn tất: hãy kiểm tra các tệp được tạo và thêm các locale của bạn vào `intlayer.config.ts`. `init` không cài đặt `react-intlayer` hay `lynx-intlayer`, vì vậy hãy tiếp tục với bước 2.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói bằng trình quản lý gói của bạn:

```bash packageManager="npm"
npm install intlayer react-intlayer lynx-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="bun"
bun add intlayer react-intlayer lynx-intlayer
```

### Các gói

- **intlayer**  
  Bộ công cụ i18n cốt lõi cho cấu hình, nội dung từ điển, tạo kiểu và các lệnh CLI.

- **react-intlayer**  
  Tích hợp React cung cấp các context providers và React hooks mà bạn sẽ sử dụng trong Lynx để lấy và chuyển đổi ngôn ngữ.

- **lynx-intlayer**  
  Tích hợp Lynx cung cấp plugin để tích hợp Intlayer với trình đóng gói Lynx.

</Step>
<Step number={3} title="Tạo cấu hình Intlayer">

Tạo file **cấu hình Intlayer** ở thư mục gốc của dự án (hoặc nơi nào thuận tiện):

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... Thêm bất kỳ ngôn ngữ nào khác bạn cần
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

Trong cấu hình này, bạn có thể:

- Cấu hình **danh sách các ngôn ngữ được hỗ trợ**.
- Đặt một ngôn ngữ **mặc định**.
- Sau này, bạn có thể thêm các tùy chọn nâng cao hơn (ví dụ: ghi log, thư mục nội dung tùy chỉnh, v.v.).
- Xem thêm tại [tài liệu cấu hình Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

</Step>
<Step number={4} title="Thêm plugin Intlayer vào trình đóng gói Lynx">

Để sử dụng Intlayer với Lynx, bạn cần thêm plugin vào file `lynx.config.ts` của bạn:

```ts fileName="lynx.config.ts"
import { defineConfig } from "@lynx-js/rspeedy";
import { pluginIntlayerLynx } from "lynx-intlayer/plugin";

export default defineConfig({
  plugins: [
    // ... các plugin khác
    pluginIntlayerLynx(),
  ],
});
```

</Step>
<Step number={5} title="Thêm provider Intlayer">

Bọc component gốc bằng `IntlayerProvider` từ `react-intlayer` để đồng bộ locale trong toàn bộ ứng dụng, và gọi `intlayerPolyfill()` để Intlayer hoạt động trong Lynx:

```tsx fileName="src/index.tsx"
import { root } from "@lynx-js/react";

import { App } from "./App.js";
import { IntlayerProvider } from "react-intlayer";
import { intlayerPolyfill } from "lynx-intlayer";

intlayerPolyfill();

root.render(
  <IntlayerProvider>
    <App />
  </IntlayerProvider>
);

if (import.meta.webpackHot) {
  import.meta.webpackHot.accept();
}
```

</Step>
<Step number={6} title="Khai báo Nội dung của bạn">

Tạo các file **khai báo nội dung** ở bất kỳ đâu trong dự án của bạn (thường là trong `src/`), sử dụng bất kỳ định dạng phần mở rộng nào mà Intlayer hỗ trợ:

- `.content.json`
- `.content.jsonc`
- `.content.json5`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`
- v.v.

Ví dụ:

```tsx fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "React",
    subtitle: t({
      en: "on Lynx",
      fr: "sur Lynx",
      es: "en Lynx",
    }),
    description: t({
      en: "Tap the logo and have fun!",
      fr: "Appuyez sur le logo et amusez-vous!",
      es: "¡Toca el logo y diviértete!",
    }),
    hint: [
      t({
        en: "Edit",
        fr: "Modifier",
        es: "Editar",
      }),
      " src/App.tsx ",
      t({
        en: "to see updates!",
        fr: "pour voir les mises à jour!",
        es: "para ver actualizaciones!",
      }),
    ],
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": "React",
    "subtitle": {
      "$t": {
        "en": "on Lynx",
        "fr": "sur Lynx",
        "es": "en Lynx"
      }
    },
    "description": {
      "$t": {
        "en": "Tap the logo and have fun!",
        "fr": "Appuyez sur le logo et amusez-vous!",
        "es": "¡Toca el logo y diviértete!"
      }
    },
    "hint": [
      {
        "$t": {
          "en": "Edit",
          "fr": "Modifier",
          "es": "Editar"
        }
      },
      " src/App.tsx ",
      {
        "$t": {
          "en": "to see updates!",
          "fr": "pour voir les mises à jour!",
          "es": "para ver actualizaciones!"
        }
      }
    ]
  }
}
```

> Để biết chi tiết về khai báo nội dung, xem [tài liệu nội dung của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

- [tài liệu nội dung của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

</Step>
<Step number={7} title="Sử dụng Intlayer trong các Component của bạn">

Sử dụng hook `useIntlayer` trong các component con để lấy nội dung đã được địa phương hóa.

```tsx fileName="src/App.tsx"
import { useCallback, useState } from "@lynx-js/react";
import { useIntlayer } from "react-intlayer";

import "./App.css";
import arrow from "./assets/arrow.png";
import lynxLogo from "./assets/lynx-logo.png";
import reactLynxLogo from "./assets/react-logo.png";
import { LocaleSwitcher } from "./components/LocaleSwitcher.jsx";

export const App = () => {
  const [alterLogo, setAlterLogo] = useState(false);
  const { title, subtitle, description, hint } = useIntlayer("app");

  const onTap = useCallback(() => {
    "background only";
    setAlterLogo(!alterLogo);
  }, [alterLogo]);

  return (
    <view>
      <view className="Background" />
      <view className="App">
        <view className="Banner">
          <view className="Logo" bindtap={onTap}>
            {alterLogo ? (
              <image src={reactLynxLogo} className="Logo--react" />
            ) : (
              <image src={lynxLogo} className="Logo--lynx" />
            )}
          </view>
          <text className="Title">{title}</text>
          <text className="Subtitle">{subtitle}</text>
        </view>
        <view className="Content">
          <image src={arrow} className="Arrow" />
          <text className="Description">{description}</text>
          <text className="Hint">
            {hint[0]}
            <text style={{ fontStyle: "italic" }}>{hint[1]}</text>
            {hint[2]}
          </text>
        </view>
        <LocaleSwitcher />
        <view style={{ flex: 1 }}></view>
      </view>
    </view>
  );
};
```

> `<text>` hiển thị nội dung nguyên trạng. Các prop chỉ nhận chuỗi, chẳng hạn `accessibility-label`, cần `.value`, ví dụ `accessibility-label={title.value}`.

</Step>
<Step number={8} title="Thay đổi Locale của Ứng dụng" isOptional={true}>

Để chuyển đổi locale từ bên trong các component của bạn, bạn có thể sử dụng phương thức `setLocale` của hook `useLocale`:

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { type FC } from "react";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales, locale } = useLocale();

  return (
    <view
      style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
      }}
    >
      {availableLocales.map((localeEl) => (
        <text
          key={localeEl}
          style={{
            color: localeEl === locale ? "#fff" : "#888",
            fontSize: "12px",
          }}
          bindtap={() => setLocale(localeEl)}
        >
          {getLocaleName(localeEl)}
        </text>
      ))}
    </view>
  );
};
```

Điều này kích hoạt việc render lại tất cả các component sử dụng nội dung Intlayer, giờ đây hiển thị bản dịch cho locale mới.

> Xem thêm tài liệu [`useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useLocale.md) để biết thêm chi tiết.

- [`useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useLocale.md)

</Step>

</Steps>

## Cấu hình TypeScript (nếu bạn sử dụng TypeScript)

Intlayer tạo các định nghĩa kiểu trong một thư mục ẩn (mặc định là `.intlayer`) để cải thiện tính năng tự động hoàn thành và phát hiện lỗi dịch thuật:

```json5 fileName="tsconfig.json"
{
  // ... cấu hình TS hiện có của bạn
  "include": [
    "src", // mã nguồn của bạn
    ".intlayer/types/**/*.ts", // <-- đảm bảo bao gồm các kiểu được tạo tự động
    // ... bất cứ thứ gì khác bạn đã bao gồm
  ],
}
```

Điều này cho phép các tính năng như:

- **Tự động hoàn thành** cho các khóa trong từ điển của bạn.
- **Kiểm tra kiểu** cảnh báo nếu bạn truy cập vào khóa không tồn tại hoặc không khớp kiểu.

![Lỗi TypeScript trong home.content.ts: thiếu bản dịch en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

## Cấu hình Git

Thư mục `.intlayer` do Intlayer tạo ra, vì vậy đừng đưa nó vào Git. Thêm nó vào `.gitignore`:

```bash
#  Bỏ qua các file được tạo bởi Intlayer
.intlayer
```

### Tiện ích mở rộng VS Code

Cài tiện ích Intlayer cho VS Code:

- [Cài đặt từ VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Tiện ích mở rộng này cung cấp:

- **Tự động hoàn thành** cho các khóa dịch.
- **Phát hiện lỗi thời gian thực** cho các bản dịch bị thiếu.
- **Xem trước nội dung dịch ngay trong dòng**.
- **Hành động nhanh** để dễ dàng tạo và cập nhật bản dịch.

![Nhấn F12 trên useIntlayer trong Home.tsx để mở tệp nội dung home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Để biết thêm chi tiết về cách sử dụng tiện ích mở rộng, tham khảo [Tài liệu Tiện ích mở rộng Intlayer cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md).

- [Tài liệu Tiện ích mở rộng Intlayer cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có thể dùng các hook react-intlayer trong ứng dụng ReactLynx không?">

Có. Cài `intlayer`, `react-intlayer` và `lynx-intlayer`, thêm `pluginIntlayerLynx()` vào `lynx.config.ts`, và bọc component gốc trong `IntlayerProvider`. Các component khi đó gọi `useIntlayer` và `useLocale` như trong ứng dụng web React. Render giá trị bên trong element `<text>`, và dùng `.value` cho prop chỉ nhận chuỗi, như `accessibility-label`.

</Question>

<Question title="Tại sao cần intlayerPolyfill() trong ứng dụng Lynx?">

Runtime Lynx có thể thiếu các API mà Intlayer và các dependency của nó mong đợi từ trình duyệt. `intlayerPolyfill()` từ `lynx-intlayer` thêm `structuredClone` khi thiếu, và các bản no-op của `window.addEventListener`, `removeEventListener`, `postMessage` khi có `window` nhưng không có chúng. Gọi nó một lần trong tệp entry, trước `root.render()`.

</Question>

<Question title="Làm thế nào để đặt ngôn ngữ mặc định cho ứng dụng Lynx?">

Đặt `internationalization.defaultLocale` trong `intlayer.config.ts`. Để chọn lúc khởi động, ví dụ từ giá trị mà host native truyền vào ứng dụng, hãy đưa nó cho provider:

```tsx fileName="src/index.tsx"
<IntlayerProvider defaultLocale="fr">
  <App />
</IntlayerProvider>
```

Người dùng sau đó đổi ngôn ngữ bằng `setLocale` từ `useLocale`.

</Question>

</FAQ>

## Đi xa hơn

- [Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
