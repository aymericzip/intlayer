---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: Tối ưu hóa dung lượng Bundle & Hiệu suất i18n
description: Giảm dung lượng bundle của ứng dụng bằng cách tối ưu hóa nội dung quốc tế hóa (i18n). Tìm hiểu cách tận dụng tree shaking và tải 지연 (lazy loading) cho các từ điển với Intlayer.
keywords:
  - Tối ưu hóa Bundle
  - Tự động hóa nội dung
  - Nội dung động
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Dùng await với `getIntlayer` để chế độ import cũng áp dụng cho nội dung đọc bên ngoài component"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Thêm liên kết đến tài liệu tối ưu tải trong phần chế độ động"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` và `minify` giờ đã hoạt động trên Next.js thông qua `@intlayer/swc`, không cần `babel.config.js`"
  - version: 8.12.0
    date: 2026-06-24
    changes: "Liệt kê các plugin Babel theo đúng thứ tự pipeline (extract → purge → minify → optimize) trong các bảng tham chiếu. Thêm `intlayerPurgeBabelPlugin` và `intlayerMinifyBabelPlugin` cho Babel/Webpack; làm rõ quá trình thực thi của các plugin"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Thêm tùy chọn `minify` và `purge` vào cấu hình build"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# Tối ưu hóa dung lượng Bundle & Hiệu suất i18n

<iframe title="Tất cả về i18n: Hướng dẫn đầy đủ về quốc tế hóa web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Với các thư viện i18n dựa trên file JSON, trừ khi bạn tự tách nội dung thành các namespace, người dùng thường tải bản dịch của mọi trang, thậm chí mọi ngôn ngữ, chỉ để xem một trang.

**Intlayer giải quyết việc này ở thời điểm build.** Nó phát hiện mỗi component dùng từ điển nào và chỉ đưa đúng nội dung đó vào bundle của bạn.

## Mục lục

<TOC />

## Các vấn đề cần lưu ý

Một giải pháp i18n làm bundle nặng thêm theo năm cách. Intlayer xử lý từng cách:

1. **Mã thư viện.** Các hàm của Intlayer nhỏ, dùng chung logic và hỗ trợ tree-shaking: bundler loại bỏ những hàm bạn không dùng.

2. **Nội dung từ các trang và locale khác.** Một thư viện i18n trung bình nặng từ 5 KB đến 25 KB, trong khi văn bản của một trang trong một chunk JS nặng từ 20 KB đến 60 KB. Chi phí thực sự là rò rỉ nội dung: một ứng dụng có 10 trang với 10 locale có thể gửi nội dung của 100 trang khi chỉ cần **một**. Ở thời điểm build (plugin Babel / SWC / Vite), Intlayer chỉ tải nội dung của trang hiện tại, và với chế độ import `dynamic`, chỉ locale hiện tại.

   ![Rò rỉ nội dung lý thuyết theo kiến trúc](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   Biểu đồ ước tính chi phí đó với 1 đến 10 trang và 1 đến 10 locale, khoảng 30 KB văn bản mỗi trang. Dynamic import loại bỏ trục locale, nội dung theo component loại bỏ trục trang, và chỉ khi kết hợp cả hai thì payload mới giữ nguyên.

3. **Tính năng không dùng.** Cookie, local storage, tiền tố URL, fallback nội dung, định dạng thông điệp ICU: mỗi tính năng thêm logic. Thay vì sinh mã vào codebase của bạn (như Paraglide), Intlayer đưa biến môi trường từ cấu hình vào lúc build, nhờ đó bundler loại bỏ các tính năng bạn không dùng.

4. **Nội dung thừa và dài dòng.** Trên Vite và Next.js, Intlayer có thể [purge](#hệ-chức-năng-gạt-bỏ-rac-purging-xoa-trắng-cac-khoa-thuộc-tinh-trống-hoặc-dư) các trường từ điển mà mã của bạn không bao giờ đọc và [minify](#chức-năng-rut-gọn-minification-cắt-ngắn-độ-lớn-định-danh-trường-tham-chiếu) các khóa còn lại.

5. **Nội dung trùng lặp.** Các từ điển cùng khóa, đến từ nhiều file `.content` hoặc từ nguồn cục bộ và từ xa ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)), được gộp thành một từ điển.

## Nó hoạt động như thế nào

Intlayer dùng cách tiếp cận **theo từng component**. Khác với file JSON toàn cục, nội dung được định nghĩa bên cạnh hoặc bên trong component. Trong quá trình build, Intlayer:

1. **Phân tích** mã để tìm các lời gọi `useIntlayer`.
2. **Dựng** nội dung từ điển tương ứng.
3. **Thay** lời gọi `useIntlayer` bằng mã tối ưu theo cấu hình của bạn.

Nhờ đó:

- Nếu một component không được import, nội dung của nó không nằm trong bundle (Dead Code Elimination).
- Nếu một component được lazy load, nội dung của nó cũng được lazy load.

## Tùy chỉnh thiết lập dựa vào Platform (nền tảng)

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js cần plugin `@intlayer/swc`, vì Next.js build bằng SWC. Từ **v9.2.1**, chỉ một gói này bao trọn pipeline: optimize (viết lại import), purge và minify.

> Plugin này không được cài mặc định vì plugin SWC vẫn còn thử nghiệm trên Next.js. Điều này có thể thay đổi sau này.

> **Cần Next.js 14.2.x, hoặc 15.2.0 trở lên.** Plugin Wasm chỉ tải được trong phiên bản Next.js có SWC hiểu định dạng của nó, nên `@intlayer/swc` kèm một bản build cho mỗi khoảng phiên bản và `withIntlayer` chọn bản phù hợp. Trên các phiên bản khác (dưới 14.2, 15.0 và 15.1), plugin không được đăng ký. Các bản build đó vẫn thành công, chỉ là không có tối ưu hóa bundle.

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

Sau khi cài, Intlayer tự động phát hiện và dùng plugin.

Các lượt **purge và minify** (xóa trường và đổi tên trường) không cần gói bổ sung nào cũng không cần `babel.config.js`. Hãy bọc cấu hình của bạn bằng `withIntlayer` và bật các cờ trong `intlayer.config.ts`:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* cấu hình của bạn */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // xóa các trường nội dung không dùng khỏi JSON được đóng gói
    minify: true, // đổi tên khóa trường nội dung thành bí danh ngắn
  },
};

export default config;
```

