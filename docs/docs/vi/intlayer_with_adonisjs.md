---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "AdonisJS i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn"
description: "Thiết lập Intlayer trong AdonisJS: nhận diện locale theo từng request bằng middleware, dịch phản hồi API và view, giữ nội dung có kiểu."
keywords:
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - AdonisJS
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - adonisjs
applicationTemplate: https://github.com/aymericzip/intlayer-adonis-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Dùng content rules thay vì `contentDir` và `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Cập nhật cách sử dụng API useIntlayer của Solid sang truy cập thuộc tính trực tiếp"
  - version: 8.0.0
    date: 2025-12-30
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Dịch website backend AdonisJS của bạn bằng Intlayer

`adonis-intlayer` là middleware quốc tế hóa (i18n) cho AdonisJS. Middleware bản địa hóa phản hồi backend theo tùy chọn của client.

## Các trường hợp sử dụng thực tế

- **Hiển thị lỗi backend bằng ngôn ngữ của người dùng**: Thông báo lỗi bằng tiếng mẹ đẻ của người dùng dễ hiểu hơn và bớt gây khó chịu, nhất là các thông báo động hiển thị trong toast hoặc modal ở front-end.

- **Truy xuất nội dung đa ngôn ngữ**: Cung cấp nội dung cơ sở dữ liệu bằng nhiều ngôn ngữ, chẳng hạn mô tả sản phẩm và bài viết của trang thương mại điện tử hoặc CMS.

- **Gửi email đa ngôn ngữ**: Email giao dịch, chiến dịch marketing và thông báo bằng ngôn ngữ của người nhận giúp tăng mức độ tương tác và hiệu quả.

- **Thông báo push đa ngôn ngữ**: Trên di động, thông báo đẩy bằng ngôn ngữ người dùng ưa thích phù hợp hơn và dễ thúc đẩy hành động, giúp tăng tương tác và giữ chân người dùng.

- **Các hình thức liên lạc khác**: Tin nhắn SMS, cảnh báo hệ thống và cập nhật giao diện rõ ràng hơn bằng ngôn ngữ của người dùng.

Quốc tế hóa backend tôn trọng khác biệt văn hóa và giúp dịch vụ của bạn mở rộng ra thị trường toàn cầu.

## Bắt đầu

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-adonis-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Xem [Application Template](https://github.com/aymericzip/intlayer-adonisjs-template) trên GitHub.

### Thiết lập nhanh với `intlayer init`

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

Lệnh này phát hiện AdonisJS và trình quản lý gói của bạn, sau đó:

- cài đặt các gói Intlayer
- tạo tệp cấu hình `intlayer.config.ts`
- thêm các kiểu của Intlayer vào `tsconfig.json` và `.intlayer` vào `.gitignore`
- đăng ký các plugin lint và Prettier của Intlayer nếu dự án của bạn dùng ESLint, oxlint hoặc Prettier

Với `--interactive`, lệnh còn hỏi bạn khai báo nội dung ra sao, sau đó cho phép bạn thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, phần cài đặt và thiết lập bên dưới đã hoàn tất: hãy kiểm tra các tệp được tạo và thêm các locale của bạn vào `intlayer.config.ts`.

### Cài đặt

Cài đặt các gói bằng trình quản lý gói của bạn:

```bash packageManager="npm"
npm install intlayer adonis-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer adonis-intlayer
```

```bash packageManager="yarn"
yarn add intlayer adonis-intlayer
```

```bash packageManager="bun"
bun add intlayer adonis-intlayer
```

### Thiết lập

Tạo `intlayer.config.ts` ở thư mục gốc của dự án:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.RUSSIAN,
      Locales.JAPANESE,
      Locales.FRENCH,
      Locales.KOREAN,
      Locales.CHINESE,
      Locales.SPANISH,
      Locales.GERMAN,
      Locales.ARABIC,
      Locales.ITALIAN,
      Locales.ENGLISH_UNITED_KINGDOM,
      Locales.PORTUGUESE,
      Locales.HINDI,
      Locales.TURKISH,
      Locales.POLISH,
      Locales.INDONESIAN,
      Locales.VIETNAMESE,
      Locales.UKRAINIAN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### Khai báo nội dung của bạn

Khai báo nội dung để lưu các bản dịch:

```typescript fileName="app/index.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      vi: "Ví dụ về nội dung được trả về bằng tiếng Việt",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```json fileName="app/index.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "index",
  "content": {
    "exampleOfContent": {
      "$t": {
        "en": "Example of returned content in English",
        "fr": "Exemple de contenu renvoyé en français",
        "vi": "Ví dụ về nội dung được trả về bằng tiếng Việt",
        "es-ES": "Ejemplo de contenido devuelto en español (España)",
        "es-MX": "Ejemplo de contenido devuelto en español (México)"
      }
    }
  }
}
```

> Khai báo nội dung có thể được định nghĩa ở bất kỳ đâu trong ứng dụng: tất cả file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` của dự án đều được đọc. Để giới hạn nơi tìm kiếm, hãy dùng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).

