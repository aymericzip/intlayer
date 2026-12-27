---
createdAt: 2025-09-09
updatedAt: 2026-12-26
priority: 8
title: Trình Biên Dịch Intlayer | Trích Xuất Nội Dung Tự Động cho i18n
description: "Tự động trích xuất nội dung từ component bằng trình biên dịch Intlayer để làm i18n nhanh hơn trong Vite, Next.js và nhiều nền tảng khác."
keywords:
  - Intlayer
  - Trình Biên Dịch
  - Quốc tế hóa
  - i18n
  - Tự động hóa
  - Trích xuất
  - Tốc độ
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Chọn nơi chứa nội dung trích xuất bằng content rules. `compiler.output`, `compiler.noMetadata` và `compiler.dictionaryKeyPrefix` đã được thay thế. Việc trích xuất hoạt động không cần output path, và cả vào các file thông điệp next-intl, i18next, vue-i18n, react-intl hoặc Lingui. Trích xuất template Angular và template Pug của Vue, bỏ qua `translate="no"`, phân tích file Flow, thêm `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "Sửa hướng dẫn thiết lập compiler bằng `intlayer init --interactive`"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Trích xuất `description` theo mặc định, thêm `extractAttributes`, `extractComponentProps` và `cache`, ghi chú về các chuỗi ở cấp module sau khi chuyển đổi ngôn ngữ"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Cập nhật các tùy chọn trình biên dịch, thêm hỗ trợ FilePathPattern"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Cập nhật các tùy chọn trình biên dịch"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Phát hành Trình Biên Dịch"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Trình Biên Dịch Intlayer: Trích Xuất Nội Dung Tự Động cho i18n

<iframe title="Tất cả về i18n: Hướng dẫn đầy đủ về quốc tế hóa web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Trình Biên Dịch Intlayer là gì?

**Trình Biên Dịch Intlayer** tự động hóa quá trình quốc tế hóa (i18n). Nó quét mã nguồn của bạn (JSX, TSX, JS, TS, Vue, Svelte, Astro, cùng template Angular qua `intlayer extract`), trích xuất nội dung và tạo các file từ điển. Nội dung nằm cạnh component, còn Intlayer giữ các từ điển đồng bộ.

![Trình Biên Dịch Intlayer chuyển văn bản trong Home.tsx thành file home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## Tại sao nên sử dụng Trình Biên Dịch Intlayer?

- **Tự động hóa**: Loại bỏ việc sao chép thủ công nội dung vào từ điển.
- **Tốc độ**: Tối ưu hóa việc trích xuất nội dung đảm bảo quá trình build của bạn vẫn nhanh.
- **Trải nghiệm nhà phát triển**: Giữ các khai báo nội dung ngay tại nơi chúng được sử dụng, cải thiện khả năng bảo trì.
- **Cập nhật trực tiếp**: Gắn vào Hot Module Replacement (HMR), nên component vừa sửa được trích xuất lại ngay trong quá trình phát triển.

Xem bài viết blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md) để có sự so sánh sâu hơn.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md)

## Tại sao không sử dụng Trình Biên Dịch Intlayer?

Trình biên dịch dùng được ngay, nhưng có những đánh đổi:

- **Sự mơ hồ của heuristic**: Trình biên dịch phải đoán đâu là nội dung người dùng nhìn thấy, đâu là logic ứng dụng (`className="active"`, mã trạng thái, ID sản phẩm). Trong codebase phức tạp, sẽ có false positive hoặc string bị bỏ sót, cần sửa bằng chú thích và ngoại lệ.
- **Chỉ trích xuất tĩnh**: Việc trích xuất dựa trên phân tích tĩnh. Các string chỉ tồn tại khi chạy (mã lỗi API, trường CMS, v.v.) không thể được phát hiện hay dịch, nên bạn vẫn cần một chiến lược i18n runtime cho chúng.

Để có so sánh kiến trúc sâu hơn, xem bài viết blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md)

Để tự động hóa i18n mà vẫn toàn quyền kiểm soát nội dung, bạn có thể chạy lệnh `intlayer extract` (xem [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)), hoặc lệnh `Intlayer: extract content to Dictionary` của extension Intlayer cho VS Code (xem [tài liệu extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)).

- [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)
- [tài liệu tiện ích mở rộng VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

## Cách sử dụng

> Cách nhanh nhất để kết nối compiler là `npx intlayer init --interactive`: khi được hỏi bạn khai báo nội dung như thế nào, hãy chọn một layout và lệnh sẽ ghi content rule tương ứng. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md). Trong Next.js và Vite, compiler hoạt động ngay khi `compiler.enabled` được đặt. Khi không có rule, nội dung trích xuất được ghi vào `./{{fileName}}.content.ts` cạnh mỗi component.

<Tabs>
 <Tab value='vite'>

### Vite

Với ứng dụng Vite (React, Vue, Svelte, v.v.), trình biên dịch nằm sẵn trong plugin `intlayer()` của `vite-intlayer`. Không cần đăng ký plugin riêng.

#### Cài đặt

```bash
npm install vite-intlayer
```

#### Cấu hình

Plugin `intlayer()` đã bao gồm compiler. Compiler hoạt động ngay khi `compiler.enabled` được đặt trong `intlayer.config.ts` (xem [Cấu hình tùy chỉnh](#cau-hinh-tuy-chinh) bên dưới):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Plugin `intlayerCompiler()` độc lập vẫn được export cho các setup nâng cao. Đăng ký nó cùng với `intlayer()` là an toàn, compiler tự động loại bỏ các bản sao và chỉ chạy một lần.

Xem hướng dẫn đầy đủ: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md)

#### Hỗ trợ Framework

Plugin Vite tự động phát hiện và xử lý các loại file khác nhau:

- **React / JSX / TSX**: Được xử lý một cách native.

- **Vue**: Được xử lý bởi `@intlayer/vue-compiler`, đã có sẵn trong `vue-intlayer`.

- **Svelte**: Được xử lý bởi `@intlayer/svelte-compiler`, đã có sẵn trong `svelte-intlayer`.

- **Vue với Pug** (`<template lang="pug">`): được đọc qua gói `pug` mà dự án của bạn đã cài để biên dịch nó.

Không cần thêm package nào: cả hai extractor đi kèm package framework bạn đã cài.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Trên Next.js, trình biên dịch chạy như một loader của bundler, `next-intlayer/extractor-loader`. `withIntlayer` đăng ký nó cho **cả** Turbopack lẫn webpack, nên không cần viết `babel.config.js`.

#### Cài đặt

```bash
npm install @intlayer/babel
```

#### Cấu hình

Cài `@intlayer/babel` và bọc `next.config.ts` bằng `withIntlayer`, nó sẽ đăng ký loader:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Loader chạy trên các file `.tsx`, `.jsx` và `.js` (chỉ `.tsx` và `.jsx` với Turbopack trước Next.js 16), không chạy trên `.ts`. Nó chạy trước `next-swc-loader` nên đọc được JSX gốc của bạn. Khi mỗi file được biên dịch, nội dung được trích xuất vào file `.content` và build vào `.intlayer`.

</Tab>

 <Tab value="Babel">

### Babel

Đối với Next.js hoặc các ứng dụng dựa trên Webpack sử dụng Babel, bạn có thể cấu hình trình biên dịch bằng cách sử dụng plugin `@intlayer/babel`.

#### Cài đặt

```bash
npm install @intlayer/babel
```

#### Cấu hình

Cập nhật `babel.config.js` (hoặc `babel.config.json`) của bạn để bao gồm plugin trích xuất. Chúng tôi cung cấp một helper `getExtractPluginOptions` để tự động tải cấu hình Intlayer của bạn.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // Trích xuất nội dung từ các component vào từ điển
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // Tối ưu hóa việc import bằng cách thay thế useIntlayer bằng việc import trực tiếp từ điển
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

Sau đó nội dung trong component được trích xuất vào từ điển trong quá trình build.

 </Tab>
</Tabs>

### Cấu hình tùy chỉnh

Để tùy chỉnh hành vi của compiler, cập nhật file `intlayer.config.ts` ở thư mục gốc dự án. Nơi nội dung của mỗi component được ghi, dictionary key của nó và định dạng đích được đặt bằng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md). Chạy `npx intlayer config explain <component>` để xem rule áp dụng cho một component.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * Nơi ghi nội dung trích xuất: glob `code` chính xác nhất sẽ thắng.
   * Không có rule: `./{{fileName}}.content.ts` cạnh mỗi component.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Các trang được ghi vào file thông điệp next-intl, một key cho mỗi component
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * Cho biết trình biên dịch có nên được bật hay không.
     * Đặt thành 'build-only' để bỏ qua trình biên dịch trong quá trình phát triển và tăng tốc thời gian khởi động.
     */
    enabled: true,

    /**
     * Cho biết liệu các component có nên được lưu sau khi được chuyển đổi hay không.
     * Bằng cách đó, trình biên dịch có thể được chạy một lần duy nhất để chuyển đổi ứng dụng, và sau đó nó có thể được gỡ bỏ.
     */
    saveComponents: false,

    /**
     * Các thuộc tính được trích xuất trên mọi phần tử, ngoài các thuộc tính có sẵn
     * `title`, `description`, `placeholder`, `alt`, `aria-label` và `label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * Trích xuất thêm các props dạng chuỗi văn bản của component
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * Tái sử dụng kết quả trích xuất của các component không thay đổi giữa các lần build.
     */
    cache: true,
  },
};