Khi chạy `next build`, `withIntlayer` phân tích mã nguồn, viết lại các từ điển đã biên dịch và chuyển bảng đổi tên trường cho `@intlayer/swc`, plugin này cập nhật các truy cập thuộc tính tương ứng trong mã.

> Dùng `withIntlayer` bất đồng bộ, không dùng `withIntlayerSync`. Bản đồng bộ không chạy pipeline phân tích, nên purge và minify không có tác dụng.

> Purge và minify chỉ chạy với `next build`, pipeline tối ưu bị tắt khi chạy `next dev`.

**Các phiên bản cũ (trước 9.2.1)** yêu cầu `@intlayer/babel` và một `babel.config.js` khai báo `intlayerPurgeBabelPlugin` và `intlayerMinifyBabelPlugin`. File đó không còn cần thiết và có thể xóa.

 </Tab>
 <Tab value="vite">

### Vite

Vite dùng `@intlayer/babel`, một dependency của `vite-intlayer`, nên không có plugin nào cần đăng ký. Việc viết lại import mặc định chạy ở bản build production. Purge và minify vẫn tắt cho đến khi bạn bật.

Bật purge và minify bằng cách đặt các cờ tương ứng trong `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // tối ưu dung lượng JSON bundle qua loại bỏ dư thừa rác
    minify: true, // đổi tên khóa thuộc tính trường sang phiên bản tên ảo thu nhỏ cực gọn
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (và bản Next.js có xài Babel truyền thống)

Cài `@intlayer/babel`:

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

Thêm cả bốn plugin vào `babel.config.js` theo đúng thứ tự:

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: chuyển nội dung hardcode vào từ điển (nếu compiler.enabled)
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: cắt xén, giảm thiểu code thừa nằm trên .intlayer/**/*.json
    //    (hành động này tự kết nối tham số cờ build.purge tại intlayer.config.ts)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: tái thiết lập danh mục biến thành kí tự ngắn dùng trên JSON + Mã gốc
    //    (hành động này tự kết nối tham số cờ build.minify tại intlayer.config.ts)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: Thay dạng cú pháp useIntlayer('key') → useDictionary(hash)
    //    Buộc nằm vị trí tận cùng bởi khi biên tập xong nó sẽ làm vô danh mã định danh key gốc.
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## Thông tin chi tiết về các Plugin

Tối ưu hóa build của Intlayer được chia thành nhiều plugin riêng, mỗi plugin một trách nhiệm. Hiểu từng plugin làm gì giúp tránh nhầm lẫn khi kết nối chúng.

### Các plugin của Babel (`@intlayer/babel`)

Chúng được dùng trực tiếp trong `babel.config.js` cho các thiết lập dựa trên Webpack (Next.js với Babel, CRA, Webpack tùy chỉnh, v.v.).

Bảng dưới đây liệt kê chúng theo đúng thứ tự pipeline (cùng thứ tự mà chúng phải xuất hiện trong `babel.config.js`):

| Plugin                        | Công dụng                                                                                                                             |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------ |
| `intlayerExtractBabelPlugin`  | Compiler: trích xuất nội dung hardcode trong component vào từ điển (chỉ khi đặt `compiler.enabled`)                                   |
| `intlayerPurgeBabelPlugin`    | Quét toàn bộ file nguồn, xóa **các trường nội dung không dùng** khỏi các file từ điển `.intlayer/**/*.json`                           |
| `intlayerMinifyBabelPlugin`   | **Đổi tên khóa trường nội dung** thành bí danh chữ cái ngắn (`title` → `a`) trong mã nguồn (lượt purge đổi tên chúng trong file JSON) |
| `intlayerOptimizeBabelPlugin` | Viết lại `useIntlayer('key')` → `useDictionary(hash)` và chèn `import` của từ điển tương ứng                                          |

> **Thứ tự plugin rất quan trọng.** Trong `babel.config.js`, plugin purge và minify phải đứng **trước** plugin optimize. Lượt optimize thay `useIntlayer('key')` bằng lời gọi `useDictionary(hash)` không còn khóa từ điển, thông tin mà purge và minify cần để xác định trường nào được dùng.

Mỗi plugin Babel có một options helper đọc `intlayer.config.ts` một lần khi nạp cấu hình và trả về các giá trị đã được phân giải:

| Options helper               | Dùng cùng với                 |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Các plugin của Vite (`vite-intlayer`)

Người dùng Vite **không bao giờ cấu hình chúng trực tiếp**. Chúng được nối tự động khi bạn gọi `intlayer()` trong `vite.config.ts`. Các cờ `build.purge` và `build.minify` trong `intlayer.config.ts` bật tắt hành vi tương ứng mà không cần đăng ký thêm plugin.

| Plugin Vite ngầm định | Tương đương chức năng                                                                             |
| :-------------------- | :------------------------------------------------------------------------------------------------ |
| Usage analyzer        | Giống lượt phân tích của `intlayerPurgeBabelPlugin`                                               |
| Dictionary prune      | Giống lượt ghi JSON của `intlayerPurgeBabelPlugin`                                                |
| Dictionary minify     | Giống lượt đổi tên JSON của `intlayerPurgeBabelPlugin`                                            |
| Babel transform       | Giống việc đổi tên trong mã nguồn của `intlayerMinifyBabelPlugin` + `intlayerOptimizeBabelPlugin` |

### Plugin SWC (`@intlayer/swc`)

Người dùng Next.js cũng **không bao giờ cấu hình những thứ này trực tiếp**. Từ **v9.2.1**, `withIntlayer()` trong `next.config.ts` chạy toàn bộ pipeline (purge, minify và viết lại import) chỉ dựa trên hai cờ `build.purge` và `build.minify`.

Công việc được chia làm hai, vì plugin SWC Wasm biến đổi từng file một và không truy cập được hệ thống file:

| Lượt xử lý                                 | Chạy ở đâu                       | Làm gì                                                                             |
| :----------------------------------------- | :------------------------------- | :--------------------------------------------------------------------------------- |
| Phân tích sử dụng + purge/minify JSON      | Node, bên trong `withIntlayer()` | Đọc mọi file nguồn của component, viết lại `.intlayer/**/*.json`, tạo bảng đổi tên |
| Viết lại mã nguồn (`content.title` → `.a`) | `@intlayer/swc` (Wasm)           | Áp bảng đổi tên vào các truy cập thuộc tính tương ứng trong mã                     |
| Viết lại import (`useIntlayer` → dict)     | `@intlayer/swc` (Wasm)           | Giống `intlayerOptimizeBabelPlugin`                                                |

Xác định trường _nào_ không dùng và mỗi trường nhận bí danh _gì_ cần trạng thái xuyên nhiều file và I/O, nên nửa đó chạy trong Node; plugin SWC chỉ nhận các bảng kết quả.

## Tùy chỉnh cấu hình (Configuration)

Bạn điều khiển cách Intlayer tối ưu bundle qua thuộc tính `build` trong `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.VIETNAMESE],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // Biến cải những cấu hình useIntlayer() trở thành gọi import kết nối file ở thì hiện thực hóa build
    // undefined = cấu hình chạy tự động (luôn on cho production mode), true = ép buộc mọi lúc, false = không cấp quyền kích hoạt.
    optimize: undefined,

    // Chuyển hóa và đặt bí danh ký tự siêu nhỏ cực ngắn cho biến và tham số đối tượng JSON trên môi trường source code thay thế tên quá rườm rà (ví dụ thay chữ title thành a).
    // Có ảnh hưởng trực tiếp dung lượng lưu trữ JSON cuối cùng; nhưng yêu cầu chạy optimize trước.
    minify: true,

    // Chỉ thị lệnh giúp bóc tách và phân hủy các biến bị thừa thãi (chưa bao giờ được lấy ra sử dụng lúc thiết kế) không thể tham gia bundle biên dịch để giảm payload.
    // Yêu cầu chạy optimize trước.
    purge: true,
  },
};