- [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

### Thiết lập ứng dụng AdonisJS

Thiết lập ứng dụng AdonisJS của bạn để sử dụng `adonis-intlayer`.

#### Đăng ký middleware

Đăng ký middleware `intlayer`:

```typescript fileName="start/kernel.ts"
import router from "@adonisjs/core/services/router";

router.use([() => import("adonis-intlayer/middleware")]);
```

#### Định nghĩa các route của bạn

```typescript fileName="start/routes.ts"
import router from "@adonisjs/core/services/router";
import { t, getIntlayer, getDictionary } from "adonis-intlayer";
import indexContent from "../app/index.content.js";

router.get("/t_example", async () => {
  return t({
    en: "Example of returned content in English",
    fr: "Exemple de nội dung renvoyé en français",
    vi: "Ví dụ về nội dung được trả về bằng tiếng Việt",
    "es-ES": "Ejemplo de contenido devuelto en español (España)",
    "es-MX": "Ejemplo de contenido devuelto en español (México)",
  });
});

router.get("/getIntlayer_example", async () => {
  return getIntlayer("index").exampleOfContent;
});

router.get("/getDictionary_example", async () => {
  return getDictionary(indexContent).exampleOfContent;
});
```

#### Các hàm

`adonis-intlayer` export các hàm sau:

- `t(content, locale?)`: Hàm dịch cơ bản.
- `getIntlayer(key, locale?)`: Truy xuất nội dung bằng khóa từ các từ điển của bạn.
- `getDictionary(dictionary, locale?)`: Truy xuất nội dung từ một đối tượng từ điển cụ thể.
- `getLocale()`: Truy xuất ngôn ngữ hiện tại từ ngữ cảnh yêu cầu.

#### Sử dụng trong Controller

```typescript fileName="app/controllers/example_controller.ts"
import type { HttpContext } from "@adonisjs/core/http";
import { t } from "adonis-intlayer";

export default class ExampleController {
  async index({ response }: HttpContext) {
    return response.send(
      t({
        en: "Hello from controller",
        fr: "Bonjour depuis le contrôleur",
        vi: "Xin chào từ bộ điều khiển",
      })
    );
  }
}
```

### Triển khai lên production

Middleware sẽ build các từ điển khi server khởi động, và những request đầu tiên sẽ chờ nếu chưa có từ điển nào. Hãy triển khai các tệp khai báo nội dung (`.content.*`) cùng với server.

> Trên hệ thống tệp chỉ đọc, chẳng hạn như một container được gia cố bảo mật, các từ điển được build trong bộ nhớ ở mỗi lần khởi động. Để bỏ qua bước này, hãy chạy `npx intlayer build` khi build image và sao chép thư mục `.intlayer` vào image đó.

### Khả năng tương thích

`adonis-intlayer` hoàn toàn tương thích với:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/exports.md)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/next-intlayer/exports.md)
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/vite-intlayer/exports.md)

Plugin cũng hoạt động với mọi giải pháp quốc tế hóa, trên trình duyệt và request API. Bạn có thể tùy chỉnh header hoặc cookie mà middleware dùng để phát hiện locale:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Các tùy chọn cấu hình khác
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

Mặc định, `adonis-intlayer` đọc cookie `INTLAYER_LOCALE`, sau đó đến header `x-intlayer-locale`, rồi thương lượng header `Accept-Language`.

