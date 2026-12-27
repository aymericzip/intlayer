---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: Tiện ích mở rộng chính thức cho VS Code
description: Tìm hiểu cách sử dụng tiện ích mở rộng Intlayer trong VS Code để nâng cao quy trình phát triển của bạn. Dễ dàng điều hướng giữa các nội dung được bản địa hóa và quản lý từ điển của bạn một cách hiệu quả.
keywords:
  - Tiện ích mở rộng VS Code
  - Intlayer
  - Bản địa hóa
  - Công cụ phát triển
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "Thêm các thư viện i18n tương thích và lệnh đổi tên"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Hiển thị bản dịch còn thiếu trong tab Intlayer và tìm kiếm theo văn bản"
  - version: 10.0.0
    date: 2026-12-23
    changes: "Cảnh báo khi phiên bản Intlayer đã cài đặt không tương thích với tiện ích mở rộng"
  - version: 7.3.0
    date: 2025-11-25
    changes: "Thêm lệnh trích xuất nội dung"
  - version: 6.1.5
    date: 2025-09-30
    changes: "Thêm ảnh gif demo"
  - version: 6.1.0
    date: 2025-09-24
    changes: "Thêm phần lựa chọn môi trường"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Tab Intlayer / Lệnh Điền & Kiểm tra"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Tiện ích mở rộng chính thức cho VS Code

## Tổng quan

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) là tiện ích mở rộng chính thức của Visual Studio Code dành cho **Intlayer**, được thiết kế để cải thiện trải nghiệm của nhà phát triển khi làm việc với nội dung được bản địa hóa trong các dự án của bạn.