export default config;
```

> Trong đa số trường hợp, nên giữ giá trị mặc định (`undefined`) cho `optimize`.

> Xem tài liệu cấu hình để biết mọi tùy chọn: [Cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

- [Phần Cấu Hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

### Những Thông Tin Build Options Chi Tiết

| Thuộc tính     | Kiểu                  | Mặc định    | Mô tả                                                                                                                                                                                                       |
| :------------- | :-------------------- | :---------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined` | Bật lượt viết lại import. `undefined` = chỉ hoạt động ở bản build production. `false` cũng tắt purge và minify.                                                                                             |
| **`minify`**   | `boolean`             | `false`     | Đổi tên khóa trường nội dung trong các file JSON đã biên dịch thành bí danh chữ cái ngắn. Đồng thời viết lại các truy cập thuộc tính tương ứng trong mã nguồn. Không có tác dụng khi `optimize` là `false`. |
| **`purge`**    | `boolean`             | `false`     | Xóa khỏi file JSON đã biên dịch các trường nội dung không bao giờ được truy cập tĩnh. Không có tác dụng khi `optimize` là `false`.                                                                          |

### Chức năng rút gọn Minification (Cắt ngắn độ lớn định danh trường tham chiếu)

`build.minify` **không** minify bundle JavaScript, việc đó do bundler lo. Nó thu nhỏ các file từ điển JSON đã biên dịch bằng cách thay mỗi khóa trường do bạn định nghĩa bằng một bí danh chữ cái ngắn:

