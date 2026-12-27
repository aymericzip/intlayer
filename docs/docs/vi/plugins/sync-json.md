---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 6
title: "Plugin Sync JSON: giữ nguyên file JSON i18n của bạn"
description: "Đồng bộ từ điển Intlayer với file JSON của i18next, next-intl, react-intl hoặc vue-i18n, rồi quản lý, dịch và kiểm thử chúng bằng Intlayer."
keywords:
  - Intlayer
  - Đồng bộ JSON
  - i18next
  - next-intl
  - react-intl
  - vue-i18n
  - next-translate
  - nuxt-i18n
  - LinguiJS
  - Polyglot.js
  - Solid-i18next
  - svelte-i18n
  - i18n
  - bản dịch
slugs:
  - doc
  - plugin
  - sync-json
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Plugin deprecated để dùng content rules"
  - version: 9.0.0
    date: 2026-06-21
    changes: "Thêm tùy chọn splitKeys (một từ điển cho mỗi khóa namespace cấp cao nhất) cho bố cục tệp đơn của next-intl / react-intl"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Thêm hỗ trợ định dạng ICU và i18next"
  - version: 6.1.6
    date: 2025-10-05
    changes: "Tài liệu Plugin Đồng bộ JSON ban đầu"
author: aymericzip
---

# Đồng bộ JSON (cầu nối i18n) - Đồng bộ JSON với hỗ trợ ICU / i18next

> **Deprecated trong v10, sẽ bị xóa trong một phiên bản sau.** Plugin vẫn là cách kết nối Intlayer với một hệ thống bên ngoài, nhưng các file thông điệp không còn cần đến plugin nữa. Thay vào đó hãy khai báo các file JSON bằng một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md): không cần package bổ sung, cùng các file. `npx intlayer config migrate` chuyển đổi các plugin của bạn.
>
> ```ts
> // v9
> plugins: [syncJSON({ format: "i18next", source: ({ locale, key }) => `./locales/${locale}/${key}.json` })],
>
> // v10
> content: { format: "i18next", content: ({ locale, key }) => `/locales/${locale}/${key}.json` },
> ```
>
> `loadJSON` trở thành một rule với `readOnly: true`, và tùy chọn `location` trở thành `name`.
>
> Plugin vẫn hoạt động trong v10 như mô tả bên dưới, kèm cảnh báo. Hãy giữ nó lúc này nếu ứng dụng tự đọc các file JSON và cần các key chỉ được khai báo trong file `.content`: content rule không sao chép chúng. Điều tương tự cũng áp dụng cho các tệp thông điệp JS hoặc TS, vốn quy tắc không đọc được.

<iframe title="Cách giữ bản dịch JSON của bạn đồng bộ với Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/MpGMxniDHNg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Sử dụng Intlayer như một tiện ích bổ sung cho bộ công cụ i18n hiện có của bạn. Plugin này giữ cho các thông điệp JSON của bạn đồng bộ với từ điển Intlayer để bạn có thể:

- Giữ nguyên i18next, next-intl, react-intl, vue-i18n, next-translate, nuxt-i18n, Solid-i18next, svelte-i18n, v.v.
- Quản lý và dịch các thông điệp của bạn với Intlayer (CLI, CI, nhà cung cấp AI, Intlayer Studio), mà không cần tái cấu trúc ứng dụng của bạn.

## Khi nào nên sử dụng plugin này

Chỉ khi ứng dụng của bạn tự đọc các file JSON và cần các key được khai báo trong file `.content` được sao chép vào đó. Ngược lại, một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) đọc và ghi cùng các file mà không cần plugin. Điều tương tự cũng áp dụng cho các tệp thông điệp JS hoặc TS, vốn quy tắc không đọc được.

## Cài đặt

```bash
pnpm add -D @intlayer/sync-json-plugin
# hoặc
npm i -D @intlayer/sync-json-plugin
```

## Plugins

Gói này cung cấp hai plugin:

