---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: Plugin ESLint | Quy tắc Lint cho Intlayer
description: "Phát hiện văn bản cố định, lệnh gọi động mà trình biên dịch Intlayer không tối ưu được và nội dung không dùng bằng eslint-plugin-intlayer, cho ESLint và oxlint."
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - Linting
  - i18n
  - Quốc tế hóa
  - no-raw-text
  - Chuỗi văn bản hardcoded
  - Bản dịch không sử dụng
  - Nội dung thừa
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access báo cáo cả các trường lồng nhau và gợi ý select(). Thêm quy tắc no-direct-database-import"
  - version: 9.8.5
    date: 2026-11-22
    changes: "Thêm quy tắc no-node-as-string"
  - version: 9.3.1
    date: 2026-08-12
    changes: "Lịch sử khởi tạo"
author: aymericzip
---

# Plugin ESLint x OXLint

`eslint-plugin-intlayer` giúp bắt các lỗi i18n mà TypeScript không thể phát hiện:

1. **Văn bản hardcode** chưa từng được đưa vào từ điển.
2. **Các lệnh gọi động** vượt qua kiểm tra kiểu và thực thi được, nhưng trình biên dịch Intlayer không thể tối ưu hóa.
3. **Nội dung được dùng như chuỗi** mà không có `.value`, làm hỏng kiểu khi bật trình chỉnh sửa trực quan.
4. **Nội dung thừa (Dead content)**: các từ điển và trường không có bất kỳ phần nào trong dự án đọc (tùy chọn kích hoạt).

Các khóa từ điển không xác định, đường dẫn trường không xác định và ngôn ngữ còn thiếu vốn đã là các lỗi biên dịch, vì vậy plugin sẽ không lặp lại chúng.

## Cài đặt

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

Yêu cầu ESLint 9 trở lên (flat config). ESLint 10 được hỗ trợ. `bun lint` yêu cầu Bun 1.5 trở lên.

## Cách sử dụng