```
// Trình tự thông tin JSON chuẩn bị Minify
{ "title": "Xin chào", "subtitle": "Thế giới" }

// Biểu thức cho thấy trạng thái thực thi Minify đã xong
{ "a": "Xin chào", "b": "Thế giới" }
```

Việc đổi tên tương tự được áp dụng cho mọi truy cập thuộc tính trong mã nguồn, nên `content.title` thành `content.a` trong kết quả biên dịch. Hành vi lúc chạy giống hệt.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> Minify bị bỏ qua khi `optimize` là `false`. Khi `editor.enabled` là `true`, nó vẫn chạy nhưng không đổi tên trường: trình soạn thảo trực quan xác định chỉnh sửa theo `keyPath`, nên tên gốc phải được giữ.

> Trên Next.js, minify cũng bị bỏ qua khi `@intlayer/swc` chưa được cài hoặc không tải được (Next.js < 14.2, 15.0, 15.1). Plugin là phần viết lại các truy cập trong mã, nên đổi tên từ điển mà không có nó sẽ khiến mã đọc các trường không còn tồn tại.

> Minify cũng bị bỏ qua với từ điển tải qua `importMode: 'fetch'` vì JSON của chúng do API từ xa trả về với tên gốc; đổi tên khóa ở client sẽ phá vỡ hợp đồng giữa server và client.