- `loadJSON`: Nạp các tệp JSON vào từ điển Intlayer.
  - Plugin này dùng để nạp các tệp JSON từ một nguồn vào từ điển Intlayer. Nó có thể quét toàn bộ codebase và tìm các tệp JSON cụ thể.
    Plugin này có thể được dùng
    - nếu bạn dùng một thư viện i18n buộc JSON phải nằm ở vị trí cố định (ví dụ: `next-intl`, `i18next`, `react-intl`, `vue-i18n`, v.v.), nhưng bạn muốn đặt khai báo nội dung ở bất cứ đâu trong codebase.
    - Cũng có thể dùng khi bạn muốn lấy thông điệp từ một nguồn từ xa (ví dụ: Intlayer Studio, một API, v.v.) và lưu chúng trong các tệp JSON.

  > Về bên trong, plugin này quét toàn bộ codebase, tìm các tệp JSON cụ thể và nạp chúng vào từ điển Intlayer.
  > Lưu ý rằng plugin này không ghi kết quả và bản dịch trở lại các tệp JSON.

- `syncJSON`: Đồng bộ các tệp JSON với từ điển Intlayer.
  - Plugin này dùng để đồng bộ các tệp JSON với từ điển Intlayer. Nó có thể quét vị trí được chỉ định và nạp các tệp JSON khớp với mẫu. Plugin hữu ích khi bạn muốn có lợi ích của Intlayer trong khi vẫn dùng một thư viện i18n khác.

## Sử dụng cả hai plugin

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON, syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Keep your current JSON files in sync with Intlayer dictionaries
  plugins: [
    /**
     * Will load all the JSON files in the src that match the pattern {key}.i18n.json
     */
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      locale: Locales.ENGLISH,
      priority: 1, // Ensures these JSON files take precedence over files at `./locales/en/${key}.json`
      format: "intlayer", // Format of the JSON content
    }),
    /**
     * Will load, and write the output and translations back to the JSON files in the locales directory
     */
    syncJSON({
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      priority: 0,
      format: "i18next",
    }),
  ],
};

export default config;
```

## Plugin `syncJSON`

### Bắt đầu nhanh

Thêm plugin vào `intlayer.config.ts` và trỏ nó tới cấu trúc JSON hiện có của bạn.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Giữ cho các tệp JSON hiện tại của bạn đồng bộ với từ điển Intlayer
  plugins: [
    syncJSON({
      // Bố cục theo từng locale, từng namespace (ví dụ: next-intl, i18next với namespaces)
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      format: "icu",
    }),
  ],
};

export default config;
```

Phương án thay thế: một tệp duy nhất cho mỗi locale (thường dùng với i18next/react-intl):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./locales/${locale}.json`,
    }),
  ],
};

export default config;
```

#### Cách thức hoạt động

- Read: plugin khám phá các tệp JSON từ builder `source` của bạn và tải chúng dưới dạng từ điển Intlayer.
- Write: sau khi builds và fills, nó ghi JSON được localize trở lại cùng các đường dẫn (với một dòng mới cuối cùng để tránh vấn đề định dạng).
- Auto‑fill: Chạy `intlayer fill` cập nhật chỉ các bản dịch bị thiếu trong các tệp JSON của bạn theo mặc định.

API:

