---
createdAt: 2025-06-07
updatedAt: 2026-12-26
priority: 6
title: "Language server Intlayer (LSP) cho IDE của bạn"
description: Tìm hiểu cách máy chủ ngôn ngữ Intlayer mang đến khả năng đi tới định nghĩa, tìm tham chiếu, xem trước khi rê chuột, tự động hoàn thành khóa và chẩn đoán cho IDE và tác nhân AI của bạn.
keywords:
  - LSP
  - Máy chủ ngôn ngữ
  - Go to Definition
  - Tự động hoàn thành
  - Chẩn đoán
  - IDE
  - Intlayer
  - VS Code
  - Neovim
  - TypeScript
slugs:
  - doc
  - lsp
history:
  - version: 9.9.4
    date: 2026-11-30
    changes: "Sửa thiết lập Zed, thêm xem trước giá trị và hỗ trợ Vue, Svelte và Astro"
  - version: 9.1.3
    date: 2026-08-10
    changes: "Bổ sung tìm tham chiếu, xem nhanh khi rê chuột, tự động hoàn thành và chẩn đoán"
  - version: 8.12.0
    date: 2026-06-01
    changes: "Release LSP"
author: aymericzip
---

# Máy chủ LSP Intlayer

**Máy chủ ngôn ngữ Intlayer** kết nối một lệnh gọi như `useIntlayer("home")` với tệp `.content.ts` khai báo nó, theo cả hai chiều. Nó hiện thực [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/), nên IDE và tác nhân AI của bạn có thể sử dụng.

## Tính năng

| Tính năng                  | Phím tắt            | Mô tả                                                                                                     |
| -------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------- |
| **Đi tới định nghĩa**      | `F12` / `Cmd+Nhấp`  | Nhảy từ một khóa từ điển hoặc chỗ dùng một trường tới khai báo của nó trong tệp nội dung                  |
| **Tìm tất cả tham chiếu**  | `Shift+F12`         | Từ một tệp nội dung, liệt kê mọi vị trí gọi có dùng khóa hoặc trường đó                                   |
| **Xem nhanh khi rê chuột** | rê con trỏ          | Xem trước các trường của một từ điển, hoặc giá trị đã dịch của một trường, mà không rời khỏi tệp          |
| **Tự động hoàn thành**     | `"` `'` `` ` `` `.` | Gợi ý các khóa từ điển đã khai báo bên trong getter, và các trường nội dung sau `.` hoặc khi phá cấu trúc |
| **Chẩn đoán**              | tự động             | Cảnh báo khi một khóa không được khai báo trong bất kỳ tệp nội dung nào                                   |
| **Xem trước giá trị**      | tự động             | Hiển thị giá trị của từng field trong locale mặc định ở cuối dòng                                         |
| **Nội dung không dùng**    | tự động             | Làm mờ các từ điển và field không component nào đọc                                                       |

- **Từ điển được hợp nhất**: một khóa trải trên nhiều tệp nội dung sẽ trả về một kết quả cho mỗi tệp.
- **Hỗ trợ monorepo**: máy chủ phân giải tệp `intlayer.config.*` _gần nhất_ với mỗi tệp, nhờ đó nhiều dự án trong cùng một workspace đều có từ điển riêng.
- **Theo cả hai chiều**: trong file nội dung, Go-to-Definition liệt kê các component dùng key hoặc field đó.
- **Vue, Svelte và Astro**: single-file component được phân tích qua các khối script.

### Các lệnh gọi được hỗ trợ

Khóa được đọc từ một đối số chuỗi theo vị trí, hoặc từ một đối tượng tùy chọn (`{ namespace }`, `{ id }`).

| Thư viện                    | Lệnh gọi                                                 |
| --------------------------- | -------------------------------------------------------- |
| **Intlayer**                | `useIntlayer`, `getIntlayer`                             |
| **i18next / react-i18next** | `useTranslation`, `getFixedT`, `t`, `Trans`              |
| **next-intl / use-intl**    | `useTranslations`, `getTranslations`, `createTranslator` |
| **react-intl**              | `formatMessage`, `FormattedMessage`                      |
| **Lingui**                  | `useLingui`, `t`, `Trans`, `_`                           |
| **vue-i18n**                | `useI18n`                                                |

Các gói được hỗ trợ: mọi gói `*-intlayer` (`next-intlayer`, `react-intlayer`, `vue-intlayer`, `svelte-intlayer`, `solid-intlayer`, `preact-intlayer`, `angular-intlayer`, `lit-intlayer`, `express-intlayer`, `hono-intlayer`, `fastify-intlayer`, `intlayer`) và các gói adapter compat giữ nguyên cú pháp i18n hiện có của bạn.

> Máy chủ đọc từ điển từ kết quả build: hãy chạy `npx intlayer build` hoặc giữ máy chủ phát triển đang chạy.

## Cài đặt

Máy chủ được phát hành dưới dạng tệp nhị phân `intlayer-lsp` trong `@intlayer/lsp`:

```bash packageManager="npm"
npm install --save-dev @intlayer/lsp
```

```bash packageManager="yarn"
yarn add --dev @intlayer/lsp
```

```bash packageManager="pnpm"
pnpm add --save-dev @intlayer/lsp
```

```bash packageManager="bun"
bun add --dev @intlayer/lsp
```

Hãy cài đặt toàn cục (`npm install -g @intlayer/lsp`) nếu trình soạn thảo của bạn cần `intlayer-lsp` nằm trong `PATH`, như plugin Claude Code và các cấu hình bên dưới gọi trực tiếp tệp nhị phân.

## Thiết lập

<Tabs defaultTab="vscode">
  <Tab label="VS Code" value="vscode">

Cài [tiện ích mở rộng Intlayer cho VS Code](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension). Máy chủ ngôn ngữ đã được đóng gói kèm từ v8.12.0 và tự khởi động, **không cần cấu hình gì**.

Các tính năng khác của tiện ích:

- [tài liệu tiện ích mở rộng VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

  </Tab>
  <Tab label="Cursor / Windsurf" value="cursor">

[Cursor](https://www.cursor.com/) và [Windsurf](https://windsurf.com/) là các bản fork của VS Code: chỉ cần cài [tiện ích mở rộng Intlayer cho VS Code](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) một lần là máy chủ tự kích hoạt, **không cần cấu hình gì**.

  </Tab>
  <Tab label="Claude Code" value="claude-code">

**Plugin cho Claude Code**, được lưu trữ trong kho mã Intlayer, phân giải các khóa từ điển của bạn thành ký hiệu thay vì phải dùng `grep`.

Đưa tệp nhị phân vào `PATH`, sau đó đăng ký marketplace và cài plugin:

```bash
npm install -g @intlayer/lsp