Plugin hoạt động trên ESLint, [oxlint](https://oxc.rs) và [`bun lint`](https://bun.com/docs/lint), cùng quy tắc, cùng tùy chọn.

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Hoặc trải một cấu hình và tự đặt mức độ nghiêm trọng:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

Hai lưu ý: hỗ trợ plugin JS của oxlint vẫn đang ở giai đoạn alpha và oxlint không hỗ trợ trình phân tích cú pháp tùy chỉnh, vì vậy các tệp `.vue`, `.svelte`, `.astro` và template Angular không được lint tại đó. Hãy chạy oxlint trên các tệp JS/TS/JSX của bạn và giữ lại ESLint cho phần còn lại.

`no-unused-content` được cố tình lược bỏ ở trên: nó cần thư mục làm việc và đường dẫn tệp được lint từ ngữ cảnh quy tắc, điều mà cầu nối plugin JS alpha chưa đảm bảo. Hãy chạy quy tắc này dưới ESLint hoặc `bun lint`.

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint` đọc cùng một `.oxlintrc.json` với oxlint. Mọi quy tắc đều chạy ở đó, kể cả `no-unused-content`:

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

Nếu dự án của bạn đã có `eslint.config.mjs`, `bun lint` chạy nguyên trạng, kể cả parser, nên các tệp được đọc bởi parser tùy chỉnh (`.vue` với `vue-eslint-parser`, …) cũng được lint. Xem [Frameworks](#frameworks). Khi có cả hai tệp, hãy chọn một bằng `--flavor=eslint` hoặc `--flavor=oxlint`.

Nếu `package.json` có script `lint`, `bun lint` sẽ chạy script đó thay thế. Hãy đặt script thành `bun lint`, hoặc truyền `--no-script`.

  </Tab>
</Tabs>

### Cấu hình (Configs)

| Cấu hình        | `no-raw-text`             | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | ------------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                      | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ chuỗi ngoài JSX) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                       | error                   | error                     | error                       | off                 | off                      | off                 |

`recommended` cố ý giữ `no-raw-text` ở mức `warn`: việc áp dụng quy tắc này vào một codebase hiện có sẽ hiển thị tất cả các chuỗi chưa được dịch cùng một lúc, điều này không nên làm gián đoạn bản build của bạn ngay từ ngày đầu tiên.

`enforce-adapter-import` bị tắt theo mặc định, hãy bật rõ ràng nếu bạn muốn.

`no-unused-content` bị tắt trong mọi cấu hình, bao gồm cả `strict`. Đây là quy tắc duy nhất đọc cấu hình Intlayer của bạn và duyệt qua các tệp nguồn từ đĩa, vì vậy việc bật nó nên là một lựa chọn có chủ đích thay vì được thiết lập sẵn tự động.

## Các quy tắc

### `no-raw-text`

Báo cáo văn bản hiển thị cho người dùng không được khai báo trong từ điển. Quy tắc sử dụng cơ chế phát hiện giống như `intlayer extract`, do đó tên thương hiệu, lớp CSS và định danh kỹ thuật sẽ bị bỏ qua.

```jsx
// ✗ Bị báo cáo
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ Hợp lệ
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

Các tệp khai báo nội dung (`*.content.ts`, …) được bỏ qua.

Để sửa toàn bộ tệp cùng lúc, hãy chạy `npx intlayer extract` và để trình biên dịch chuyển các chuỗi vào từ điển giúp bạn.

**Tùy chọn**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // Các thuộc tính có giá trị là văn bản hiển thị cho người dùng.
      // Mặc định: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // Các phần tử có nội dung không bao giờ là văn bản hiển thị cho người dùng.
      // Mặc định: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // Biểu thức chính quy cho văn bản không bao giờ bị báo cáo.
      ignorePatterns: ["^Powered by"],

      // Báo cáo cả chuỗi ký tự bên ngoài mã markup. Mặc định: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

Yêu cầu khóa từ điển phải là một chuỗi ký tự cố định (string literal).

Trình biên dịch chỉ có thể tải trước từ điển khi có thể đọc trực tiếp khóa tại vị trí gọi. Với một khóa được tính toán động, nó sẽ âm thầm bỏ qua việc tối ưu hóa và đóng gói tất cả từ điển thay thế.

```typescript
// ✗ Bị báo cáo
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ Biến vẫn không phải là một chuỗi cố định
const key = "home";
useIntlayer(key);

// ✓ Hợp lệ
useIntlayer("home");
getTranslations({ namespace: "home" });
```

Điều này áp dụng cho `useIntlayer`, `getIntlayer` và mọi adapter tương thích (`useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>`, …).

### `no-dynamic-field-access`

Yêu cầu trường bạn đọc từ từ điển phải được xác định tĩnh.

Trình biên dịch không thể biết một truy cập động đọc key nào, nên nó giữ lại toàn bộ nhánh trong bundle và không minify các key của nhánh đó. Truy cập này bị báo cáo ở mọi độ sâu.

```typescript
// ✗ Bị báo cáo
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ Hợp lệ
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions` được khai báo bằng select()
t("hero.title");
```

Để đọc nội dung theo một giá trị runtime, hãy khai báo trường bằng [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/select.md) rồi gọi nó:

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

Yêu cầu `.value` khi nội dung được dùng như chuỗi. Có thể tự động sửa.

Với `editor.enabled: true`, mỗi trường do `useIntlayer` / `getIntlayer` trả về là một node có thể render (`ReactNode`, `JSX.Element`, `VNode`…), không phải chuỗi, nên các dạng bên dưới không còn qua được kiểm tra kiểu. `.value` chứa chuỗi ở cả hai chế độ.

```tsx
const content = useIntlayer("home");

// ✗ Bị báo cáo
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ Hợp lệ
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // render như một node
<Card title={content.title} />; // props của component có thể nhận node
html`<h1>${content.title}</h1>`; // tagged template (Lit) nhận node
```

Đồng thời bỏ `.value` khỏi child JSX: `<h1>{content.title.value}</h1>` trở thành `<h1>{content.title}</h1>`, để trình chỉnh sửa trực quan có thể chọn văn bản. Áp dụng cho React, Next.js, Preact, Solid và React Native.

Hỗ trợ React, Next.js, Preact, Solid, React Native, Vue (script và binding `:attr`), Svelte (script và các lần đọc `$content` trong markup), Angular (`content().title`), Lit, vanilla và Astro. `getIntlayer` từ `intlayer` và các adapter phía server trả về chuỗi thường nên không được kiểm tra.

### `no-direct-database-import`

Báo lỗi khi import một query hoặc mutation từ file `.db` của nó. Trong bundle phía client, import này thất bại với `SERVER_ONLY` và có thể đưa mã máy chủ lên client. Hãy gọi hàm qua `key` của nó, được import từ `@intlayer/db`, kể cả trên máy chủ. Được phép import kiểu.

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

Ưu tiên adapter tương thích `@intlayer/*` hơn gói gốc. Gói gốc chỉ phân giải thành Intlayer khi alias của bundler được cấu hình; adapter luôn luôn thực hiện được. Có thể tự động sửa bằng `--fix`.

```typescript
// ✗ Bị báo cáo
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ Hợp lệ
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**Tắt theo mặc định.** Báo cáo nội dung không có bất kỳ phần nào trong dự án đọc, cùng với các khóa từ điển được khai báo ở nhiều nơi.

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ Bị báo cáo nếu không có nơi nào trong dự án yêu cầu "home"
  content: {
    title: t({ vi: "Tiêu đề", en: "Title" }),

    // ✗ Bị báo cáo nếu không có nơi nào đọc `hero`
    hero: {
      subtitle: t({ vi: "Phụ đề", en: "Subtitle" }),
    },
  },
};
```

Khác với các rule khác, rule này không thể kết luận chỉ từ file đang xử lý: một trường chỉ không được dùng khi xét trên toàn bộ dự án. Ở khai báo nội dung đầu tiên trong một lần chạy lint, nó tải cấu hình Intlayer của bạn, glob các file nguồn mà cấu hình đó khai báo (`build.traversePattern`, các glob `code` của content rules), và chạy cùng bộ phân tích sử dụng đứng sau `@intlayer/lsp` và gạch ngang "unused" trong extension VS Code. Kết quả được cache trong `cacheTtl` mili giây, nên việc quét diễn ra một lần mỗi lần chạy, không phải cho từng file.

**Tùy chọn**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // Báo cáo các khóa từ điển không có nơi nào tham chiếu. Mặc định: true
      reportUnusedDictionaries: true,

      // Báo cáo các trường nội dung không có nơi nào đọc. Mặc định: true
      reportUnusedFields: true,

      // Báo cáo các khóa được khai báo ở nhiều nơi. Mặc định: true
      reportDuplicateKeys: true,

      // Biểu thức chính quy cho đường dẫn trường không bao giờ bị báo cáo.
      ignoreFields: ["^meta"],

      // Thư mục gốc của dự án bắt đầu quét. Mặc định: thư mục làm việc của ESLint
      baseDir: process.cwd(),

      // Thời gian một lần quét dự án được tái sử dụng, tính bằng ms. Mặc định: 30000
      cacheTtl: 30000,
    },
  ],
}
```

Giảm `cacheTtl` khi bạn lint từ một editor server hoạt động lâu dài và muốn các chỉnh sửa hiển thị sớm hơn; thiết lập `baseDir` khi một lần chạy lint trải rộng trên nhiều dự án Intlayer trong monorepo.

> **Thiên về sự an toàn (ít báo sai).** Một cảnh báo sai ở đây có thể dẫn đến việc xóa một bản dịch, vì vậy sẽ không có gì được báo cáo khi từ điển được sử dụng theo cách mà bộ phân tích không thể theo dõi: đối tượng nội dung được truyền nguyên vẹn, hàm dịch được liên kết từ đó (`const t = useTranslations("home")`), khai báo được truy cập qua import trực tiếp (`useDictionary(myDictionary)`), lệnh `nest()` từ từ điển khác, hoặc danh sách trường bị làm mờ bởi toán tử spread. Các component đơn tệp (`.vue`, `.svelte`, `.astro`) được tính là sử dụng mọi trường của từ điển mà chúng đề cập, vì các khối script của chúng không được phân tích cú pháp tại đây.

`reportDuplicateKeys` đọc các từ điển chưa hợp nhất mà bản build ghi dưới thư mục `.intlayer/`, do đó nó giữ im lặng cho đến khi dự án được build ít nhất một lần. Hai khai báo có chung một khóa sẽ được hợp nhất, đây là một mẫu hợp lệ, báo cáo tồn tại vì một trường được định nghĩa ở cả hai bên sẽ âm thầm chỉ giữ lại một trong hai giá trị.

Bộ phân tích được nạp từ `@intlayer/lsp`, phát hành dưới dạng ESM. Do đó quy tắc cần một phiên bản Node có thể `require()` module ES, Node 20.19+ hoặc 22.12+. Trên các phiên bản cũ hơn, nó sẽ không báo cáo gì thay vì làm hỏng lần chạy lint.

## Frameworks

Mọi quy tắc đều hoạt động trên tất cả các tích hợp của Intlayer, bao gồm bên trong template của Vue, Svelte và Angular. Bạn chỉ cần chỉ định cho ESLint parser nào xử lý từng loại tệp.

| Framework                 | Tệp               | Parser                            |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Template Angular          | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

Chỉ cài đặt các parser mà dự án của bạn cần.

> **Hạn chế đã biết.** Trong template của Vue và Angular, một biểu thức như `{{ content[key] }}` sẽ không được kiểm tra bởi `no-dynamic-field-access`. Các truy cập động được viết trong khối script vẫn được phát hiện bình thường.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để phát hiện chuỗi hardcode trong React hoặc Vue bằng ESLint?">

Cài `eslint-plugin-intlayer` và spread flat config được khuyến nghị của nó. Rule `intlayer/no-raw-text` khi đó báo văn bản viết trực tiếp trong markup và trong thuộc tính như `placeholder` hoặc `alt`:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Với tệp `.vue`, đặt thêm `vue-eslint-parser` như trong [Frameworks](#frameworks).

</Question>

<Question title="Làm thế nào để tìm khóa bản dịch không dùng bằng ESLint?">

Bật `intlayer/no-unused-content`, rule này không preset nào bật sẵn:

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

Nó báo các từ điển và trường mà không tệp nào trong dự án đọc. Kiểm tra từng báo cáo trước khi xóa, nhất là khi code của bạn ghép khóa hoặc đọc nội dung theo cách mà quét tĩnh không theo dõi được.

</Question>

<Question title="Tại sao `intlayer/no-unused-content` không báo gì?">

Kiểm tra phiên bản Node.js trước: rule cần 20.19+ hoặc 22.12+ và im lặng trên bản cũ hơn. Nó cũng bỏ qua từ điển mà nó không theo dõi được cách sử dụng, ví dụ khi bạn truyền cả object nội dung vào hàm khác. Khóa trùng lặp chỉ xuất hiện sau khi bạn đã build dự án một lần.

</Question>

</FAQ>