export default config;
```

### Tham khảo cấu hình trình biên dịch

Đặt các tùy chọn này trong khối `compiler` của `intlayer.config.ts`:

- **enabled**:
  - _Loại_: `boolean | 'build-only'`
  - _Mặc định_: `false`
  - _Mô tả_: Cho biết trình biên dịch có nên được bật hay không.

- **saveComponents**:
  - _Loại_: `boolean`
  - _Mặc định_: `false`
  - _Mô tả_: Cho biết liệu các component có nên được lưu sau khi được chuyển đổi hay không.
    - Nếu `true`, trình biên dịch viết lại file component trên đĩa. Thay đổi là vĩnh viễn, nên sau đó bạn có thể gỡ trình biên dịch.
    - Nếu `false`, nó chỉ chèn lời gọi `useIntlayer()` vào đầu ra build, trong bộ nhớ. File nguồn của bạn giữ nguyên.

- **extractAttributes**:
  - _Loại_: `string[]`
  - _Mặc định_: `undefined`
  - _Mô tả_: Các thuộc tính được trích xuất trên mọi phần tử, ngoài các thuộc tính có sẵn `title`, `description`, `placeholder`, `alt`, `aria-label` và `label`. Áp dụng cho component React, Vue, Svelte và Angular.
  - _Ví dụ_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Loại_: `boolean`
  - _Mặc định_: `false`
  - _Mô tả_: Trích xuất thêm các props dạng chuỗi văn bản của component, chẳng hạn `<SettingsRow hint="Shown in the sidebar" />`.
  - _Ghi chú_: Chỉ áp dụng cho các phần tử viết hoa chữ cái đầu (`SettingsRow`, `Menu.Item`) và cho các giá trị có từ hai từ trở lên. Các props định danh và style không bao giờ được trích xuất: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Loại_: `boolean`
  - _Mặc định_: `true`
  - _Mô tả_: Dùng lại kết quả trích xuất của component nếu mã nguồn, cấu hình trình biên dịch và khai báo nội dung không đổi kể từ lần build trước. Kết quả được lưu trong `.intlayer/cache/compiler`.
  - _Ghi chú_: Chỉnh sửa một component, hoặc file nội dung mà nó được trích xuất vào, chỉ trích xuất lại component đó. Đặt thành `false` để trích xuất mọi component ở mỗi lần build.

### Các thuộc tính được trích xuất

Trong template JSX, Vue, Svelte và Angular, trình biên dịch trích xuất giá trị chuỗi của các thuộc tính này trên mọi phần tử: `title`, `description`, `placeholder`, `alt`, `aria-label` và `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Thêm các thuộc tính khác bằng `compiler.extractAttributes`, hoặc để compiler tự chọn các props dạng văn bản của component bằng `compiler.extractComponentProps`. Để giữ một giá trị nằm ngoài từ điển, hãy đánh dấu nó bằng `intlayer-ignore-next-line` (xem bên dưới).