claude plugin marketplace add intlayer@github:aymericzip/intlayer
claude plugin install intlayer-lsp@intlayer
```

`install` cũng đồng thời bật plugin. **Hãy khởi động lại Claude Code**: các máy chủ ngôn ngữ được nạp lúc khởi động, nên trước đó plugin chưa có tác dụng.

Sau đó Claude Code sẽ khởi chạy máy chủ trên các tệp `.ts`, `.tsx`, `.js`, `.jsx`, `.vue`, `.astro` và `.svelte`, đồng thời dùng `goToDefinition`, `findReferences` và `hover` khi duyệt mã của bạn.

Nếu đi tới định nghĩa vẫn không hoạt động, phiên bản Claude Code của bạn có thể đang giới hạn công cụ LSP sau một cờ:

```json fileName="~/.claude/settings.json"
{
  "env": {
    "ENABLE_LSP_TOOL": "1"
  }
}
```

  </Tab>
  <Tab label="Zed" value="zed">

Zed chỉ khởi chạy các máy chủ ngôn ngữ do chính Zed hoặc một extension đăng ký, vì vậy `@intlayer/lsp` cần extension **Intlayer**. Chỉ một mục `lsp.intlayer-lsp.binary` trong thiết lập (chẳng hạn `npx --yes @intlayer/lsp`) sẽ không tự khởi chạy gì cả.

Hãy cài **Intlayer** từ trang Extensions của Zed. Cho đến khi extension được phát hành ở đó, hãy cài [`apps/zed-extension`](https://github.com/aymericzip/intlayer/tree/main/apps/zed-extension) bằng `zed: install dev extension`. Bản cài dev sẽ biên dịch extension, nên cần Rust được cài qua [rustup](https://rustup.rs) với target `wasm32-wasip2` (`rustup target add wasm32-wasip2`).

Extension cài `@intlayer/lsp` từ npm, giữ nó luôn cập nhật và khởi chạy nó bằng binary Node.js riêng của Zed, cạnh các máy chủ ngôn ngữ khác của Zed: không cần thiết lập gì. Để xem giá trị field ngay trong code, hãy bật inlay hints:

```json fileName="~/.config/zed/settings.json"
{
  "inlay_hints": {
    "enabled": true,
    "show_type_hints": false,
    "show_parameter_hints": false
  }
}
```

`show_type_hints` và `show_parameter_hints` áp dụng cho mọi máy chủ ngôn ngữ. Đặt chúng thành `false` sẽ ẩn gợi ý kiểu và tham số của TypeScript và giữ lại giá trị Intlayer.

Extension cũng đăng ký [máy chủ MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md) của Intlayer, để agent của Zed có thể đọc tài liệu Intlayer và chạy CLI. Hãy bật nó trong thiết lập Agent Panel.

Để chạy một bản build khác của máy chủ, chẳng hạn một checkout cục bộ, hãy đặt `lsp.intlayer-lsp.binary`. Khi đó extension sẽ khởi chạy lệnh này thay cho package npm; `arguments` mặc định là `["--stdio"]`:

```json fileName="~/.config/zed/settings.json"
{
  "lsp": {
    "intlayer-lsp": {
      "binary": {
        "path": "/usr/local/bin/node",
        "arguments": [
          "/path/to/intlayer/packages/@intlayer/lsp/dist/esm/index.mjs",
          "--stdio"
        ]
      }
    }
  }
}
```

  </Tab>
  <Tab label="Neovim" value="neovim">

Dùng [nvim-lspconfig](https://github.com/neovim/nvim-lspconfig), hãy đăng ký một cấu hình máy chủ tùy chỉnh:

```lua fileName="~/.config/nvim/init.lua"
local lspconfig = require('lspconfig')
local configs = require('lspconfig.configs')

