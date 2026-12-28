---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "Content rules: nơi Intlayer đọc và ghi bản dịch của bạn"
description: "Cấu hình nơi chứa nội dung bằng content rules: file .content, file thông điệp next-intl, i18next, vue-i18n, react-intl hoặc Lingui, đích trích xuất và đích AI fill."
keywords:
  - Content rules
  - Cấu hình
  - File thông điệp
  - next-intl
  - i18next
  - Lingui
  - Compiler
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "`content` của một rule có thể đổi phần mở rộng `.content`, chẳng hạn thành `.i18n.ts`. Thêm `exclude` vào các rule, thay thế `system.excludedPath`; rule chính xác nhất quyết định những gì bị loại trừ. `code` chỉ định code nằm ngoài dự án hoặc trong một package, thay thế `system.codeDir`. Thêm content rules thay thế `content.contentDir`, `compiler.output`, `dictionary.fill` và các plugin sync"
author: aymericzip
---

# Content rules

Trường `content` trong `intlayer.config.ts` cho Intlayer biết nội dung của bạn ở đâu. Nó thay thế `content.contentDir`, `compiler.output`, `dictionary.fill` và các plugin `syncJSON` / `syncPO` của v9.

Mỗi rule trả lời tối đa ba câu hỏi:

- **`code`**: rule áp dụng cho component nào, khi [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) hoặc `intlayer extract` trích xuất string từ chúng?
- **`content`**: nội dung của các component đó ở đâu, hoặc cần đọc file nào?
- **`fill`**: bản dịch AI được ghi vào đâu?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="Các file JSON i18n của bạn, được AI kiểm tra và điền" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Mục lục

<TOC/>

## Có thể bạn không cần rule nào

Không có `content`, Intlayer đọc tất cả file `.content.*` của dự án (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…) và compiler ghi `./{{fileName}}.content.ts` cạnh mỗi component (`.content.js` trong dự án không dùng TypeScript).

