---
createdAt: 2025-09-09
updatedAt: 2026-12-19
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
    changes: 'Trích xuất template Angular và template Pug của Vue, bỏ qua `translate="no"`, phân tích file Flow, thêm `intlayer extract --check`'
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

**Trình Biên Dịch Intlayer** là một công cụ mạnh mẽ được thiết kế để tự động hóa quy trình quốc tế hóa (i18n) trong các ứng dụng của bạn. Nó quét mã nguồn của bạn (JSX, TSX, Vue, Svelte) để tìm các khai báo nội dung, trích xuất chúng và tự động tạo ra các tệp từ điển cần thiết. Điều này cho phép bạn giữ nội dung cùng vị trí với các component của mình trong khi Intlayer xử lý việc quản lý và đồng bộ hóa các từ điển đó.

## Tại sao nên sử dụng Trình Biên Dịch Intlayer?

- **Automation**: Loại bỏ việc sao chép nội dung thủ công vào các từ điển.

- **Speed**: Trích xuất nội dung được tối ưu hóa đảm bảo quy trình build của bạn vẫn nhanh chóng.

- **Developer Experience**: Giữ các khai báo nội dung ngay tại nơi chúng được sử dụng, cải thiện khả năng bảo trì.

- **Tự động hóa**: Loại bỏ việc sao chép thủ công nội dung vào từ điển.
- **Tốc độ**: Tối ưu hóa việc trích xuất nội dung đảm bảo quá trình build của bạn vẫn nhanh.
- **Trải nghiệm nhà phát triển**: Giữ các khai báo nội dung ngay tại nơi chúng được sử dụng, cải thiện khả năng bảo trì.
- **Cập nhật trực tiếp**: Hỗ trợ Hot Module Replacement (HMR) để phản hồi ngay lập tức trong quá trình phát triển.

Xem bài viết blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md) để có sự so sánh sâu hơn.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md)

## Tại sao không sử dụng Trình Biên Dịch Intlayer?

Mặc dù trình biên dịch mang lại trải nghiệm "hoạt động ngay" tuyệt vời, nó cũng giới thiệu một số đánh đổi mà bạn nên biết:

- **Sự mơ hồ của heuristic**: Trình biên dịch phải đoán xem đâu là nội dung hướng đến người dùng so với logic ứng dụng (ví dụ: `className="active"`, mã trạng thái, ID sản phẩm). Trong các codebase phức tạp, điều này có thể dẫn đến dương tính giả hoặc các chuỗi bị bỏ sót cần chú thích thủ công và ngoại lệ.
- **Chỉ trích xuất tĩnh**: Trích xuất dựa trên trình biên dịch dựa vào phân tích tĩnh. Các chuỗi chỉ tồn tại ở thời gian chạy (mã lỗi API, trường CMS, v.v.) không thể được phát hiện hoặc dịch bởi trình biên dịch một mình, vì vậy bạn vẫn cần một chiến lược i18n thời gian chạy bổ sung.

- **Trích xuất chỉ tĩnh**: Trích xuất dựa trên trình biên dịch dựa vào phân tích tĩnh. Các chuỗi chỉ tồn tại trong thời gian chạy (mã lỗi API, các trường CMS, v.v.) không thể được phát hiện hoặc dịch bởi trình biên dịch một mình, vì vậy bạn vẫn cần một chiến lược i18n runtime bổ sung.

Để có so sánh kiến trúc sâu hơn, xem bài viết blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md)

Như một giải pháp thay thế, để tự động hóa quy trình i18n của bạn trong khi vẫn giữ quyền kiểm soát hoàn toàn đối với nội dung của bạn, Intlayer cũng cung cấp lệnh tự động trích xuất `intlayer extract` (xem [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)), hoặc lệnh `Intlayer: extract content to Dictionary` từ tiện ích mở rộng Intlayer VS Code (xem [tài liệu tiện ích mở rộng VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)).

- [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)
- [tài liệu tiện ích mở rộng VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

## Cách sử dụng

> Cách nhanh nhất để kết nối compiler là `npx intlayer init --interactive`: khi lệnh hỏi bạn khai báo nội dung ra sao, hãy chọn cách tổ chức với các tệp `.content` (đa ngôn ngữ hoặc theo từng locale) và lệnh sẽ thiết lập `compiler.output` cho bạn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md). Trên Next.js và Vite, compiler tự động bật khi `compiler.enabled` được đặt và đường dẫn `compiler.output` được cấu hình.

<Tabs>
 <Tab value='vite'>