### Các chuỗi được khai báo ở cấp module

Các string khai báo ngoài component (hằng số, mảng cấu hình) chỉ được đọc một lần, khi module được tải. Vì vậy trình biên dịch đọc từ điển của chúng ở mỗi lần truy cập, và chúng thay đổi theo locale:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Compiled to:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

Thuộc tính của object trở thành getter, còn hàm đọc từ điển khi được gọi. Giá trị tính một lần ở cấp module (`const LABEL = "Theme"`, hoặc một string trong mảng) giữ nguyên locale tại thời điểm đó, và build liệt kê nó trong một cảnh báo. Hãy chuyển nó vào component, hàm hoặc thuộc tính object để nó theo locale.

### Loại trừ chuỗi khỏi quá trình trích xuất

Trình biên dịch trích xuất mọi string trông giống văn bản cho người dùng, kể cả từ đơn (`Save`, `Settings`, `Counter`). Nó không phân biệt được nhãn với tên riêng hay tên thương hiệu, nên hãy đánh dấu chúng bằng chỉ thị trong comment:

- `intlayer-ignore-next-line`: bỏ qua các chuỗi của dòng tiếp theo. Khi đặt phía trên một phần tử JSX, Vue hoặc Svelte, chỉ thị này cũng bỏ qua văn bản và thuộc tính của phần tử.
- `intlayer-ignore-line`: bỏ qua các chuỗi trên chính dòng của nó.
- `intlayer-ignore-file`: bỏ qua toàn bộ tệp. Hãy đặt nó ở đầu tệp.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