File `.content.*` được đọc dù bạn thêm rule nào, trừ khi một rule [đổi phần mở rộng của chúng](#đoi-phan-mo-rong) hoặc [giới hạn nơi tìm chúng](#cong-thuc). `node_modules`, output build (`dist`, `build`, `.next`…) và các file test mặc định bị loại trừ.

## Thêm một design system

Để dùng các component của một design system nằm ngoài dự án, hãy thêm một rule chỉ ra code của nó. Phần còn lại của dự án vẫn giữ hành vi mặc định.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

Các file `.content` cạnh component của design system cũng được đọc, và compiler trích xuất nội dung của chúng ngay cạnh. Một package đã cài đặt hoạt động tương tự: `{ code: "@my-org/design-system/dist/**" }`. Các file `.content` đã biên dịch vào `dist` hoặc `node_modules` không được đọc, nên không có dictionary nào bị khai báo hai lần.

## Đổi phần mở rộng

Đặt tên các file nội dung là `.i18n.ts` thay vì `.content.ts` bằng một rule bao phủ toàn bộ dự án:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

Rule này thay thế hành vi mặc định: mọi file `.i18n.*` đều được đọc (`.i18n.ts`, `.i18n.json`, `.i18n.md`…), compiler ghi các file `.i18n.ts`, và các file `.content.*` không còn được đọc. Hãy đổi tên các file hiện có khi bạn thêm rule.

Với một `code` hẹp hơn, chẳng hạn `src/shop/**`, các file `.i18n.*` của thư mục đó được đọc bổ sung cho các file `.content.*` của dự án.

Một rule có đường dẫn kết thúc bằng `.json` hoặc `.po` mô tả các file message, bất kể phần đứng trước phần mở rộng là gì, ngoại trừ `.content.json`, vẫn là file nội dung: `./{{key}}.i18n.json` chỉ chứa message. Viết `./{{fileName}}.i18n.{{format}}` để để ngỏ định dạng.

## Loại trừ file

`exclude` liệt kê các đường dẫn mà một rule loại trừ, cho code và nội dung của nó. Khi không có, danh sách mặc định được áp dụng.

```ts fileName="intlayer.config.ts"
content: [
  // Phần còn lại của dự án
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // Design system giữ danh sách mặc định
  { code: "../../packages/design-system/src/**" },
],
```

- Đặt `exclude` sẽ thay thế danh sách mặc định của rule đó.
- Các rule không có `code` quy định những gì phần còn lại của dự án loại trừ.
- Giống `.gitignore`, một tên (`generated`) áp dụng ở mọi độ sâu, một đường dẫn (`src/legacy/**`) bắt đầu từ thư mục gốc dự án.
- Thư mục mà một glob `code` hoặc `content` bắt đầu được đọc ngay cả khi nằm trong thư mục bị loại trừ (`node_modules/@my-org/ui`). Các loại trừ áp dụng bên dưới nó.
- Khi nhiều rule khớp với một file, rule chính xác nhất được áp dụng và `exclude` của nó quyết định. Một rule rộng hơn, hoặc phần còn lại của dự án, không bao giờ lấy lại file mà rule đó đã loại trừ.
- Để xử lý riêng một thư mục, hãy cho nó một rule riêng: với `{ code: "src/**", exclude: ["src/admin"] }`, thêm `{ code: "src/admin/public/**" }` sẽ đưa thư mục đó trở lại.
- `code` không chấp nhận pattern `!`: hãy liệt kê các đường dẫn đó trong `exclude`.

## Các dạng được chấp nhận

| Bạn viết                  | Intlayer đọc          |
| ------------------------- | --------------------- |
| không có gì               | hành vi mặc định      |
| `{ format: 'next-intl' }` | một rule              |
| `[{ … }, { … }]`          | nhiều rule            |
| `[]`                      | chỉ file `.content.*` |

`content` của một dự án thay thế phần tương ứng trong [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md) của nó. Để mở rộng, import preset và spread mảng của nó.

## Các trường của rule

| Trường      | Mô tả                                                                                                                                  | Mặc định                          |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `code`      | Glob (hoặc danh sách glob) của các component mà nội dung trích xuất tuân theo rule này. Có thể nằm ngoài dự án hoặc trong một package. | không có: rule chỉ được đọc       |
| `content`   | Đường dẫn hoặc glob của nội dung.                                                                                                      | quy ước `format`                  |
| `fill`      | Nơi bản dịch AI được ghi. `false` tắt fill cho rule hoặc cho một locale.                                                               | `content`, hoặc cùng file         |
| `key`       | Dictionary key, ví dụ `` ({ key }) => `shop-${key}` `` hoặc `'common'`.                                                                | theo tên component                |
| `format`    | Thư viện mà file được ghi cho: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`.                    | `intlayer`                        |
| `locale`    | Locale của một file có đường dẫn không chứa `{{locale}}`.                                                                              | `defaultLocale`                   |
| `readOnly`  | Không bao giờ ghi lại các file này. Khi đó bản dịch cần một đường dẫn `fill`.                                                          | `false`                           |
| `priority`  | Thứ tự hợp nhất khi nhiều nguồn khai báo cùng một key.                                                                                 | `0`                               |
| `name`      | Tên nguồn trong log và trong Studio.                                                                                                   | `content source 1`: vị trí của nó |
| `splitKeys` | Mỗi key cấp cao nhất của file có phải là một dictionary riêng hay không. `'key-prefix'` tách id Lingui theo phân đoạn đầu tiên.        | quy ước `format`                  |
| `exclude`   | Các đường dẫn bị loại khỏi code và nội dung của rule. Đặt giá trị sẽ thay thế danh sách mặc định.                                      | `node_modules`, build, test       |

## Đường dẫn và biến

Đường dẫn là một hàm hoặc một template `{{variable}}`. Cả hai tương đương. Trong TypeScript, nên dùng hàm: các biến có type.

<Tabs>
  <Tab label="Hàm (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="Template (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

Giá trị cho `src/pages/home/HeroBanner.tsx`:

| Biến                 | Giá trị          | Trong `key` |
| -------------------- | ---------------- | ----------- |
| `componentName`      | `HeroBanner`     | có          |
| `fileName`           | `heroBanner`     | có          |
| `key`                | `hero-banner`    | có          |
| `componentDirPath`   | `src/pages/home` | có          |
| `componentFileName`  | `HeroBanner`     | có          |
| `componentExtension` | `.tsx`           | có          |
| `componentFormat`    | `ts`             | có          |
| `locale`             | `fr`             | không       |
| `extension`          | `.content.ts`    | không       |
| `format`             | `ts`             | không       |

Với `format: 'i18next'`, template cũng chấp nhận `{{lng}}` và `{{ns}}`.

Đường dẫn bắt đầu từ đâu:

| Đường dẫn bắt đầu bằng | Rule có `code`        | Rule không có `code` |
| ---------------------- | --------------------- | -------------------- |
| `./`, `../`            | thư mục của component | thư mục gốc dự án    |
| `/` hoặc không có gì   | thư mục gốc dự án     | thư mục gốc dự án    |

Hàm đường dẫn của file thông điệp chỉ nên nội suy các biến của nó: Intlayer đọc ngược key từ đường dẫn file.

## Khi các rule chồng lấn

Thứ tự của các rule không quan trọng: rule chính xác nhất được áp dụng. Intlayer so sánh lần lượt số phân đoạn literal, số ký tự literal, rồi đến số `**` và wildcard ít nhất.

| File                      | Rule                                                  | Áp dụng                   |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

Khi hai rule chính xác ngang nhau, rule cuối cùng được áp dụng và Intlayer hiển thị cảnh báo. Để xem rule nào áp dụng cho một file và vì sao:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Định dạng

`format` quyết định cú pháp thông điệp, cách file được tách thành dictionary, và đường dẫn mặc định:

| `format`                  | Cú pháp          | Một dictionary là                                                                   | `content` mặc định                     |
| ------------------------- | ---------------- | ----------------------------------------------------------------------------------- | -------------------------------------- |
| không có, `.content.*`    | intlayer         | một file                                                                            | `./{{fileName}}.content.ts`            |
| `next-intl` (và use-intl) | ICU              | một key cấp cao nhất                                                                | `/messages/{{locale}}.json`            |
| `react-intl`              | ICU              | phân đoạn đầu tiên của id                                                           | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-) | i18next          | một file (namespace)                                                                | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (và Nuxt)      | vue-i18n         | một file với `{{key}}`, nếu không thì một key cấp cao nhất                          | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                  | ICU hoặc gettext | toàn bộ catalog                                                                     | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`               | ICU, gettext     | một file với `{{key}}`, nếu không thì một key cấp cao nhất (`icu`) hoặc file (`po`) | không có: đặt `content`                |

Định dạng mang tên một thư viện là một hợp đồng: thư viện đọc các file do Intlayer ghi mà không cần Intlayer, bản dịch bị thiếu vẫn thiếu để fallback của thư viện được áp dụng, và không có metadata nào của Intlayer được thêm vào.

File message cũng có thể viết bằng TypeScript hoặc JavaScript, dưới dạng default export hoặc một object duy nhất được export:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer chỉnh sửa các message viết trong file và giữ nguyên phần còn lại của code: import, type, `as const`, comment. Đường dẫn phải chứa locale, hoặc rule phải đặt `locale`. Các message mà file import hoặc tính toán vẫn được đọc, nhưng thay đổi chúng là lỗi: hãy trỏ rule đến các file chứa chúng, chẳng hạn `/messages/${locale}/${key}.ts`, trong đó mọi `index.ts` đều được bỏ qua.

Nội dung mà thư viện không đọc được sẽ gây lỗi và không bao giờ được ghi gần đúng. Intlayer chỉ ra dictionary, trường và một phương án thay thế. Đã kiểm chứng với chính từng thư viện:

| Nội dung                             | ICU (next-intl, react-intl) | Lingui                  | vue-i18n | i18next |
| ------------------------------------ | --------------------------- | ----------------------- | -------- | ------- |
| văn bản, `insert()`, `md()`          | có                          | có                      | có       | có      |
| `html()` có thẻ                      | có (rich text)              | có (raw, cho `<Trans>`) | có       | có      |
| `html()` có thuộc tính               | không                       | có                      | có       | có      |
| `plural()` trên `count`              | có                          | có                      | có       | có      |
| `plural()` có `#` literal            | có                          | không                   | có       | có      |
| `plural()` trên biến khác            | có                          | có                      | có       | không   |
| `enu()` với số chính xác             | có                          | có                      | có       | không   |
| `enu()` với khoảng (`<=3`), `cond()` | không                       | không                   | không    | không   |
| `gender()`, `select()`               | có                          | có                      | không    | có      |
| `nest()` một trường                  | không                       | không                   | không    | có      |
| văn bản quanh `plural()` (mảng)      | có                          | có                      | không    | không   |
| số, boolean                          | không                       | không                   | không    | có      |

Văn bản trích xuất được escape theo cú pháp đích (`{`, `}`, `'`, `<` trong ICU, `{`, `}`, `@`, `|` trong vue-i18n). i18next không có escape cho `{{` và `$t(`: việc trích xuất dừng ở đó và đề xuất comment `intlayer-ignore-next-line`.

## Công thức

<Tabs>
  <Tab label="Thư viện hiện có">

Giữ nguyên các file thông điệp của thư viện. Đường dẫn mặc định của định dạng được áp dụng:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="Đường dẫn tùy chỉnh">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

`loadPath` của i18next là một URL: `/locales/…` thường là file `/public/locales/…`.

  </Tab>
  <Tab label="Migration dần dần">

Các file hiện có được giữ lại, code mới chuyển sang file `.content`:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="Trích xuất vào next-intl">

Compiler ghi mỗi component thành một key của `messages/{{locale}}.json`:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

Các trường hợp khác:

```ts
// Một JSON cho mỗi khu vực, vẫn một dictionary cho mỗi component trong bundle
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Lingui có trích xuất, tách theo phân đoạn đầu tiên của id
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// Một JSON cho mỗi locale cạnh mỗi component
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Nguồn chỉ đọc, bản dịch được ghi ở nơi khác
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// Giới hạn nơi tìm file .content (`contentDir` của v9)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## Nơi nội dung được ghi

Mọi công cụ ghi (compiler, `intlayer extract`, `intlayer fill`, `intlayer pull`, trình soạn thảo trực quan và extension VS Code) đều tuân theo cùng các quy tắc:

- một key hiện có được ghi lại vào file khai báo nó;
- một key mới trích xuất từ component được ghi vào `content` của rule chính xác nhất;
- bản dịch được ghi vào `fill` của file `.content`, rồi `fill` của rule, rồi `content` nếu nó phụ thuộc vào `{{locale}}`, nếu không thì vào cùng file.

File giữ nguyên thứ tự key, cấu trúc phẳng hoặc lồng nhau, thụt lề, `$schema` và comment. Trong file dùng chung, chỉ các key thay đổi được ghi lại.

## Migration từ v9

Nâng cấp package và migrate cấu hình TypeScript, JavaScript hoặc JSON bằng một lệnh:

```bash
npx intlayer@latest upgrade
```

Nếu các package của bạn đã ở v10, `npx intlayer config migrate` chỉ migrate cấu hình. Cấu hình không có `content` không cần rule nào: tất cả file `.content.*` được đọc theo mặc định.

| v9                               | v10                                                |
| -------------------------------- | -------------------------------------------------- |
| `content.contentDir`             | rule không có `code`, có glob                      |
| `content.fileExtensions`         | đã xóa: tất cả phần mở rộng đều được đọc           |
| `content.codeDir`                | một rule có `code`, như `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | `exclude` của các rule                             |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`               |
| `compiler.output`                | `{ code: '**/*', content }`                        |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``            |
| `compiler.noMetadata`            | đã xóa: file thông điệp không chứa metadata        |
| `dictionary.fill`                | `fill` của rule                                    |
| `syncJSON({ source, format })`   | `{ content, format }`                              |
| `syncPO({ source })`             | `{ content }` với đường dẫn `.po`                  |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                      |
| `location` của plugin            | `name`                                             |

Các plugin sync vẫn hoạt động trong v10, kèm cảnh báo, và sẽ bị xóa trong một phiên bản sau. Xem [ghi chú phát hành v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/releases/v10.md).

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Intlayer compiler có ghi được chuỗi trích xuất vào tệp JSON của next-intl hoặc i18next không?">

Có. Thêm một content rule với glob `code` và `format` của thư viện, như `content: { code: "src/**/*.tsx", format: "next-intl" }`. Compiler và `intlayer extract` khi đó ghi chuỗi của các component này vào tệp message của thư viện, thư viện vẫn đọc được chúng mà không cần Intlayer. Nếu không có glob `code`, sẽ không có gì được trích xuất vào đó.

</Question>

<Question title="Làm thế nào để Intlayer không quét stories hoặc thư mục legacy?">

Liệt kê chúng trong trường `exclude` của một rule. Đặt `exclude` sẽ thay thế danh sách mặc định, nên hãy lặp lại những mặc định bạn vẫn cần, như `node_modules`, các thư mục build và tệp test:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="Tại sao các tệp .content.ts bị bỏ qua sau khi tôi thêm content rule?">

Một rule bao phủ toàn dự án và dùng phần mở rộng khác, như `./${componentName}.i18n.ts` với `code: "**/*"`, sẽ thay thế hành vi mặc định, nên các tệp `.content.*` không còn được đọc. Hãy đổi tên chúng, hoặc thu hẹp glob `code` vào một thư mục. Kiểm tra cả `exclude` trong các rule, và chạy `npx intlayer config explain <file>` để xem rule nào áp dụng.

</Question>

</FAQ>

## Liên quan

- [Cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/autoFill.md)
- [Compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat)