### Vite

Đối với các ứng dụng dựa trên Vite (React, Vue, Svelte, v.v.), cách dễ nhất để sử dụng trình biên dịch là thông qua plugin `vite-intlayer`.

#### Cài đặt

```bash
npm install vite-intlayer
```

#### Cấu hình

Cập nhật file `vite.config.ts` của bạn để bao gồm plugin `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Plugin `intlayerCompiler()` độc lập vẫn được export cho các setup nâng cao. Đăng ký nó cùng với `intlayer()` là an toàn, compiler tự động loại bỏ các bản sao và chỉ chạy một lần.

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md)

#### Hỗ trợ Framework

Plugin Vite tự động phát hiện và xử lý các loại file khác nhau:

- **React / JSX / TSX**: Được xử lý một cách native.

- **Vue**: Được xử lý bởi `vue-intlayer/compiler`, đã có sẵn trong `vue-intlayer`.

- **Svelte**: Được xử lý bởi `svelte-intlayer/compiler`, đã có sẵn trong `svelte-intlayer`.

- **Vue với Pug** (`<template lang="pug">`): được đọc qua gói `pug` mà dự án của bạn đã cài để biên dịch nó.

Không cần cài thêm gói nào: bộ trích xuất cho Vue và Svelte được đi kèm trong `vue-intlayer` và `svelte-intlayer`, vốn đã được cài trong dự án của bạn.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Trên Next.js, compiler chạy như một bundler loader, `next-intlayer/extractor-loader`. `withIntlayer` đăng ký nó cho bạn trên **cả** Turbopack và webpack, không cần phải viết `babel.config.js`.

#### Cài đặt

```bash
npm install @intlayer/babel
```

#### Cấu hình

Không có gì để cấu hình. Miễn là `next.config.ts` của bạn đi qua `withIntlayer`, việc cài đặt `@intlayer/babel` là đủ để loader được đăng ký:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Loader chạy trên các tệp `.tsx` và `.jsx`, trước `next-swc-loader`, do đó nó đọc JSX gốc của bạn. Nội dung được khai báo trong các component của bạn được trích xuất vào các tệp `.content` và được xây dựng vào `.intlayer` khi tệp được biên dịch.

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

Cấu hình này đảm bảo rằng nội dung được khai báo trong các component của bạn será được tự động trích xuất và sử dụng để tạo từ điển trong quá trình build.

 </Tab>
</Tabs>

### Cấu hình tùy chỉnh

Để tùy chỉnh hành vi của trình biên dịch, bạn có thể cập nhật tệp `intlayer.config.ts` trong thư mục gốc của dự án.

````ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  compiler: {
    /**
     * Cho biết trình biên dịch có nên được bật hay không.
     * Đặt thành 'build-only' để bỏ qua trình biên dịch trong quá trình phát triển và tăng tốc thời gian khởi động.
     */
    enabled: true,

    /**
     * Xác định đường dẫn tệp đầu ra. Thay thế `outputDir`.
     *
     * - Các đường dẫn bắt đầu bằng `./` được giải quyết tương đối so với thư mục component.
     * - Các đường dẫn bắt đầu bằng `/` được giải quyết tương đối so với thư mục gốc của dự án (`baseDir`).
     *
     * - Việc bao gồm biến `{{locale}}` trong đường dẫn sẽ cho phép tạo các từ điển được tách biệt theo ngôn ngữ.
     *
     * Ví dụ:
     * ```ts
     * {
     *   // Tạo tệp .content.ts đa ngôn ngữ bên cạnh component
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Cách viết tương đương bằng template string
     * }
     * ```
     *
     * ```ts
     * {
     *   // Tạo tệp JSON tập trung theo ngôn ngữ trong thư mục gốc của dự án
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Cách viết tương đương bằng template string
     * }
     * ```
     *
     * Danh sách biến:
     *   - `fileName`: Tên tệp.
     *   - `key`: Khóa nội dung.
     *   - `locale`: Ngôn ngữ nội dung.
     *   - `extension`: Phần mở rộng tệp.
     *   - `componentFileName`: Tên tệp component.
     *   - `componentExtension`: Phần mở rộng tệp component.
     *   - `format`: Định dạng từ điển.
     *   - `componentFormat`: Định dạng từ điển component.
     *   - `componentDirPath`: Đường dẫn thư mục component.
     */
    output: ({ fileName, extension }) => `./${fileName}${extension}`,

    /**
     * Cho biết liệu các component có nên được lưu sau khi được chuyển đổi hay không.
     * Bằng cách đó, trình biên dịch có thể được chạy một lần duy nhất để chuyển đổi ứng dụng, và sau đó nó có thể được gỡ bỏ.
     */
    saveComponents: false,

    /**
     * Chỉ chèn nội dung vào tệp đã tạo. Hữu ích cho đầu ra JSON i18next hoặc ICU MessageFormat cho mỗi ngôn ngữ.
     *
     * - `output: ({ locale, key }) => `./locale/${locale}/${key}.json`,`
     */
    noMetadata: false,

    /**
     * Tiền tố khóa từ điển
     */
    dictionaryKeyPrefix: "", // Thêm một tiền tố tùy chọn cho các khóa từ điển được trích xuất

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
````

### Tham khảo cấu hình trình biên dịch

Các thuộc tính sau có thể được cấu hình trong khối `compiler` của tệp `intlayer.config.ts` của bạn:

- **enabled**:
  - _Loại_: `boolean | 'build-only'`
  - _Mặc định_: `true`
  - _Mô tả_: Cho biết trình biên dịch có nên được bật hay không.

- **dictionaryKeyPrefix**:
  - _Loại_: `string`
  - _Mặc định_: `''`
  - _Mô tả_: Tiền tố cho các khóa từ điển được trích xuất.

- **transformPattern**:
  - _Loại_: `string | string[]`
  - _Mặc định_: `['**/*.{js,ts,mjs,cjs,jsx,tsx,vue,svelte}', '!**/node_modules/**']`
  - _Mô tả_: (Đã lỗi thời: hãy sử dụng `build.traversePattern` thay thế) Các mẫu để duyệt mã để tối ưu hóa.

- **excludePattern**:
  - _Loại_: `string | string[]`
  - _Mặc định_: `['**/node_modules/**']`
  - _Mô tả_: (Đã lỗi thời: hãy sử dụng `build.traversePattern` thay thế) Các mẫu để loại trừ khỏi quá trình tối ưu hóa.

- **output**:
  - _Loại_: `FilePathPattern`
  - _Mặc định_: `({ key }) => 'compiler/${key}.content.json'`
  - _Mô tả_: Xác định đường dẫn tệp đầu ra. Thay thế `outputDir`. Xử lý các biến động như `{{locale}}`, `{{key}}`, `{{fileName}}`, `{{extension}}`, `{{format}}`, `{{dirPath}}`, `{{componentFileName}}`, `{{componentExtension}}` và `{{componentFormat}}`. Có thể được đặt dưới dạng chuỗi bằng định dạng `'my/{{var}}/path'` hoặc dưới dạng hàm.
  - _Ghi chú_: Các đường dẫn `./**/*` được giải quyết tương đối so với component. Các đường dẫn `/**/*` được giải quyết tương đối so với `baseDir` của Intlayer.
  - _Ghi chú_: Nếu ngôn ngữ được xác định trong đường dẫn, các từ điển sẽ được tạo cho mỗi ngôn ngữ.
  - _Ví dụ_: `output: ({ locale, key }) => 'compiler/${locale}/${key}.json'`

- **noMetadata**:
  - _Loại_: `boolean`
  - _Mặc định_: `false`
  - _Mô tả_: Cho biết liệu siêu dữ liệu có nên được lưu trong tệp hay không. Nếu true, trình biên dịch sẽ không lưu siêu dữ liệu của từ điển (khóa, trình bao bọc nội dung). Hữu ích cho đầu ra JSON i18next hoặc ICU MessageFormat cho mỗi ngôn ngữ.
  - _Ghi chú_: Hữu ích nếu được sử dụng với plugin `loadJSON`.
  - _Ví dụ_:
    Nếu `true`:
    ```json
    {
      "key": "value"
    }
    ```
    Nếu `false`:
    ```json
    {
      "key": "value",
      "content": {
        "key": "value"
      }
    }
    ```

- **saveComponents**:
  - _Loại_: `boolean`
  - _Mặc định_: `false`
  - _Mô tả_: Cho biết liệu các component có nên được lưu sau khi được chuyển đổi hay không.

- **extractAttributes**:
  - _Loại_: `string[]`
  - _Mặc định_: `undefined`
  - _Mô tả_: Các thuộc tính được trích xuất trên mọi phần tử, ngoài các thuộc tính có sẵn `title`, `description`, `placeholder`, `alt`, `aria-label` và `label`. Áp dụng cho các component React, Vue và Svelte.
  - _Ví dụ_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Loại_: `boolean`
  - _Mặc định_: `false`
  - _Mô tả_: Trích xuất thêm các props dạng chuỗi văn bản của component, chẳng hạn `<SettingsRow hint="Shown in the sidebar" />`.
  - _Ghi chú_: Chỉ áp dụng cho các phần tử viết hoa chữ cái đầu (`SettingsRow`, `Menu.Item`) và cho các giá trị có từ hai từ trở lên. Các props định danh và style không bao giờ được trích xuất: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Loại_: `boolean`
  - _Mặc định_: `true`
  - _Mô tả_: Tái sử dụng kết quả trích xuất của một component khi mã nguồn, cấu hình compiler và khai báo nội dung của nó đều không thay đổi kể từ lần build trước, nhờ đó lần build thứ hai không trích xuất lại các component giống nhau. Kết quả được lưu trong `.intlayer/cache/compiler`.
  - _Ghi chú_: Chỉnh sửa một component, hoặc file nội dung mà nó được trích xuất vào, chỉ trích xuất lại component đó. Đặt thành `false` để trích xuất mọi component ở mỗi lần build.

### Các thuộc tính được trích xuất

Trong các template JSX, Vue và Svelte, compiler trích xuất giá trị chuỗi của các thuộc tính sau trên mọi phần tử: `title`, `description`, `placeholder`, `alt`, `aria-label` và `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Thêm các thuộc tính khác bằng `compiler.extractAttributes`, hoặc để compiler tự chọn các props dạng văn bản của component bằng `compiler.extractComponentProps`. Để giữ một giá trị nằm ngoài từ điển, hãy đánh dấu nó bằng `intlayer-ignore-next-line` (xem bên dưới).