Trong template Vue, Svelte và Angular, hãy dùng comment HTML: `<!-- intlayer-ignore-next-line -->`. Trong template Pug, hãy dùng `//- intlayer-ignore-next-line`.

[Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md) viết các comment này giúp bạn: trong file React, Vue, Svelte và Angular, mỗi dòng có văn bản hardcoded kết thúc bằng `Extract · Ignore` (`Ignore` hiện khi trình biên dịch được bật).

- [tiện ích mở rộng VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

Một phần tử được đánh dấu `translate="no"` giữ nguyên văn bản và thuộc tính của nó, trong template JSX, Vue, Svelte và Angular:

```html
<span translate="no">Intlayer</span>
```

Quy tắc ESLint `intlayer/no-raw-text` đọc cùng các chỉ thị này, nên các chuỗi bị bỏ qua cũng không bị báo cáo.

### Điền các bản dịch còn thiếu

Dùng CLI để tìm bản dịch còn thiếu, rồi điền vào:

```bash packageManager="npm"
npx intlayer test         # Kiểm tra xem có thiếu bản dịch không
```

```bash packageManager="yarn"
yarn intlayer test         # Kiểm tra xem có thiếu bản dịch không
```

```bash packageManager="pnpm"
pnpm intlayer test         # Kiểm tra xem có thiếu bản dịch không
```

```bash packageManager="bun"
bun x intlayer test         # Kiểm tra xem có thiếu bản dịch không
```

```bash packageManager="npm"
npx intlayer fill         # Điền các bản dịch còn thiếu
```

```bash packageManager="yarn"
yarn intlayer fill         # Điền các bản dịch còn thiếu
```

```bash packageManager="pnpm"
pnpm intlayer fill         # Điền các bản dịch còn thiếu
```

```bash packageManager="bun"
bun x intlayer fill         # Điền các bản dịch còn thiếu
```

### Trích xuất

Để trích xuất nội dung từ mã của bạn, chạy:

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

Trong dự án Angular, `intlayer extract` viết lại từng component cùng template của nó, inline (`template`) hoặc trong file `templateUrl`. Class đọc nội dung qua một trường signal, `content = useIntlayer('key')`: `content().title` trong template, `this.content().title.value` trong method. Trường văn bản trở thành getter để theo locale; trường được mã gán giá trị giữ locale tại lúc nó được tạo.

### Kiểm tra trong CI

`intlayer extract --check` trích xuất mọi component trong bộ nhớ và không ghi gì. Lệnh thoát với mã 1 khi một văn bản thiếu trong dictionary của nó (trích xuất lúc build), hoặc khi một component vẫn còn văn bản cần trích xuất (`compiler.saveComponents`).

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> Để biết thêm chi tiết, hãy tham khảo [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)

- [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để tự động trích xuất chuỗi hardcode sang tệp bản dịch?">

Chạy `npx intlayer extract` để chuyển văn bản trong component vào tệp nội dung một lần. Để làm ở mỗi lần build, đặt `compiler.enabled: true` trong `intlayer.config.ts`: trên Vite, plugin `intlayer()` sẽ đảm nhận việc trích xuất, còn trên Next.js là `withIntlayer`, sau khi đã cài `@intlayer/babel`. Mặc định, mỗi component có một tệp `.content.ts` bên cạnh.

</Question>

<Question title="Tại sao một số văn bản hardcode không được Intlayer Compiler trích xuất?">

Việc trích xuất dựa trên phân tích tĩnh, nên không thể tìm thấy văn bản chỉ tồn tại lúc runtime, như message lỗi từ API. Thuộc tính tùy chỉnh cần `compiler.extractAttributes`, và đoạn văn truyền làm prop của component có thể cần `compiler.extractComponentProps`. Hãy kiểm tra cả `translate="no"` hoặc comment `intlayer-ignore`. Trên Next.js, loader không xử lý tệp `.ts`.

</Question>

<Question title="Intlayer Compiler có dịch nội dung của tôi không?">

Trích xuất và dịch là hai bước. Compiler chuyển văn bản vào từ điển, bằng ngôn ngữ bạn đã viết. Để thêm các locale khác, chạy `npx intlayer test` để liệt kê bản dịch còn thiếu, rồi [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md) để dịch bằng AI. Hãy review bản dịch được tạo như mọi thay đổi code khác.

</Question>

<Question title="Intlayer Compiler có ghi được vào tệp JSON của next-intl hoặc i18next không?">

Có. Một content rule có `format` sẽ gửi văn bản trích xuất vào tệp message của next-intl, i18next, vue-i18n, react-intl hoặc Lingui thay vì tệp `.content.ts`. Bạn khớp component bằng glob `code`, nên có thể giữ bố cục tệp hiện tại cho một phần ứng dụng. Xem [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).

</Question>

</FAQ>