### Hệ chức năng gạt bỏ rác Purging (xóa trắng các khóa thuộc tính trống hoặc dư)

`build.purge` phân tích những trường nội dung nào thực sự được truy cập trong mã nguồn và xóa mọi trường khác khỏi các file JSON đã biên dịch.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Ví dụ:** một từ điển có năm trường nhưng chỉ dùng hai:

```
// Trạng thái tệp rác trước Purge
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// Lúc quét xử lý dữ liệu và tiến hành cắt xén thì sau đó chỉ còn (nhờ ứng dụng lúc xài hàm truy suất chỉ đụng đến title với cả subtitle)
{ "title": "…", "subtitle": "…" }
```

> Purge bị bỏ qua khi `optimize` là `false`. Nó vẫn hoạt động khi `editor.enabled` là `true`: trường đã xóa không được component nào đọc, nên trình soạn thảo không bao giờ render nó. Trên Next.js, purge cũng bị bỏ qua khi không có `@intlayer/swc`. Các caller của compat adapter không tắt nó.

> Để an toàn, purge cũng bị bỏ qua khi không parse được một file nguồn, hoặc khi kết quả `useIntlayer` được gán vào biến rồi truyền đi theo cách phân tích tĩnh không theo dõi được (ví dụ spread vào object, truyền làm prop mà không destructure). Khi đó toàn bộ từ điển được giữ lại.

### Thiết lập Nạp (Import Mode)

Với nhiều trang và locale, JSON có thể chiếm phần lớn bundle. Tùy chọn `importMode` điều khiển cách tải từ điển.

### Tùy Chọn Global (Khu Cực Trọng Tâm)

Chế độ import có thể được định nghĩa toàn cục trong file `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // Tùy chọn này theo máy thường để dạng 'static' mặc định
  },
};

export default config;
```

### Chỉnh Lại Trên Mức Riêng Từng Thư Viện

Bạn có thể ghi đè chế độ import cho từng từ điển trong file `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}` của nó.

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // Hủy chế độ toàn cục và thiết lập đè cho duy nhất tệp này
  content: {
    // ...
  },
};

export default appContent;
```

| Thuộc tính       | Kiểu                               | Mặc định   | Mô tả                                       |
| :--------------- | :--------------------------------- | :--------- | :------------------------------------------ |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'` | Quyết định cách tải từ điển (xem bên dưới). |

`importMode` quyết định nội dung từ điển đến component bằng cách nào. Đặt toàn cục trong `dictionary` của `intlayer.config.ts`, hoặc theo từng từ điển trong file `.content` của nó.

### 1. Phân Lớp Phương Hướng Chế Độ Hoạt Động (Static Mode `default`)

