---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "Express i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn"
description: "Thiết lập Intlayer trong Express: nhận diện locale theo từng request bằng middleware, dịch phản hồi API và thông báo lỗi, có kiểu từ đầu đến cuối."
keywords:
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Express
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - express
applicationTemplate: https://github.com/aymericzip/intlayer-express-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Dùng content rules thay vì `contentDir` và `compiler.output`"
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

# Dịch website backend Express của bạn bằng Intlayer

`express-intlayer` là middleware quốc tế hóa (i18n) cho Express. Middleware bản địa hóa phản hồi backend theo tùy chọn của client.

## Các Trường Hợp Sử Dụng Thực Tiễn

- **Hiển Thị Lỗi Backend Bằng Ngôn Ngữ Của Người Dùng**: Thông báo lỗi bằng tiếng mẹ đẻ của người dùng dễ hiểu hơn và bớt gây khó chịu, nhất là các thông báo động hiển thị trong toast hoặc modal ở front-end.

- **Lấy Nội Dung Đa Ngôn Ngữ**: Cung cấp nội dung cơ sở dữ liệu bằng nhiều ngôn ngữ, chẳng hạn mô tả sản phẩm và bài viết của trang thương mại điện tử hoặc CMS.

- **Gửi Email Đa Ngôn Ngữ**: Email giao dịch, chiến dịch marketing và thông báo bằng ngôn ngữ của người nhận giúp tăng mức độ tương tác và hiệu quả.

- **Thông Báo Đẩy Đa Ngôn Ngữ**: Trên di động, thông báo đẩy bằng ngôn ngữ người dùng ưa thích phù hợp hơn và dễ thúc đẩy hành động, giúp tăng tương tác và giữ chân người dùng.

- **Các Hình Thức Giao Tiếp Khác**: Tin nhắn SMS, cảnh báo hệ thống và cập nhật giao diện rõ ràng hơn bằng ngôn ngữ của người dùng.

Quốc tế hóa backend tôn trọng khác biệt văn hóa và giúp dịch vụ của bạn mở rộng ra thị trường toàn cầu.

## Bắt Đầu

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-express-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Xem [Application Template](https://github.com/aymericzip/intlayer-express-template) trên GitHub.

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

Lệnh này phát hiện Express và trình quản lý gói của bạn, sau đó:

- cài đặt các gói Intlayer
- tạo tệp cấu hình `intlayer.config.ts`
- thêm các kiểu của Intlayer vào `tsconfig.json` và `.intlayer` vào `.gitignore`
- đăng ký middleware của Intlayer trong tệp entry của máy chủ (`app.use(intlayer())`)
- đăng ký các plugin lint và Prettier của Intlayer nếu dự án của bạn dùng ESLint, oxlint hoặc Prettier

Với `--interactive`, lệnh còn hỏi bạn khai báo nội dung ra sao, sau đó cho phép bạn thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, phần cài đặt và thiết lập bên dưới đã hoàn tất: hãy kiểm tra các tệp được tạo và thêm các locale của bạn vào `intlayer.config.ts`.

### Cài Đặt

Cài đặt các gói bằng trình quản lý gói của bạn:

```bash packageManager="npm"
npm install intlayer express-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer express-intlayer
```

```bash packageManager="yarn"
yarn add intlayer express-intlayer
```

```bash packageManager="bun"
bun add intlayer express-intlayer
```

### Cấu Hình

Tạo `intlayer.config.ts` ở thư mục gốc của dự án:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH_MEXICO,
      Locales.SPANISH_SPAIN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### Khai báo Nội dung của Bạn

Khai báo nội dung để lưu các bản dịch:

```typescript fileName="src/index.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```json fileName="src/index.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "index",
  "content": {
    "exampleOfContent": {
      "$t": {
        "en": "Example of returned content in English",
        "fr": "Exemple de contenu renvoyé en français",
        "es-ES": "Ejemplo de contenido devuelto en español (España)",
        "es-MX": "Ejemplo de contenido devuelto en español (México)"
      }
    }
  }
}
```

> Khai báo nội dung có thể được định nghĩa ở bất kỳ đâu trong ứng dụng: tất cả file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` của dự án đều được đọc. Để giới hạn nơi tìm kiếm, hãy dùng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).