### Các chuỗi được khai báo ở cấp module

Các chuỗi được khai báo bên ngoài component (một hằng số, một mảng cấu hình) được đọc khi module được tải. Thay vào đó, compiler đọc từ điển của chúng ở mỗi lần truy cập, nhờ vậy chúng cập nhật theo việc chuyển đổi ngôn ngữ:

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

Các thuộc tính của object trở thành getter, và các hàm đọc từ điển khi được gọi. Một giá trị được tính một lần ở cấp module, chẳng hạn `const LABEL = "Theme"` hoặc một chuỗi bên trong mảng, sẽ giữ ngôn ngữ của thời điểm đó. Quá trình build liệt kê các chuỗi này trong một cảnh báo. Hãy chuyển chúng vào một component, một hàm hoặc một thuộc tính object để chúng theo ngôn ngữ hiện tại.

### Loại trừ chuỗi khỏi quá trình trích xuất

Compiler trích xuất mọi chuỗi trông giống văn bản hiển thị cho người dùng, kể cả các từ đơn như `Save`, `Settings` hoặc `Counter`. Nó không phân biệt được nhãn với tên riêng hay tên thương hiệu, vì vậy hãy đánh dấu chúng bằng một chỉ thị trong comment:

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

[tiện ích mở rộng VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md) viết các comment này giúp bạn: mỗi dòng chứa văn bản được viết cứng kết thúc bằng `Extract · Ignore`, trong các file React, Vue, Svelte và Angular.