Ở chế độ tĩnh, Intlayer thay `useIntlayer` bằng `useDictionary` và chèn từ điển trực tiếp vào bundle JavaScript.

- **Ưu điểm:** hiển thị tức thì (đồng bộ), không có request mạng thêm khi hydrate.
- **Nhược điểm:** bundle chứa bản dịch của **mọi** ngôn ngữ cho component đó.
- **Phù hợp nhất:** Single Page Application (SPA).

**Ví dụ mã sau biến đổi:**

```tsx
// Khu vực mã xài trong src/ code của bạn
const content = useIntlayer("my-key");

// Diễn họa một quá trình hoàn chỉnh khi chuyển đổi mã code ở mức độ Static
// Lưu ý mã minh họa mang tính demo không giống 100% mã chạy thiệt sau optimize
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      vi: "Tiêu đề của tôi",
    },
  },
});
```

### 2. Mô Thức Vận Hành Thông Minh Dựa Trên Tính Logic (Dynamic Mode)

Ở chế độ động, Intlayer thay `useIntlayer` bằng `useDictionaryDynamic`. Nó dùng `import()` (cơ chế kiểu Suspense) để lazy load riêng JSON của locale hiện tại.

- **Ưu điểm:** **tree shaking ở cấp locale.** Người xem bản tiếng Anh _chỉ_ tải từ điển tiếng Anh. Từ điển tiếng Pháp không bao giờ được tải.
- **Nhược điểm:** mỗi từ điển một request mạng khi hydrate (Vite gộp chúng theo phần của trang).
- **Phù hợp nhất:** khối văn bản lớn, bài viết, hoặc ứng dụng nhiều ngôn ngữ nơi dung lượng bundle là yếu tố then chốt.

**Ví dụ mã sau biến đổi:**

```tsx
// Phương Thức Nguyên Mẫu Khởi Điểm Do Bạn Coding
const content = useIntlayer("my-key");

// Minh Chứng Code Đã Xử Xong Ở Nền Biến Tướng (Dynamic Mode)
// Biểu Phác Để Giới Thiệu Chứ Thực Tế Form Máy Đã Generate Tối Ưu Còn Hay Hơn Nhiều Nữa
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    vi: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/vi.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> Trong bản build production, Intlayer bắt đầu tải sớm và chờ hoàn tất trước khi hiển thị trang, nên chế độ động render mà không hiện fallback tải. Ngoại lệ là Next.js 14, và Next.js 15 với Turbopack. Xem [Tối ưu tải](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/load_optimization.md).

> Với `importMode: 'dynamic'`, nếu 100 component trên cùng một trang dùng `useIntlayer`, trình duyệt sẽ gửi 100 request riêng. Để tránh chuỗi request này, hãy gộp nội dung vào ít file `.content` hơn (ví dụ mỗi phần trang một từ điển) thay vì mỗi component nhỏ một file. Bạn cũng có thể dùng nhiều file `.content` cùng khóa: Intlayer sẽ gộp chúng thành một từ điển.

### 3. Fetch Mode (Kéo Về Trực Tiếp Nguồn Code Chạy Tại Trình Web Server)

Hoạt động như chế độ động nhưng trước tiên thử lấy từ điển từ Live Content API của Intlayer. Nếu lời gọi thất bại hoặc nội dung không được đánh dấu để cập nhật trực tiếp, nó quay về dynamic import.

**Ví dụ mã sau biến đổi:**

```tsx
// Code Thuộc Phần Thao Tác Bên Phía Môi Trường Workspace Của Lập Trình Viên
const content = useIntlayer("my-key");

// Khái Lược Cho Trình Code Fetch Hoàn Chỉnh Về API Server (Mô Phỏng Trực Tiếp Fetch)
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    vi: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/vi"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> Xem thêm trong tài liệu Studio: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

> Chế độ fetch không purge hay đổi tên JSON do API từ xa trả về, JSON này giữ nguyên tên trường gốc.

### Đọc nội dung bên ngoài component