if not configs.intlayer_lsp then
  configs.intlayer_lsp = {
    default_config = {
      -- Khởi chạy máy chủ bằng npx để không cần cài đặt toàn cục
      cmd = { 'npx', '--yes', '@intlayer/lsp' },
      filetypes = {
        'typescript',
        'typescriptreact',
        'javascript',
        'javascriptreact',
        'vue',
        'svelte',
      },
      root_dir = lspconfig.util.root_pattern(
        'intlayer.config.ts',
        'intlayer.config.js',
        'package.json'
      ),
    },
  }
end

lspconfig.intlayer_lsp.setup({})
```

Sau khi khởi động lại Neovim, `gd` trên một khóa từ điển sẽ chạy Đi tới định nghĩa và `gr` sẽ chạy Tìm tham chiếu.

  </Tab>
  <Tab label="coc.nvim" value="coc">

```json fileName="~/.config/nvim/coc-settings.json"
{
  "languageserver": {
    "intlayer": {
      "command": "npx",
      "args": ["@intlayer/lsp"],
      "filetypes": [
        "typescript",
        "typescriptreact",
        "javascript",
        "javascriptreact",
        "vue",
        "svelte"
      ],
      "rootPatterns": [
        "intlayer.config.ts",
        "intlayer.config.js",
        "package.json"
      ]
    }
  }
}
```

  </Tab>
  <Tab label="Helix" value="helix">

```toml fileName="~/.config/helix/languages.toml"
[language-server.intlayer-lsp]
command = "npx"
args = ["@intlayer/lsp"]

[[language]]
name = "typescript"
language-servers = ["intlayer-lsp", "typescript-language-server"]

[[language]]
name = "tsx"
language-servers = ["intlayer-lsp", "typescript-language-server"]
```

  </Tab>
  <Tab label="Trình soạn thảo khác" value="other">

Mọi trình soạn thảo hỗ trợ LSP đều có thể chạy `@intlayer/lsp`. Hãy trỏ nó tới:

- **Tệp thực thi**: `npx @intlayer/lsp`, hoặc tệp nhị phân `intlayer-lsp`
- **Phương thức truyền**: stdio (chuẩn)
- **Khả năng**: `definitionProvider`, `referencesProvider`, `hoverProvider`, `completionProvider` (ký tự kích hoạt `"` `'` `` ` `` `.`), chẩn đoán dạng push, `textDocumentSync: Incremental`
- **Mẫu thư mục gốc**: `intlayer.config.ts`, `intlayer.config.js`, `package.json`

Hãy tham khảo tài liệu LSP của trình soạn thảo để biết định dạng cấu hình chính xác.

  </Tab>
</Tabs>

## Ghi chú về tác nhân AI trên terminal

**Claude Code** hoạt động như một client LSP thực thụ, xem tab ở trên.

**OpenAI Codex** và phần lớn công cụ terminal khác không phải là client LSP: chúng đọc và ghi tệp trực tiếp. Chạy riêng máy chủ không giúp ích cho chúng; giá trị đến từ việc máy chủ đang hoạt động trong một trình soạn thảo đi kèm mà tác nhân có thể truy vấn chỉ mục (Cursor Composer, Windsurf Cascade, Copilot Chat).