- [Cấu hình Intlayer (intlayer.config.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

### Cấu hình TypeScript

Kiểu tĩnh của TypeScript đảm bảo mọi khóa dịch đều được tính đến, giúp giảm bản dịch bị thiếu và dễ bảo trì.

<Columns>
  <Column>

![Tự động hoàn thành nội dung từ điển trong trình soạn thảo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![Lỗi TypeScript trong home.content.ts: thiếu bản dịch en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

Đảm bảo các kiểu được tạo tự động (mặc định trong `.intlayer/types/`) được đưa vào `tsconfig.json`:

```json5 fileName="tsconfig.json"
{
  // ... Các cấu hình TypeScript hiện có của bạn
  "include": [
    // ... Các cấu hình TypeScript hiện có của bạn
    ".intlayer/**/*.ts", // Bao gồm các loại được tự động tạo
  ],
}
```

### Tiện ích mở rộng VS Code

Cài đặt **Intlayer VS Code Extension** chính thức:

- [Cài đặt từ VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Tiện ích mở rộng này cung cấp:

- **Tự động hoàn thành** cho các khóa dịch.
- **Phát hiện lỗi thời gian thực** cho các bản dịch còn thiếu.
- **Xem trước nội tuyến** nội dung đã dịch.
- **Hành động nhanh** để dễ dàng tạo và cập nhật các bản dịch.

- [tài liệu Tiện ích mở rộng Intlayer cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

### Cấu hình Git

Đừng commit các file do Intlayer tạo ra vào Git. Thêm nội dung sau vào file `.gitignore`:

```plaintext fileName=".gitignore"
# Bỏ qua các tệp được tạo bởi Intlayer
.intlayer
```

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng AdonisJS?">

- **`@adonisjs/i18n`**: gói chính thức của AdonisJS.
- **`Intlayer`**: tích hợp cho cả backend và frontend hiện đại, kiểu dữ liệu TypeScript đầy đủ, dịch thuật AI và Intlayer Studio.

Lý do chính để quốc tế hóa backend là vì một phần lớn văn bản mà người dùng đọc không bao giờ đi qua frontend: thông báo lỗi API, email giao dịch, thông báo đẩy, SMS và xuất file PDF. Những nội dung này cần ngôn ngữ của người nhận, được phân giải theo từng yêu cầu thay vì theo phiên.

- [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md)

</Question>
<Question title="i18n làm tăng kích thước bundle server AdonisJS của tôi bao nhiêu?">

Ít hơn nhiều so với các catalog JSON thông thường. Compiler của Intlayer tối ưu hóa từ điển tại thời điểm build và không phân tích lại từ điển trên mỗi request, giúp duy trì mức sử dụng bộ nhớ và thời gian khởi động nguội (cold start) tối thiểu. Xem [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md).

- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)

</Question>
<Question title="Tôi có thể di chuyển từ `i18next` mà không cần viết lại handler không?">

Có, và có hai hướng. Bạn có thể di chuyển nội dung dần dần với [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md). Hoặc bạn có thể giữ nguyên hoàn toàn API hiện tại: các [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) cung cấp chính xác cùng API như `i18next`, nhưng được phục vụ bởi các dictionary của Intlayer, vì vậy chỉ import thay đổi còn code handler thì không.

- [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md)
- [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) giữ cho các tệp `/messages/{locale}/{namespace}.json` của bạn là nguồn sự thật duy nhất và tạo các từ điển Intlayer từ chúng theo cả hai hướng. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md) làm điều tương tự cho các catalog gettext, và [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) cho phép bạn chia nội dung theo ngôn ngữ thay vì nhóm các locale trong một tệp.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. Chạy `npx intlayer extract` và Intlayer sẽ đọc các tệp nguồn của bạn, trích xuất các chuỗi dành cho người dùng và tạo tệp `.content` bên cạnh mỗi tệp, nhờ đó bạn xem lại diff thay vì sao chép chuỗi vào catalog thủ công. Xem [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md).

- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Để tự động hóa hoàn toàn, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) thực hiện việc tương tự trong quá trình build và tạo từ điển trên mỗi thay đổi.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

</Question>
<Question title="Có những công cụ editor và AI agent nào có sẵn?">

Năm công cụ, tất cả đều là tùy chọn:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)**: nhảy từ khóa đến tệp nội dung, trích xuất chuỗi và chạy build, fill, test, push và pull từ command palette.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**: go to definition, xem trước giá trị bản dịch khi hover, và tự động hoàn thành khóa trong bất kỳ trình soạn thảo nào hỗ trợ LSP. Cũng xử lý các lệnh gọi `i18next`.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)**: cung cấp tài liệu và CLI Intlayer cho Cursor, VS Code, Claude Desktop, Claude Code và ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**: các kỹ năng chuyên biệt như `intlayer-config`, `intlayer-cli` và `intlayer-content`.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)**: quy tắc `no-raw-text` phát hiện các chuỗi chưa được bản địa hóa.