- [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

### Cài đặt ứng dụng Express

Cài đặt ứng dụng Express của bạn để sử dụng `express-intlayer`:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import express, { type Express } from "express";
import { intlayer, t, getDictionary, getIntlayer } from "express-intlayer";
import dictionaryExample from "./index.content";

const app: Express = express();

// Tải trình xử lý yêu cầu quốc tế hóa
app.use(intlayer());

// Các tuyến đường
app.get("/t_example", (_req, res) => {
  res.send(
    t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    })
  );
});

app.get("/getIntlayer_example", (_req, res) => {
  res.send(getIntlayer("index").exampleOfContent);
});

app.get("/getDictionary_example", (_req, res) => {
  res.send(getDictionary(dictionaryExample).exampleOfContent);
});

// Khởi động server
app.listen(3000, () => console.log(`Lắng nghe trên cổng 3000`));
```

### Triển khai lên production

Middleware sẽ build các từ điển khi server khởi động, và những request đầu tiên sẽ chờ nếu chưa có từ điển nào. Hãy triển khai các tệp khai báo nội dung (`.content.*`) cùng với server.

> Trên hệ thống tệp chỉ đọc, chẳng hạn như một container được gia cố bảo mật, các từ điển được build trong bộ nhớ ở mỗi lần khởi động. Để bỏ qua bước này, hãy chạy `npx intlayer build` khi build image và sao chép thư mục `.intlayer` vào image đó.

### Tương thích

`express-intlayer` hoàn toàn tương thích với:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/exports.md)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/next-intlayer/exports.md)
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/vite-intlayer/exports.md)

Plugin cũng hoạt động với mọi giải pháp quốc tế hóa, trên trình duyệt và request API. Bạn có thể tùy chỉnh header hoặc cookie mà middleware dùng để phát hiện locale:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Các tùy chọn cấu hình khác
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" }, // tên header để phát hiện locale
      { type: "cookie", name: "my-locale-cookie" }, // tên cookie để phát hiện locale
    ],
  },
};

export default config;
```