- [Liên kết tiện ích mở rộng](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Tiện ích mở rộng Intlayer cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## Tính năng

### Trích xuất Nội dung

Trích xuất nội dung từ các component React / Vue / Svelte / Angular của bạn, toàn bộ một lần hoặc từng văn bản với gợi ý `Extract · Ignore` ở cuối mỗi dòng.

![Trích xuất nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### Điền từ điển

Dịch bằng AI các ngôn ngữ còn thiếu của một tệp nội dung.

![Điền từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### Điều hướng tức thì

Di chuột lên một khóa để đọc các bản dịch của nó, và nhấp vào khóa để mở tệp nội dung.

![Di chuyển giữa một component và tệp nội dung của nó](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### Đổi tên khóa

Nhấn `F2` trên một khóa từ điển để đổi tên khóa đó trong các tệp nội dung và trong mọi component sử dụng nó.

![Đổi tên khóa từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### Trình tạo khai báo nội dung

Tạo các tệp nội dung từ điển ở nhiều định dạng khác nhau (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Tạo tệp nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### Kiểm tra từ điển

Kiểm tra từ điển để phát hiện các bản dịch còn thiếu.

![Kiểm tra từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### Giữ cho từ điển của bạn luôn cập nhật

Giữ cho từ điển của bạn luôn cập nhật với nội dung mới nhất từ dự án của bạn.

![Xây dựng lại từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### Quét dự án

Liệt kê các component có văn bản vẫn còn bị hardcode, và các từ điển mà code của bạn không bao giờ sử dụng.

![Component chưa trích xuất và nội dung không sử dụng](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## Các thư viện i18n tương thích

Bạn không cần viết lại code để sử dụng tiện ích mở rộng. Intlayer có adapter cho từng thư viện dưới đây: các import và lời gọi dịch của bạn giữ nguyên, còn Intlayer cung cấp nội dung.

![Di chuột và đi đến định nghĩa trên một khóa react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

Với các lời gọi này, bạn có văn bản ở cuối dòng, bản xem trước khi di chuột, đi đến định nghĩa, danh sách **Active File** và tính năng phát hiện nội dung không sử dụng.

| Thư viện                                                                                                    | Adapter                   | Lời gọi mà tiện ích mở rộng hiểu                                                                      |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, cả trong template                                               |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

Khi bạn mở một dự án dùng một trong các thư viện này mà chưa có Intlayer, tiện ích mở rộng sẽ đề xuất thiết lập adapter. Chọn **Set up Intlayer** để chạy `intlayer init`.

## Sử dụng

### Điều hướng nhanh

1. Mở một dự án sử dụng Intlayer hoặc một [thư viện i18n tương thích](#cac-thu-vien-i18n-tuong-thich).
2. Tìm một lời gọi đến `useIntlayer()`, ví dụ:

   ```tsx
   const content = useIntlayer("app");
   ```

3. **Nhấn Command và click** (`⌘+Click` trên macOS) hoặc **Ctrl+Click** (trên Windows/Linux) vào khóa (ví dụ, `"app"`).
4. VS Code sẽ tự động mở tệp từ điển tương ứng, ví dụ, `src/app.content.ts`.

### Tab Intlayer (Thanh hoạt động)

Xem từ điển nào còn thiếu bản dịch, điền các bản dịch đó và tìm kiếm nội dung theo khóa hoặc theo văn bản từ một tab bên chuyên dụng.

![Tab Intlayer (Thanh hoạt động)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

Sử dụng tab bên để duyệt và quản lý từ điển:

- Mở biểu tượng Intlayer trên Thanh hoạt động. Huy hiệu của biểu tượng cho biết số từ điển còn thiếu bản dịch.
- **Actions** bắt đầu bằng tài khoản Studio của bạn: nhấp vào đó để đăng nhập, mở Studio hoặc đăng xuất. Bên dưới là mọi lệnh Intlayer: nội dung (Fill, Review, Test, Build, Extract), Studio (Pull, Push), công cụ và thiết lập (nhà cung cấp AI, máy chủ MCP, agent skills, language server, quy tắc lint, CI…).
- **Active File** liệt kê các từ điển mà tệp đang mở sử dụng hoặc khai báo, kèm văn bản của từng trường. Nhấp vào một trường để mở khai báo của nó. Nếu tệp có văn bản bị hardcode, hãy trích xuất chúng từ đó.
- **Missing Translations** liệt kê các từ điển chưa hoàn chỉnh và các ngôn ngữ còn thiếu. Ngôn ngữ còn thiếu là một cảnh báo, hoặc là lỗi nếu nằm trong `requiredLocales` của bạn.
- **All Dictionaries** liệt kê mọi từ điển cùng trạng thái của chúng. Di chuột lên một hàng để xem trước bản dịch, và nhấp vào hàng để mở tệp nội dung. Tệp nội dung đang mở trong trình soạn thảo sẽ được chọn.
- **Not Extracted** liệt kê các component có văn bản vẫn còn bị hardcode. Mở rộng mục này để quét dự án, sau đó trích xuất component ngay từ hàng của nó.
- **Unused Content** liệt kê các từ điển mà code của bạn không bao giờ sử dụng. Mở rộng mục này để quét dự án.
- Dùng kính lúp của **All Dictionaries** (**Intlayer: Search Dictionaries**) để tìm từ điển theo khóa, hoặc tìm trường theo văn bản mà ứng dụng của bạn hiển thị.
- Dùng đũa thần trên một hàng để điền các bản dịch còn thiếu. Nhấp chuột phải vào một hàng để pull hoặc push.

### Truy cập các lệnh

Xây dựng, đẩy, kéo, điền, kiểm tra từ điển nội dung một cách dễ dàng.

![Liệt kê các lệnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

Bạn có thể truy cập các lệnh từ **Command Palette**.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Xây dựng từ điển**
- **Đẩy từ điển**
- **Kéo từ điển**
- **Điền từ điển**
- **Kiểm tra từ điển**
- **Tạo tệp từ điển**

### Tương thích phiên bản

Tiện ích mở rộng đi theo phiên bản chính của Intlayer. Khi dự án của bạn dùng một phiên bản chính cũ hơn (ví dụ Intlayer v9 với tiện ích mở rộng v10), định dạng tệp nội dung, cấu hình và language server sẽ khác, vì vậy tiện ích mở rộng hiển thị cảnh báo kèm hai hành động:

- **Run intlayer upgrade**: Chạy [lệnh `upgrade`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/upgrade.md) của phiên bản mới trong terminal. Lệnh này nâng cấp các package, sau đó di chuyển cấu hình và các tệp nội dung.
- **Migration guide**: Mở ghi chú phát hành của từng phiên bản chính cần đi qua.

Lệnh này chỉ di chuyển các tệp từ phiên bản chính liền trước. Từ một phiên bản cũ hơn, chẳng hạn v6, hãy làm theo các hướng dẫn di chuyển theo thứ tự. Tiện ích mở rộng cũng dẫn đến các hướng dẫn này khi việc nâng cấp không hoàn tất.

### Tải biến môi trường

Lưu các khóa API AI cùng client ID và secret của Intlayer trong biến môi trường.

Khi `intlayer.config` đọc `process.env`, tiện ích mở rộng tải tệp env đầu tiên tìm thấy trong dự án để chạy các lệnh Intlayer.

- **Thứ tự tải (theo ưu tiên)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **Không phá hủy**: các giá trị `process.env` hiện có sẽ không bị ghi đè.
- **Phạm vi**: các tệp được đọc từ thư mục của dự án Intlayer. Trong monorepo, mỗi dự án dùng các tệp riêng của mình.

#### Chọn môi trường đang hoạt động

Mở Bảng lệnh và chạy `Intlayer: Select Environment`, sau đó chọn môi trường (ví dụ `development`, `staging`, `production`). Giá trị mặc định là `development`.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để tìm bản dịch còn thiếu trong VS Code?">

Mở biểu tượng Intlayer trên Activity Bar. Huy hiệu đếm số từ điển chưa đầy đủ, và **Missing Translations** liệt kê từng cái cùng các locale còn thiếu. Locale trong `requiredLocales` hiện dạng lỗi, các locale khác dạng cảnh báo. Cây đũa phép trên một dòng sẽ lấp chỗ thiếu bằng AI.

</Question>

<Question title="Làm thế nào để trích xuất chuỗi hardcode sang tệp bản dịch trong VS Code?">

Mở component React, Vue, Svelte hoặc Angular và dùng gợi ý `Extract · Ignore` ở cuối dòng để xử lý một đoạn văn bản, hoặc chạy action extract để chuyển tất cả vào tệp nội dung cùng lúc. Để tìm các component còn phải làm, mở **Not Extracted** trong tab Intlayer.

</Question>

<Question title="Tôi có cần cài Intlayer LSP riêng ngoài extension VS Code không?">

Không. [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md) được đóng gói cùng extension và tự khởi động, nên go to definition, xem trước khi hover và gợi ý khóa hoạt động mà không cần cấu hình thêm. Chỉ tự cài `@intlayer/lsp` cho các editor hoặc agent khác, như Neovim, Helix hoặc Claude Code.

</Question>

</FAQ>