</Question>
<Question title="Làm thế nào Intlayer biết cần trả lời bằng ngôn ngữ nào?">

`adonis-intlayer` đọc cookie `INTLAYER_LOCALE` hoặc header `x-intlayer-locale` trước, sau đó đối chiếu `Accept-Language` với các locale bạn đã khai báo, nếu không có thì dùng locale mặc định. Đổi tên cookie và header bằng `routing.storage`, để API trả lời bằng ngôn ngữ người dùng đã chọn thay vì ngôn ngữ mà trình duyệt của họ thông báo. Xem [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Question>
<Question title="Intlayer có làm chậm quá trình xử lý request không?">

Không. Việc phát hiện ngôn ngữ được thực hiện trong middleware cực kỳ nhẹ (đọc cookie, query param hoặc header Accept-Language). Các từ điển đã được biên dịch sẵn tại thời điểm build và nằm trong bộ nhớ, do đó không có thao tác đọc đĩa hay phân tích chuỗi khi có request đến.

</Question>
<Question title="Làm cách nào để bản địa hóa thông báo lỗi, email và thông báo đẩy (push notifications)?">

Bằng cách gọi hàm `getIntlayer` hoặc `t()` dựa trên locale của request. Nếu ngôn ngữ người dùng được lưu trong cơ sở dữ liệu, hàm có thể được gọi với locale đích rõ ràng cho các tác vụ nền ngoài request.

</Question>
<Question title="Intlayer có hoạt động với template Edge (EdgeJS) không?">

Có. Bằng cách gắn các helper của Intlayer vào biến toàn cục Edge, bạn có thể render văn bản đã bản địa hóa trực tiếp trong các tệp `.edge`.

</Question>
<Question title="Làm cách nào để bản địa hóa thông báo xác thực VineJS?">

Trong các quy tắc VineJS, bạn có thể gọi `t()` hoặc `getIntlayer()` để tạo thông báo lỗi phù hợp với ngôn ngữ người dùng.

</Question>
<Question title="Làm cách nào để quản lý các phân đoạn locale trong các tuyến AdonisJS?">

Định nghĩa các nhóm tuyến với `prefix('/:locale')` và áp dụng middleware xác thực locale.

</Question>
<Question title="Làm cách nào tôi có thể dịch ứng dụng tự động bằng AI?">

Chạy `npx intlayer fill`. Lệnh này điền các bản dịch còn thiếu bằng LLM bạn chọn sử dụng provider và API key của riêng bạn, và `--git-diff` giới hạn thao tác ở các tệp đã thay đổi. Xem [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md) và [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md).

- [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)
- [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md)

</Question>
<Question title="Intlayer có hỗ trợ dạng số nhiều, giới tính và rich text không?">

Có: [dạng số nhiều (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md), [nội dung dựa trên giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md), điều kiện, [chèn (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md), và [định dạng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md).

- [dạng số nhiều (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md)
- [nội dung dựa trên giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md)
- [chèn (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md)
- [Nội dung Markdown trong Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md)
- [định dạng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md)

</Question>
<Question title="Tôi có được tự động hoàn thành TypeScript trên server không?">

Có. Intlayer sinh các type của dictionary vào `.intlayer/types/intlayer.d.ts`, vì vậy một key không tồn tại sẽ là lỗi biên dịch thay vì một chuỗi rỗng khi chạy. Chạy `npx intlayer test` trong CI để làm build thất bại khi một locale đã khai báo bị thiếu nội dung.

</Question>
<Question title="Frontend và backend có thể chia sẻ cùng một nội dung không?">

Có, và đó là cách thiết lập thông thường. `adonis-intlayer` hoạt động cùng với `react-intlayer`, `next-intlayer` và `vite-intlayer` trên cùng một nội dung đã khai báo, vì vậy một nhãn dùng cả trong phản hồi API và trong một trang chỉ cần khai báo một lần. Xem [cách Intlayer hoạt động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md).

- [cách Intlayer hoạt động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md)

</Question>
<Question title="Intlayer có phải là mã nguồn mở và miễn phí không?">

Có, theo giấy phép Apache 2.0, bao gồm cả sử dụng thương mại. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) được host là một dịch vụ trả phí tùy chọn và cũng có thể [tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>

</FAQ>