- [tiện ích mở rộng VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

Một phần tử được đánh dấu `translate="no"` giữ nguyên văn bản và thuộc tính của nó, trong template JSX, Vue, Svelte và Angular:

```html
<span translate="no">Intlayer</span>
```

Quy tắc ESLint `intlayer/no-raw-text` đọc cùng các chỉ thị này, nên các chuỗi bị bỏ qua cũng không bị báo cáo.

### Điền các bản dịch còn thiếu

Intlayer cung cấp một công cụ CLI để giúp bạn điền các bản dịch còn thiếu. Bạn có thể sử dụng lệnh `intlayer` để kiểm tra và điền các bản dịch còn thiếu từ mã của mình.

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

Intlayer cung cấp một công cụ CLI để giúp bạn trích xuất nội dung từ mã của mình. Bạn có thể sử dụng lệnh `intlayer extract` để trích xuất nội dung từ mã của mình.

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

Trong dự án Angular, `intlayer extract` viết lại từng component cùng template của nó, inline (`template`) hoặc trong file `templateUrl`. Class đọc nội dung qua một field signal, `content = useIntlayer('key')`: template dùng `content().title`, các method dùng `this.content().title.value`. Field văn bản trở thành getter để theo locale; field mà code gán lại giữ văn bản của locale lúc nó được tạo.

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