```ts
syncJSON({
  source: ({ key, locale }) => string, // bắt buộc
  location?: string, // 'local' | 'hybrid' | 'remote' (mặc định: `dictionary.location` trong cấu hình), hoặc một tên tự đặt cho nguồn
  priority?: number, // ưu tiên tùy chọn để giải quyết xung đột, mặc định: 0
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // formatter tùy chọn, được sử dụng cho tính tương thích runtime của intlayer
  splitKeys?: boolean | 'key-prefix', // tùy chọn, chia một tệp duy nhất thành một từ điển cho mỗi khóa cấp cao nhất (tự động phát hiện)
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Chỉ định bộ định dạng sẽ được sử dụng cho nội dung từ điển khi đồng bộ hóa các tệp JSON. Điều này cho phép sử dụng các cú pháp định dạng thông báo khác nhau tương thích với runtime Intlayer.

- `undefined`: Không sử dụng bộ định dạng nào, nội dung JSON sẽ được sử dụng nguyên trạng.
- `'intlayer'`: Bộ định dạng Intlayer mặc định (mặc định).
- `'icu'`: Sử dụng định dạng thông báo ICU (tương thích với các thư viện như react-intl, next-intl).
- `'i18next'`: Sử dụng định dạng thông báo i18next (tương thích với i18next, next-i18next, Solid-i18next).
- `'vue-i18n'`: Cú pháp thông điệp của vue-i18n.

> Lưu ý rằng việc sử dụng bộ định dạng sẽ chuyển đổi nội dung JSON của bạn ở đầu vào và đầu ra. Đối với các quy tắc JSON phức tạp như số nhiều ICU, việc phân tích có thể không đảm bảo ánh xạ 1 đối 1 giữa đầu vào và đầu ra.
> Nếu bạn không sử dụng runtime Intlayer, bạn có thể muốn không thiết lập bộ định dạng.

**Ví dụ:**

```ts
syncJSON({
  source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
  format: "i18next", // Sử dụng định dạng i18next để tương thích
}),
```

#### `splitKeys` (boolean)

Kiểm soát liệu một tệp JSON duy nhất mà **các khóa cấp đầu tiên là các namespace** có nên trở thành một từ điển cho mỗi khóa cấp cao nhất, thay vì một từ điển duy nhất chứa toàn bộ tệp.

Điều này phù hợp với mô hình namespace của các thư viện như `next-intl` và `react-intl`, nơi một tệp `messages/{locale}.json` nhóm nhiều namespace theo các khóa cấp đầu tiên của nó, mỗi khóa được xử lý độc lập (ví dụ: `useTranslations('Hero')` phân giải thành từ điển `Hero`).

- `undefined` (mặc định): **tự động phát hiện**, tệp được chia khi mẫu `source` không có phân đoạn `{key}` (một tệp chứa mọi namespace), và được giữ dưới dạng một từ điển duy nhất nếu không (một tệp cho mỗi khóa).
- `true`: luôn chia mỗi khóa cấp cao nhất thành từ điển riêng của nó.
- `false`: không bao giờ chia; toàn bộ tệp trở thành một từ điển duy nhất.
- `'key-prefix'`: đoạn đầu tiên (trước dấu chấm) của mỗi id đặt tên cho từ điển (`footer.github` là khóa `github` của `footer`).

Với một tệp `messages/{locale}.json` duy nhất:

```json fileName="messages/en.json"
{
  "Hero": { "title": "Full-stack developer" },
  "Nav": { "work": "Work", "about": "About" },
  "About": { "lead": "I build apps end to end." }
}
```

```ts fileName="intlayer.config.ts"
syncJSON({
  format: "icu",
  source: ({ locale }) => `./messages/${locale}.json`,
  // splitKeys: true, // implied because the pattern has no `{key}` segment
}),
```

Điều này tạo ra ba từ điển (`Hero`, `Nav`, và `About`) do đó `useTranslations('Hero')` (next-intl) phân giải chính xác. Khi ghi lại, tất cả các namespace được tập hợp lại vào cùng một tệp theo từng locale.

> Khi bạn giữ phân đoạn `{key}` rõ ràng trong `source` của mình (ví dụ: `./locales/${locale}/${key}.json`), mỗi tệp đã là một namespace, vì vậy việc chia tách bị tắt theo mặc định.

### Nhiều nguồn JSON và mức độ ưu tiên

Bạn có thể thêm nhiều plugin `syncJSON` để đồng bộ các nguồn JSON khác nhau. Điều này hữu ích khi dự án có nhiều thư viện i18n hoặc nhiều cấu trúc JSON khác nhau.

#### Hệ thống ưu tiên

Khi nhiều plugin cùng nhắm tới một khóa từ điển, tham số `priority` quyết định plugin nào được ưu tiên:

- Số ưu tiên cao hơn thắng số thấp hơn
- Mức ưu tiên mặc định của tệp `.content` là `0`
- Mức ưu tiên mặc định của plugin là `0`
- Các plugin cùng mức ưu tiên được xử lý theo thứ tự xuất hiện trong cấu hình

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Nguồn JSON chính (ưu tiên cao nhất)
    syncJSON({
      format: "i18next",
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      location: "main-translations",
      priority: 10,
    }),

    // Nguồn JSON dự phòng (ưu tiên thấp hơn)
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./fallback-locales/${locale}.json`,
      location: "fallback-translations",
      priority: 5,
    }),

    // Nguồn JSON kế thừa (ưu tiên thấp nhất)
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.json`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Plugin Load JSON

### Bắt đầu nhanh

Thêm plugin vào `intlayer.config.ts` để nạp các tệp JSON hiện có thành từ điển Intlayer. Plugin này chỉ đọc (không ghi ra đĩa):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Ingest JSON messages located anywhere in your source tree
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      // Load a single locale per plugin instance (defaults to the config defaultLocale)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

Cách khác: bố cục theo từng locale, vẫn chỉ đọc (chỉ locale được chọn được nạp):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadJSON({
      // Only files for Locales.FRENCH will be loaded from this pattern
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### Cách hoạt động

- Phát hiện: dựng glob từ builder `source` và thu thập các tệp JSON khớp.
- Nạp: nạp mỗi tệp JSON thành một từ điển Intlayer với `locale` đã cung cấp.
- Chỉ đọc: không ghi hay định dạng tệp đầu ra; dùng `syncJSON` nếu cần đồng bộ hai chiều.
- Auto‑fill: không có. Các tệp chỉ đọc, nên `intlayer fill` báo lỗi cho chúng. Hãy dùng `syncJSON` để điền.

### API

```ts
loadJSON({
  // Build paths to your JSON. `locale` is optional if your structure has no locale segment
  source: ({ key, locale }) => string,

  // Target locale for the dictionaries loaded by this plugin instance
  // Defaults to configuration.internationalization.defaultLocale
  locale?: Locale,

  // Optional label to identify the source
  location?: string, // 'local' | 'hybrid' | 'remote' (mặc định: `dictionary.location` trong cấu hình), hoặc một tên tự đặt cho nguồn

  // Priority used for conflict resolution against other sources
  priority?: number, // default: 0

  // Optional formatter for the JSON content
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // default: 'intlayer'

  // Split a single file into one dictionary per top-level key (auto-detected)
  splitKeys?: boolean | 'key-prefix',
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Chỉ định bộ định dạng sẽ được sử dụng cho nội dung từ điển khi tải các tệp JSON. Điều này cho phép sử dụng các cú pháp định dạng thông báo khác nhau tương thích với các thư viện i18n khác nhau.

- `'intlayer'`: Bộ định dạng Intlayer mặc định (mặc định).
- `'icu'`: Sử dụng định dạng thông báo ICU (tương thích với các thư viện như react-intl, next-intl).
- `'i18next'`: Sử dụng định dạng thông báo i18next (tương thích với i18next, next-i18next, Solid-i18next).
- `'vue-i18n'`: Cú pháp thông điệp của vue-i18n.

**Ví dụ:**

```ts
loadJSON({
  source: ({ key }) => `./src/**/${key}.i18n.json`,
  locale: Locales.ENGLISH,
  format: "icu", // Sử dụng định dạng ICU để tương thích
}),
```

#### `splitKeys` (boolean)

Hành vi tương tự như trong [`syncJSON`](#splitkeys-boolean): khi một tệp JSON duy nhất nhóm nhiều namespace theo các khóa cấp đầu tiên của nó, mỗi khóa cấp cao nhất sẽ trở thành từ điển riêng của nó.

- `undefined` (mặc định): **tự động phát hiện**, chia khi mẫu `source` không có phân đoạn `{key}`, nếu không thì là một từ điển duy nhất.
- `true` / `false`: buộc hoặc tắt chia tách.

```ts
loadJSON({
  source: ({ locale }) => `./messages/${locale}.json`,
  format: "icu",
  // splitKeys auto-enabled: `Hero`, `Nav`, `About`, … each become a dictionary
}),
```

### Hành vi và quy ước

- Nếu mask `source` có placeholder locale, chỉ các tệp của `locale` được chọn mới được nạp.
- Nếu không có phân đoạn `{key}` trong mặt nạ của bạn, mỗi khóa cấp cao nhất của tệp sẽ trở thành từ điển riêng của nó theo mặc định (xem [`splitKeys`](#splitkeys-boolean)). Đặt `splitKeys: false` để thay vào đó tải toàn bộ tệp dưới dạng một từ điển `index` duy nhất.
- Khóa được suy ra từ đường dẫn tệp bằng cách thay placeholder `{key}` trong builder `source`.
- Plugin chỉ dùng các tệp tìm thấy và không tự tạo locale hay khóa còn thiếu.
- Plugin không đặt đường dẫn `fill`: `intlayer fill` không ghi vào các tệp này.

## Giải quyết xung đột

Khi cùng một khóa dịch tồn tại trong nhiều nguồn JSON:

1. Plugin có mức ưu tiên cao nhất quyết định giá trị cuối cùng
2. Các nguồn ưu tiên thấp hơn được dùng làm dự phòng cho khóa còn thiếu
3. Nhờ vậy bạn có thể giữ các bản dịch cũ trong khi chuyển dần sang cấu trúc mới

## CLI

Các tệp JSON được đồng bộ sẽ được coi như các tệp `.content` khác. Điều đó có nghĩa là tất cả các lệnh intlayer sẽ có sẵn cho các tệp JSON được đồng bộ. Bao gồm:

- `intlayer content test` để kiểm tra xem có bản dịch nào bị thiếu không
- `intlayer content list` để liệt kê các tệp JSON được đồng bộ
- `intlayer fill` để điền các bản dịch bị thiếu
- `intlayer push` để đẩy các tệp JSON được đồng bộ lên
- `intlayer pull` để kéo các tệp JSON được đồng bộ về

Xem [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) để biết thêm chi tiết.

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)

## Hạn chế (hiện tại)

- Phép chèn và số nhiều chỉ đến được thư viện bên thứ ba thông qua `format`. Nội dung mà cú pháp của thư viện không biểu diễn được sẽ bị từ chối.
- Trình chỉnh sửa trực quan chưa có sẵn cho các runtime không phải Intlayer.
- Chỉ ghi JSON: các tệp thông điệp JS và TS được đọc, không bao giờ bị ghi.

## Tại sao điều này lại quan trọng

- Ứng dụng của bạn giữ nguyên thư viện i18n hiện tại: không phải viết lại component nào.
- Các thông điệp còn thiếu trong tệp JSON được dịch bằng Intlayer CLI, trong CI hoặc với nhà cung cấp AI của riêng bạn.
- Bạn có thể khai báo nội dung mới trong tệp `.content` bên cạnh các tệp JSON, rồi chuyển sang Intlayer từng bước.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có còn cần plugin sync JSON của Intlayer trong v10 không?">

Với phần lớn dự án thì không. Một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) đọc và ghi cùng các tệp JSON mà không cần package thêm, và `npx intlayer config migrate` chuyển đổi các lệnh `syncJSON` và `loadJSON` của bạn. Giữ plugin nếu ứng dụng tự đọc các tệp JSON và cần các khóa chỉ khai báo trong tệp `.content` được sao chép vào đó, hoặc nếu message nằm trong tệp JS hay TS.

</Question>

<Question title="Tại sao message ICU hoặc i18next bị thay đổi sau khi sync tệp JSON?">

Khi đặt `format`, plugin chuyển đổi message cả khi đọc vào lẫn ghi ra. Với cú pháp phức tạp như số nhiều ICU, vòng chuyển đổi đó có thể không trả lại đúng chuỗi gốc. Nếu ứng dụng không dùng runtime Intlayer để đọc các message này, hãy để `format` không đặt trong `syncJSON`, để không có chuyển đổi ICU hay i18next nào áp dụng lên chuỗi của bạn.

</Question>

</FAQ>