Để tối ưu nội dung được tải bởi các hàm phía client, hãy chuyển `getIntlayer("my-key", locale)` thành lời gọi async, `await getIntlayer("my-key", locale)`. Ở chế độ `dynamic` và `fetch`, khi đó chỉ nội dung cần thiết được tải.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getIntlayer.md#await-noi-dung)

## Tổng Đoán Nhanh: So Kè Tính Ưu Việt Của Loại Static Cùng Với Dynamic

| Đặc điểm                 | Chế độ Static                            | Chế độ Dynamic                       |
| :----------------------- | :--------------------------------------- | :----------------------------------- |
| **Dung lượng bundle JS** | Lớn hơn (gồm mọi ngôn ngữ của component) | Nhỏ nhất (chỉ mã, không có nội dung) |
| **Tải ban đầu**          | Tức thì (nội dung có sẵn trong bundle)   | Trễ nhẹ (tải JSON)                   |
| **Request mạng**         | 0 request thêm                           | 1 request cho mỗi khóa từ điển       |
| **Tree shaking**         | Cấp component                            | Cấp component + locale               |
| **Trường hợp phù hợp**   | Component UI, ứng dụng nhỏ               | Trang nhiều chữ, nhiều ngôn ngữ      |

## Phân tích bundle của bạn

Bundle analyzer vẽ treemap của mã đã biên dịch. Nó cho thấy file JSON nào nặng, thư viện nào chiếm nhiều chỗ nhất và nên tách mã ở đâu.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Bên dưới Vite là Rollup. `rollup-plugin-visualizer` tạo một file HTML tương tác cho thấy kích thước từng module trong đồ thị.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // Tự động mở báo cáo trong trình duyệt
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

Với dự án dùng App Router và Turbopack, Next.js có sẵn một analyzer thử nghiệm, không cần thêm dependency.

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

Nếu bạn build Next.js bằng Webpack, hãy dùng bundle analyzer chính thức, bật bằng một biến môi trường trong lúc build.

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // Cấu hình Next.js của bạn
});
```

**Cách dùng:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Webpack Tiêu Chuẩn

Với Create React App (đã eject), Angular hoặc thiết lập Webpack tùy chỉnh, hãy dùng `webpack-bundle-analyzer` tiêu chuẩn.

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để tree-shake các tệp JSON bản dịch?">

Bundler không thể loại bỏ khóa không dùng khỏi tệp JSON được đọc qua tra cứu bằng chuỗi. Thay vào đó, Intlayer hoạt động lúc build: nó thay mỗi lệnh gọi `useIntlayer('key')` bằng import của đúng từ điển đó, nên component bạn không import sẽ không mang theo nội dung. Đặt `build.purge: true` để loại cả các trường không dùng, và `dictionary.importMode: 'dynamic'` để tải từng locale một.

</Question>

<Question title="Tại sao các trường bản dịch không dùng vẫn còn trong bundle sau khi bật purge?">

Hãy chắc chắn bạn đang xem bản build production và `build.optimize` không phải `false`. Trên Next.js, cài `@intlayer/swc` và dùng `withIntlayer`, không phải `withIntlayerSync`. Purge cũng giữ lại toàn bộ từ điển khi không parse được một tệp nguồn, hoặc khi kết quả `useIntlayer` được truyền đi theo cách mà phân tích tĩnh không theo dõi được, chẳng hạn spread vào một object.

</Question>

<Question title="Làm sao kiểm tra bundle có chứa bản dịch không cần thiết?">

Build cho production, rồi mở một bundle analyzer: `rollup-plugin-visualizer` cho Vite, `next experimental-analyze` cho Turbopack, hoặc `@next/bundle-analyzer` và `webpack-bundle-analyzer` cho Webpack. Sau đó tìm trong các chunk mà một trang tải một câu của trang khác, và một bản dịch ở ngôn ngữ khác. Nếu tìm thấy một trong hai thì nội dung đang bị rò rỉ.

</Question>

</FAQ>