Mặc định, `express-intlayer` đọc cookie `INTLAYER_LOCALE`, sau đó đến header `x-intlayer-locale`, rồi thương lượng header `Accept-Language`.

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
  // ... Cấu hình TypeScript hiện có của bạn
  "include": [
    // ... Cấu hình TypeScript hiện có của bạn
    ".intlayer/**/*.ts", // Bao gồm các kiểu được tạo tự động
  ],
}
```

### Tiện ích mở rộng VS Code

Cài đặt **Intlayer VS Code Extension** chính thức:

- [Cài đặt từ VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Tiện ích mở rộng này cung cấp:

- **Tự động hoàn thành** cho các khóa dịch.
- **Phát hiện lỗi thời gian thực** cho các bản dịch bị thiếu.
- **Xem trước nội dung dịch ngay trong dòng**.
- **Hành động nhanh** để dễ dàng tạo và cập nhật bản dịch.

- [tài liệu Tiện ích mở rộng Intlayer cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

### Cấu hình Git

Đừng commit các file do Intlayer tạo ra vào Git. Thêm nội dung sau vào file `.gitignore`:

```plaintext fileName=".gitignore"
# Bỏ qua các tệp được tạo bởi Intlayer
.intlayer
```

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng Express?">

Tùy chọn truyền thống là `i18next` với `i18next-http-middleware`, tải các catalog JSON theo namespace và lưu trữ locale trên request. Giải pháp thay thế là `Intlayer` thông qua `express-intlayer`, khai báo nội dung trong các tệp có kiểu dữ liệu dùng chung với frontend của bạn, giải quyết locale theo từng request, đồng thời bổ sung bản dịch bằng AI và Intlayer Studio.

Lý do để quốc tế hóa backend là phần lớn văn bản mà người dùng đọc không bao giờ đi qua frontend: thông báo lỗi API, email giao dịch, thông báo push, SMS và xuất PDF. Những nội dung này cần ngôn ngữ của người nhận, được giải quyết theo từng yêu cầu thay vì theo từng phiên.

- [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md)

</Question>
<Question title="i18n làm tăng kích thước bundle server Express của tôi bao nhiêu?">

Rất ít. Các từ điển được biên dịch trước (ahead of time) và chỉ những locale bạn khai báo mới được đưa vào, vì vậy không có việc tải catalog khi khởi động và không có việc đọc tệp trên đường xử lý request. Điều này quan trọng nhất với các triển khai serverless và edge, nơi kích thước bundle quyết định thời gian khởi động nguội (cold start). Xem [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md).

- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)

</Question>
<Question title="Tôi có thể di chuyển từ `i18next` mà không cần viết lại handler không?">

Có, và có hai hướng đi. Bạn có thể di chuyển nội dung dần dần với [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md). Hoặc bạn có thể giữ nguyên hoàn toàn API hiện tại: các [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) cung cấp chính xác API giống `i18next`, nhưng được phục vụ bởi từ điển Intlayer, vì vậy chỉ các import thay đổi còn mã handler thì không.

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

Không. Chạy `npx intlayer extract` và Intlayer sẽ đọc các tệp nguồn của bạn, trích xuất các chuỗi dành cho người dùng và tạo tệp `.content` bên cạnh mỗi tệp, nhờ đó bạn xem lại một diff thay vì sao chép từng chuỗi vào catalog. Xem [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md).

- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Ở phía frontend của cùng dự án, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) còn đi xa hơn và tạo từ điển tại thời điểm build từ mã nguồn JSX, TSX, Vue hoặc Svelte của bạn, để hai nửa của ứng dụng dùng chung một lớp nội dung mà không có khóa nào phải quản lý thủ công.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

</Question>
<Question title="Có những công cụ editor và AI agent nào có sẵn?">

Năm công cụ, tất cả đều là tùy chọn:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)**: nhảy từ một khóa `useIntlayer` đến tệp nội dung khai báo nó, trích xuất nội dung từ một component, và chạy build, fill, test, push và pull từ command palette hoặc một tab Intlayer riêng.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**: cùng khả năng nhận biết đó trong bất kỳ trình soạn thảo nào hỗ trợ LSP, với go to definition, find all references, xem trước giá trị bản dịch khi hover, tự động hoàn thành khóa và trường, và cảnh báo khi một khóa không được khai báo ở đâu cả. Nó cũng phân giải các lệnh gọi `i18next`, `react-i18next`, `next-intl` và `use-intl`, giúp ích trong quá trình di chuyển.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)**: cung cấp tài liệu và CLI Intlayer cho Cursor, VS Code, Claude Desktop, Claude Code và ChatGPT, để trợ lý trả lời dựa trên tài liệu hiện hành thay vì phỏng đoán, và có thể tự chạy các lệnh như `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**: các kỹ năng chuyên biệt như `intlayer-config`, `intlayer-cli` và `intlayer-content`, cùng một kỹ năng cho mỗi framework, giúp agent hiểu cấu hình routing của bạn và các loại node nội dung.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)**: `no-raw-text` đánh dấu các chuỗi hardcode, cùng các quy tắc khác cho khóa từ điển tĩnh và nội dung không được sử dụng.

</Question>
<Question title="Làm thế nào Intlayer biết phải trả lời bằng ngôn ngữ nào?">