## Cách hoạt động

Máy chủ nạp tệp `intlayer.config.*` gần nhất với mỗi tệp để tìm các từ điển đã biên dịch. Cấu hình, từ điển và danh sách tệp nguồn được lưu vào bộ nhớ đệm với TTL ngắn, và bị vô hiệu khi một tệp đang được theo dõi thay đổi (nội dung, cấu hình hoặc từ điển đã build).

Khi có yêu cầu, máy chủ phân tích tài liệu (qua [oxc](https://oxc.rs/)) và xem xét vị trí con trỏ:

1. **Trên một chuỗi khóa** (`useIntlayer("home")`) → trả về mọi tệp nội dung khai báo khóa đó, đặt con trỏ tại dòng `key:` của nó.
2. **Trên một chỗ dùng trường** (`content.title`, một thuộc tính được phá cấu trúc, `t('path.to.field')`, `<Trans>`, …) → truy ngược biến về từ điển của nó và trả về trường tương ứng bên trong các tệp nội dung.
3. **Từ một tệp nội dung** → chạy tra cứu ngược, quét mã nguồn dự án để tìm các vị trí gọi khóa hoặc trường đó.

## Khắc phục sự cố

| Hiện tượng                                                         | Nguyên nhân có thể               | Cách khắc phục                                                                |
| ------------------------------------------------------------------ | -------------------------------- | ----------------------------------------------------------------------------- |
| Hoàn toàn không có gì xảy ra                                       | Máy chủ không chạy               | Kiểm tra `@intlayer/lsp` đã được cài và trình soạn thảo có khởi chạy nó không |
| Chạy được trong trình soạn thảo nhưng không chạy trong Claude Code | Cài plugin giữa phiên làm việc   | Khởi động lại Claude Code, máy chủ ngôn ngữ được nạp lúc khởi động            |
| Không tìm thấy định nghĩa cho một khóa                             | Từ điển chưa được build          | Chạy `npx intlayer build`, hoặc khởi động máy chủ phát triển                  |
| Mọi khóa đều bị báo là chưa khai báo                               | Chưa phân giải được cấu hình     | Kiểm tra có tệp `intlayer.config.ts` (hoặc `.js`) ở gốc dự án                 |
| Dùng nhầm dự án trong monorepo                                     | Thiếu cấu hình cho từng gói      | Thêm `intlayer.config.*` vào mỗi gói có khai báo nội dung riêng               |
| Máy chủ sập khi khởi động                                          | Phiên bản Node.js quá cũ         | Yêu cầu Node.js ^20.19 hoặc ≥ 22.12                                           |
| Không có xem trước giá trị trong Zed                               | Inlay hints bị tắt theo mặc định | Đặt `inlay_hints.enabled` thành `true`                                        |

Trong VS Code, máy chủ ghi log vào **Xem → Output → “Intlayer LSP”**, hữu ích để xác nhận cấu hình nào đã được phân giải và tìm thấy bao nhiêu từ điển.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Language server của Intlayer có thay thế language server của TypeScript không?">

Không. Cả hai chạy song song trên cùng các tệp. TypeScript vẫn xử lý kiểu, lỗi và import, còn `intlayer-lsp` bổ sung những gì phụ thuộc vào từ điển: nhảy từ khóa đến tệp `.content`, tìm component đọc một trường, xem trước bản dịch và đánh dấu khóa chưa khai báo.

</Question>

<Question title="Tôi có thể dùng Intlayer LSP với các lệnh gọi `react-i18next` hoặc `next-intl` không?">

Có, nó nhận diện các lệnh gọi như `useTranslation`, `useTranslations` và `getTranslations`. Nó phân giải chúng theo từ điển Intlayer, nên dự án cần cấu hình Intlayer và nội dung đã build, thường qua một [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/react-i18next.md). Nó không tự lập chỉ mục cho thiết lập i18next hoặc next-intl độc lập.

</Question>

<Question title="Intlayer LSP và MCP server khác nhau thế nào?">

LSP phục vụ điều hướng code: definition, reference, hover, completion và diagnostic tại con trỏ. [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md) cung cấp cho trợ lý AI các tool để gọi, như đọc tài liệu Intlayer hoặc chạy build và fill. Bạn có thể cài cả hai vì chúng đáp ứng nhu cầu khác nhau.

</Question>

</FAQ>