`express-intlayer` đọc cookie `INTLAYER_LOCALE` hoặc header `x-intlayer-locale` trước, sau đó đối chiếu `Accept-Language` với các locale bạn đã khai báo, nếu không có thì dùng locale mặc định. Đổi tên cookie và header bằng `routing.storage`, để API trả lời bằng ngôn ngữ người dùng đã chọn thay vì ngôn ngữ mà trình duyệt của họ thông báo. Xem [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Question>
<Question title="Locale có được cô lập theo từng request không?">

Có. Middleware giới hạn locale đang hoạt động trong phạm vi request, vì vậy hai request đồng thời bằng các ngôn ngữ khác nhau không bao giờ đọc locale của nhau. Đó là điều giúp việc gọi `t()` và `getIntlayer()` từ một service trở nên an toàn mà không cần truyền đối số locale qua mọi hàm.

</Question>
<Question title="Làm cách nào để gửi email giao dịch bằng ngôn ngữ của người nhận?">

Khai báo nội dung email trong một tệp nội dung như mọi nội dung khác, sau đó lấy nó bằng `getIntlayer` cho locale đã lưu của người nhận thay vì locale của request. Điều này quan trọng với các job và hàng đợi (queue), nơi ngôn ngữ thuộc về bản ghi người dùng và không có request đến nào để đọc header.

</Question>
<Question title="Làm cách nào để bản địa hóa thông báo lỗi API?">

Bọc thông báo trong `t()` tại nơi lỗi được tạo ra. Locale của request đang hoạt động sẽ phân giải nó, vì vậy client nhận được thông báo có thể hiển thị trực tiếp, và frontend của bạn không cần một catalog mã lỗi song song.

</Question>
<Question title="Nó có hoạt động với một ứng dụng Express hiện có và các middleware khác không?">

Có. `express-intlayer` là một middleware Express tiêu chuẩn, vì vậy nó kết hợp được với stack hiện có của bạn. Hãy đăng ký nó trước các route đọc nội dung, để locale đã được xác định khi handler gọi `t()` hoặc `getIntlayer()`.

</Question>
<Question title="Làm cách nào để dịch nội dung backend tự động bằng AI?">

Chạy `npx intlayer fill`, lệnh này điền các bản dịch còn thiếu bằng LLM bạn chọn, sử dụng nhà cung cấp và khóa API của riêng bạn. Thêm `--git-diff` để chỉ dịch nội dung đã thay đổi trên nhánh. Xem [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md) và [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md).

- [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)
- [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md)

</Question>
<Question title="Intlayer có hỗ trợ số nhiều, giới tính và giá trị nội suy phía server không?">

Có: [dạng số nhiều](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md), [nội dung theo giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md), điều kiện, [insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md) cho các giá trị nội suy, [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md) cho nội dung email, và [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md) cho số, ngày và tiền tệ.

- [dạng số nhiều](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md)
- [nội dung theo giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md)
- [insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md)
- [formatter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md)

</Question>
<Question title="Tôi có được tự động hoàn thành TypeScript phía server không?">

Có. Intlayer tạo các kiểu của từ điển vào `.intlayer/types/intlayer.d.ts`, vì vậy một khóa không tồn tại sẽ là lỗi biên dịch thay vì một chuỗi rỗng khi chạy. Chạy `npx intlayer test` trong CI để làm build thất bại khi một locale đã khai báo bị thiếu nội dung.

</Question>
<Question title="Frontend và backend có thể dùng chung nội dung không?">

Có, và đó là cách thiết lập thông thường. `express-intlayer` hoạt động cùng `react-intlayer`, `next-intlayer` và `vite-intlayer` trên cùng nội dung đã khai báo, vì vậy một nhãn được dùng cả trong phản hồi API lẫn trên một trang chỉ cần khai báo một lần. Xem [cách Intlayer hoạt động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md).

- [cách Intlayer hoạt động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/how_works_intlayer.md)

</Question>
<Question title="Intlayer có miễn phí và mã nguồn mở không?">

Có, theo giấy phép Apache 2.0, bao gồm cả sử dụng thương mại. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) được lưu trữ là một dịch vụ trả phí tùy chọn và cũng có thể [tự lưu trữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [tự lưu trữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>

</FAQ>
