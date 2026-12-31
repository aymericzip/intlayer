---
createdAt: 2024-08-13
updatedAt: 2026-12-30
priority: 8
title: "Cấu hình Intlayer (intlayer.config.ts)"
description: Tìm hiểu cách cấu hình Intlayer cho ứng dụng của bạn. Hiểu các cài đặt và tùy chọn khác nhau có sẵn để tùy chỉnh Intlayer theo nhu cầu của bạn.
keywords:
  - cấu hình
  - cài đặt
  - tùy chỉnh
  - Intlayer
  - tùy chọn
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.1.0
    date: 2026-12-30
    changes: "Thêm `analytics.deviceSignature` và `analytics.auth`"
  - version: 10.0.0
    date: 2026-12-30
    changes: "Thêm các AI provider `claude-code`, `codex` và `opencode`. Chuyển `studio.backendURL` sang `auth.backendURL`, key cũ vẫn hoạt động"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Thay thế các thư mục của `system` (`dictionariesDir`, `mainDir`, `cacheDir`…) bằng `system.dir`: mọi thư mục được tạo đều suy ra từ nó. Chạy `npx intlayer config migrate` để cập nhật tệp cấu hình. Thay `system.codeDir` và `system.excludedPath` bằng `code` và `exclude` của content rules. Chuyển `codeDir`, `excludedPath` và `outputFormat` sang `system`, đổi tên `liveSync` thành `liveContent`. `excludedPath` mặc định loại trừ `out` và các output build khác, đọc tên như một `.gitignore` và cũng áp dụng cho việc trích xuất. Ghi tài liệu cho `flags`, `experiments` và `database`. Thay `content.contentDir`, `content.fileExtensions`, `compiler.output`, `compiler.noMetadata`, `compiler.dictionaryKeyPrefix`, `dictionary.fill` và các plugin sync bằng content rules. `codeDir` và `excludedPath` chuyển sang `system`, `watch` và `formatCommand` sang `build`. `editor` được tách thành `auth`, `editor`, `studio` và `liveContent`: thông tin xác thực và `applicationURL` chuyển sang `auth`, `cmsURL` và `backendURL` sang `studio`, các trường `liveSync*` sang `liveContent`, và `editorURL` trở thành `editor.url`. Chạy `npx intlayer config migrate` để cập nhật file cấu hình. `liveSyncURL` là tùy chọn và chỉ nhận một origin: các route live nằm dưới `/_intlayer`, trên origin của trang khi không đặt. `liveSyncPort` mặc định là port của `liveSyncURL`"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Mặc định loại trừ các tệp test và spec trong `excludedPath`"
  - version: 9.10.0
    date: 2026-12-04
    changes: "Thêm trường `preset` để kế thừa các tệp cấu hình"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Trích xuất `description` theo mặc định; thêm các tùy chọn `compiler.extractAttributes`, `compiler.extractComponentProps` và `compiler.cache`"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Bật phân tích theo mặc định khi `@intlayer/analytics` được cài đặt"
  - version: 9.1.3
    date: 2026-08-06
    changes: "Chuyển `routing.enableProxy` thành ba trạng thái: không đặt (auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "Thêm cấu hình `analytics`. Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "Thêm tùy chọn `format` vào cấu hình từ điển"
  - version: 8.9.4
    date: 2026-05-12
    changes: "Thêm hỗ trợ cho nhà cung cấp LM Studio"
  - version: 8.7.0
    date: 2026-04-07
    changes: "Thêm tùy chọn `minify` và `prune` vào cấu hình build. Thêm tùy chọn `currentDomain`"
  - version: 8.4.0
    date: 2026-03-20
    changes: "Thêm hỗ trợ định nghĩa đường dẫn theo từng locale cho 'compiler.output' và 'dictionary.fill'"
  - version: 8.3.0
    date: 2026-03-11
    changes: "Di chuyển 'baseDir' từ cấu hình 'content' sang cấu hình 'system'"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Cập nhật các tùy chọn compiler, thêm hỗ trợ cho 'output' và 'noMetadata'"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Cập nhật các tùy chọn compiler"
  - version: 8.1.5
    date: 2026-02-23
    changes: "Thêm tùy chọn compiler 'build-only' và dictionary key prefix"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Thêm hỗ trợ cho các nhà cung cấp Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face và Together AI"
  - version: 8.0.5
    date: 2026-02-06
    changes: "Thêm `dataSerialization` vào cấu hình AI"
  - version: 8.0.0
    date: 2026-01-24
    changes: "Đổi tên chế độ import `live` thành `fetch` để mô tả tốt hơn cơ chế cơ bản. Di chuyển cấu hình build `importMode` vào cấu hình `dictionary`. Thêm tùy chọn `rewrite` vào cấu hình routing. Tách cấu hình hệ thống khỏi cấu hình nội dung. Di chuyển các đường dẫn nội bộ sang thuộc tính `system`. Thêm `codeDir` để tách các tệp nội dung khỏi các chuyển đổi mã (code transformations). Thêm các tùy chọn dictionary `location` và `schema`"
  - version: 7.5.1
    date: 2026-01-10
    changes: "Thêm hỗ trợ cho các định dạng tệp JSON5 và JSONC"
  - version: 7.5.0
    date: 2025-12-17
    changes: "Thêm tùy chọn `buildMode`"
  - version: 7.0.0
    date: 2025-10-25
    changes: "Thêm cấu hình `dictionary`. Thay thế `middleware` bằng cấu hình `routing`. Thêm tùy chọn `formatCommand`"
  - version: 6.2.0
    date: 2025-10-12
    changes: "Cập nhật tùy chọn `excludedPath`"
  - version: 6.0.2
    date: 2025-09-23
    changes: "Thêm tùy chọn `outputFormat`"
  - version: 6.0.0
    date: 2025-09-21
    changes: "Loại bỏ các trường `dictionaryOutput` và `i18nextResourcesDir`. Thêm chế độ import `live`. Thay thế trường `hotReload` bằng `liveSync` và thêm các trường `liveSyncPort`, `liveSyncURL`"
  - version: 5.6.1
    date: 2025-07-25
    changes: "Thay thế tùy chọn `activateDynamicImport` bằng `importMode`"
  - version: 5.6.0
    date: 2025-07-13
    changes: "Thay đổi `contentDir` mặc định từ `['src']` thành `['.']`"
  - version: 5.5.11
    date: 2025-06-29
    changes: "Thêm các lệnh `docs`"
author: aymericzip
---

# Cấu hình

## Tổng quan

Tệp cấu hình Intlayer kiểm soát quốc tế hóa, định tuyến, xử lý nội dung và build. Trang này mô tả từng thuộc tính.

## Mục lục

<TOC/>

## Hỗ trợ Tệp Cấu hình

Intlayer chấp nhận các định dạng tệp cấu hình JSON, JS, MJS và TS:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## Ví dụ Tệp Cấu hình

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { z } from "zod";

/**
 * Ví dụ về tệp cấu hình Intlayer với tất cả các tùy chọn có sẵn.
 */
const config: IntlayerConfig = {
  /**
   * Tạo cấu hình dựa trên một tệp cấu hình Intlayer khác.
   * Đường dẫn được phân giải từ tệp khai báo nó
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * Cấu hình cài đặt quốc tế hóa.
   */
  internationalization: {
    /**
     * Danh sách các locale được hỗ trợ trong ứng dụng.
     * Mặc định: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * Danh sách các locale bắt buộc phải được định nghĩa trong mỗi dictionary.
     * Nếu để trống, tất cả các locale đều bắt buộc trong chế độ `strict`.
     * Mặc định: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * Mức độ nghiêm ngặt cho nội dung quốc tế hóa.
     * - "strict": Báo lỗi nếu thiếu các locale đã khai báo hoặc nếu khai báo các locale không có sẵn.
     * - "inclusive": Cảnh báo nếu thiếu các locale đã khai báo.
     * - "loose": Chấp nhận bất kỳ locale nào hiện có.
     * Mặc định: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * Locale mặc định được sử dụng làm dự phòng nếu locale được yêu cầu không khả dụng.
     * Mặc định: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * Cài đặt kiểm soát các hoạt động của dictionary và hành vi khi thiếu nội dung.
   */
  dictionary: {
    /**
     * Kiểm soát cách các dictionary được import.
     * - "static": Import tĩnh tại thời điểm build.
     * - "dynamic": Import động bằng cách sử dụng Suspense.
     * - "fetch": Được lấy khi chạy từ Live Content.
     * Mặc định: "static"
     */
    importMode: "static",

    /**
     * Định dạng thông điệp mặc định của các dictionary.
     * - "intlayer": định dạng Intlayer gốc.
     * - "icu": định dạng thông điệp ICU (next-intl, react-intl…).
     * - "i18next": định dạng nội suy của i18next.
     * - "vue-i18n": định dạng vue-i18n.
     * - "po": định dạng GNU gettext.
     * Mặc định: "intlayer"
     */
    format: "intlayer",

    /**
     * Vị trí vật lý của các tệp dictionary.
     * - "local": Được lưu trữ trong hệ thống tệp cục bộ.
     * - "remote": Được lưu trữ trong Intlayer Studio.
     * - "hybrid": Được lưu trữ cả cục bộ và trong Intlayer Studio.
     * - "plugin" (hoặc bất kỳ chuỗi tùy chỉnh nào): Được cung cấp bởi một plugin hoặc nguồn tùy chỉnh.
     * Mặc định: "hybrid"
     */
    location: "hybrid",

    /**
     * Liệu có tự động chuyển đổi nội dung (ví dụ: Markdown sang HTML).
     * Mặc định: false
     */
    contentAutoTransformation: false,
  },

  /**
   * Cấu hình routing và middleware.
   */
  routing: {
    /**
     * Chiến lược routing theo từng locale.
     * - "prefix-no-default": Tiền tố cho tất cả các locale ngoại trừ mặc định (ví dụ: /dashboard, /fr/dashboard).
     * - "prefix-all": Tiền tố cho tất cả các locale (ví dụ: /en/dashboard, /fr/dashboard).
     * - "no-prefix": Không có locale trong URL.
     * - "search-params": Sử dụng ?locale=...
     * Mặc định: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Bật proxy định tuyến locale của Intlayer (middleware).
     * Xử lý phát hiện locale, chuyển hướng và ghi lại URL ở dev, preview và SSR.
     * - không đặt (auto): máy chủ dev và preview giữ định tuyến theo URL bằng cách bỏ qua
     *   locale lưu trong cookie và header. Tiền tố vẫn được phân giải, locale vẫn được lưu,
     *   và phát hiện Accept-Language vẫn áp dụng. Ở production hoạt động như `true`.
     * - true: hành vi đầy đủ trong mọi môi trường.
     * - false: không định tuyến locale.
     * Mặc định: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * Nơi lưu trữ locale được người dùng chọn.
     * Tùy chọn: 'cookie', 'localStorage', 'sessionStorage', 'header' hoặc một mảng của chúng.
     * Mặc định: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * Đường dẫn cơ sở của URL ứng dụng.
     * Mặc định: ""
     */
    basePath: "",

    /**
     * Các quy tắc URL rewrite tùy chỉnh cho các đường dẫn cụ thể theo locale.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * Ánh xạ các locale với tên máy chủ tên miền để routing dựa trên tên miền.
     * URL cho các locale này sẽ là tuyệt đối (ví dụ: https://intlayer.cn/).
     * Tên miền ngụ ý locale, vì vậy không có tiền tố locale nào được thêm vào đường dẫn.
     * Mặc định: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * Nơi chứa nội dung: file `.content`, file thông điệp của một thư viện,
   * đích trích xuất và đích dịch AI.
   * Mặc định: tất cả file `.content.*` của dự án.
   */
  content: [
    {
      // Nội dung trích xuất từ component được đặt cạnh chúng
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // File thông điệp của một thư viện hiện có
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
      // Các đường dẫn bị loại trừ. Đặt giá trị sẽ thay thế danh sách mặc định
      exclude: ["**/node_modules/**", "**/*.stories.*"],
    },
    {
      // Code nằm ngoài dự án, chẳng hạn một design system
      code: "../../packages/design-system/src/**",
    },
  ],

  /**
   * Thông tin xác thực kết nối dự án với nền tảng Intlayer.
   */
  auth: {
    /**
     * Access key của dự án, lấy từ Intlayer Studio.
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * URL ứng dụng của bạn để xác thực origin.
     * Mặc định: undefined
     */
    applicationURL: "http://localhost:3000",

    /**
     * URL của máy chủ API backend.
     * Mặc định: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",
  },

  /**
   * Cấu hình Visual Editor.
   */
  editor: {
    /**
     * Liệu Visual Editor có được bật hay không.
     * Mặc định: false
     */
    enabled: true,

    /**
     * Cổng của máy chủ editor cục bộ.
     * Mặc định: 8000
     */
    port: 8000,

    /**
     * URL công khai của editor.
     * Mặc định: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Cấu hình Intlayer Studio.
   */
  studio: {
    /**
     * Tải các dictionary của Intlayer Studio khi build.
     * Mặc định: true
     */
    enabled: true,

    /**
     * URL của Intlayer Studio.
     * Mặc định: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * Bên nào thắng khi một dictionary tồn tại cả ở local lẫn trong Studio.
     * Mặc định: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Cấu hình Live Content.
   *
   * Cập nhật nội dung ứng dụng của bạn trên production
   * mà không cần build lại hay deploy lại.
   */
  liveContent: {
    /**
     * Có bật cập nhật nội dung khi chạy hay không.
     * Mặc định: false
     */
    enabled: true,
  },

  /**
   * Cấu hình phân tích (analytics).
   */
  analytics: {
    /**
     * Có bật thu thập dữ liệu phân tích hay không (lượt xem trang, hiển thị nội dung, sự kiện A/B).
     * Yêu cầu đã cài đặt `@intlayer/analytics` và thiết lập `auth.clientId` để phục vụ việc quy kết (attribution).
     * Mặc định: true
     */
    enabled: true,

    /**
     * Số mili giây giữa các lần gửi hàng loạt tự động đến backend.
     * Mặc định: 20000
     */
    flushInterval: 20000,

    /**
     * Tỷ lệ phiên được ghi lại, từ 0 (không có) đến 1 (tất cả).
     * Mặc định: 1
     */
    sampleRate: 1,

    /**
     * Đọc các đặc điểm của thiết bị (màn hình, nhân bộ xử lý, nền tảng…) để nhận ra thành viên của dự án.
     * Không bao giờ được đọc khi `isCookieEnabled` là `false` trên provider Intlayer.
     * Mặc định: false
     */
    deviceSignature: false,

    /**
     * Giữ cùng một lượt truy cập giữa các tên miền phụ, bằng cookie `INTLAYER_SESSION`.
     * Không bao giờ được ghi khi `isCookieEnabled` là `false` trên provider Intlayer.
     * Mặc định: false
     */
    crossDomain: false,

    /**
     * Người dùng đã đăng nhập của ứng dụng, truyền cho `identify()`.
     */
    auth: {
      /**
       * Các issuer tin cậy của JWT người dùng.
       * Mặc định: Các issuer của `database.auth.jwt`
       */
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },

  /**
   * Cài đặt cho các bản dịch và thế hệ (generation) bằng AI.
   */
  ai: {
    /**
     * Nhà cung cấp AI được sử dụng.
     * Tùy chọn: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'googlegenerativeai', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai', 'claude-code', 'codex', 'opencode'
     * Mặc định: 'openai'
     */
    provider: "openai",

    /**
     * Model được sử dụng cho nhà cung cấp đã chọn.
     */
    model: "gpt-5.6-terra",

    /**
     * Khóa API cho nhà cung cấp.
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * Ngữ cảnh toàn cầu để hướng dẫn AI khi tạo bản dịch.
     */
    applicationContext: "Đây là một ứng dụng đặt vé du lịch.",

    /**
     * URL cơ sở cho AI API.
     */
    baseURL: "http://localhost:3000",

    /**
     * Tuần tự hóa dữ liệu (Data Serialization)
     *
     * Tùy chọn:
     * - "json": mặc định, đáng tin cậy; sử dụng nhiều token hơn.
     * - "toon": nhanh hơn, ít token hơn, kém ổn định hơn JSON.
     *
     * Mặc định: "json"
     */
    dataSerialization: "json",
  },

  /**
   * Cài đặt build và tối ưu hóa.
   */
  build: {
    /**
     * Chế độ thực thi build.
     * - "auto": Tự động build trong quá trình build ứng dụng.
     * - "manual": Yêu cầu lệnh build rõ ràng.
     * Mặc định: "auto"
     */
    mode: "auto",

    /**
     * Liệu có theo dõi các thay đổi và tạo lại các dictionary trong quá trình phát triển (development).
     * Mặc định: true
     */
    watch: true,

    /**
     * Lệnh để format các file nội dung mà Intlayer ghi.
     */
    formatCommand: 'npx prettier --write "{{file}}"',

    /**
     * Liệu có tối ưu hóa gói ứng dụng bằng cách loại bỏ các dictionary không được sử dụng.
     * Mặc định: true trong production
     */
    optimize: true,

    /**
     * Nén (Minify) các từ điển để giảm kích thước bundle.
     * Mặc định: false
     *
     * Lưu ý:
     * - Tùy chọn này sẽ bị bỏ qua nếu `optimize` bị tắt.
     * - Tùy chọn này sẽ bị bỏ qua nếu `editor.enabled` là true.
     */
    minify: false,

    /**
     * Loại bỏ (Purge) các khóa không sử dụng trong từ điển.
     * Mặc định: false
     *
     * Lưu ý:
     * - Tùy chọn này sẽ bị bỏ qua nếu `optimize` bị tắt.
     */
    purge: false,

    /**
     * Nhóm các phần từ điển theo ngôn ngữ dựa trên ranh giới tách mã sử dụng
     * chúng, để một trang tải lười lấy nội dung của nó trong một yêu cầu duy nhất.
     * Mặc định: true
     *
     * Lưu ý:
     * - Chỉ áp dụng cho các từ điển dùng `importMode: 'dynamic'`.
     */
    chunkGrouping: true,

    /**
     * Tải từ điển cùng với phần mã sử dụng nó, thay vì lấy về sau khi phần mã đó
     * render. Việc đọc được render đồng bộ thay vì bị treo, nên điều hướng không
     * còn nhấp nháy trạng thái đang tải.
     * Mặc định: true
     *
     * Lưu ý:
     * - Chỉ ngôn ngữ đã xác định mới được chờ, nên trang chỉ tải đúng ngôn ngữ mà
     *   nó hiển thị.
     */
    dictionariesPreload: true,

    /**
     * Liệu có thực hiện kiểm tra kiểu dữ liệu TypeScript trong quá trình build.
     * Mặc định: false
     */
    checkTypes: false,
  },

  /**
   * Cấu hình Logger.
   */
  log: {
    /**
     * Mức độ ghi log.
     * - "default": Ghi log tiêu chuẩn.
     * - "verbose": Ghi log gỡ lỗi (debug) chi tiết.
     * - "disabled": Tắt ghi log.
     * Mặc định: "default"
     */
    mode: "default",

    /**
     * Tiền tố cho tất cả các thông báo trong log.
     * Mặc định: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * Cấu hình hệ thống (cho mục đích nâng cao)
   */
  system: {
    /**
     * Định dạng của các entry point dictionary được tạo.
     * Mặc định: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * Thư mục chứa mọi tệp do Intlayer tạo ra, tương đối với `baseDir`.
     * Mặc định: ".intlayer"
     */
    dir: ".intlayer",
  },

  /**
   * Cấu hình Compiler (cho mục đích nâng cao)
   */
  compiler: {
    /**
     * Liệu compiler có được bật hay không.
     *
     * - false: tắt compiler.
     * - true: bật compiler.
     * - "build-only": bỏ qua compiler trong quá trình phát triển để khởi động nhanh hơn.
     *
     * Mặc định: false
     */
    enabled: true,

    /**
     * Liệu có lưu các component sau khi chúng đã được chuyển đổi.
     * Theo cách này, compiler có thể được chạy một lần để chuyển đổi ứng dụng và sau đó gỡ bỏ.
     */
    saveComponents: false,
  },

  /**
   * Các schema Zod, theo tên.
   * - Xác thực nội dung của một dictionary (trường `schema` của nó).
   * - Định nghĩa các bảng của Intlayer Database (xem `database`).
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
    product: z.object({
      name: z.string(),
      price: z.number(),
    }),
  },

  /**
   * Intlayer Database: các schema trở thành bảng và các tùy chọn của chúng.
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * Feature flag, theo key. Đọc chúng bằng `useFlag` hoặc `getFlag`.
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * Các thử nghiệm trên flag: ai nhận giá trị nào,
   * cùng các dictionary và bảng đi theo flag.
   */
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"],
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

## Hướng dẫn Tham khảo Cấu hình

### Cấu hình Quốc tế hóa (Internationalization)

Xác định các cài đặt liên quan đến quốc tế hóa, bao gồm các locale có sẵn và locale mặc định.

| Trường            | Mô tả                                                                             | Kiểu dữ liệu | Mặc định            | Ví dụ                | Nhận xét                                                                                                                                                                                                                                                                                                  |
| ----------------- | --------------------------------------------------------------------------------- | ------------ | ------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | Danh sách các locale được hỗ trợ trong ứng dụng.                                  | `string[]`   | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                           |
| `requiredLocales` | Danh sách các locale bắt buộc trong ứng dụng.                                     | `string[]`   | `[]`                | `[]`                 | • Nếu để trống, tất cả các locale đều bắt buộc trong chế độ `strict`.<br/>• Đảm bảo rằng các locale bắt buộc cũng được định nghĩa trong trường `locales`.                                                                                                                                                 |
| `strictMode`      | Đảm bảo thực thi mạnh mẽ các nội dung quốc tế hóa bằng TypeScript.                | `string`     | `'inclusive'`       |                      | • Nếu `"strict"`: Việc định nghĩa mọi locale đã khai báo là bắt buộc cho hàm `t` - báo lỗi nếu thiếu hoặc nếu chưa khai báo.<br/>• Nếu `"inclusive"`: Cảnh báo cho các locale bị thiếu nhưng cho phép sử dụng các locale hiện có chưa khai báo.<br/>• Nếu `"loose"`: Chấp nhận bất kỳ locale nào hiện có. |
| `defaultLocale`   | Locale mặc định được sử dụng làm dự phòng nếu locale được yêu cầu không khả dụng. | `string`     | `Locales.ENGLISH`   | `'en'`               | Được sử dụng để xác định locale nếu không được chỉ định trong URL, cookie hoặc header.                                                                                                                                                                                                                    |

### Cấu hình Auth (Auth)

Định nghĩa các thông tin xác thực kết nối dự án với nền tảng Intlayer (Studio, Live Content, Intlayer Database, feature flag, analytics) và URL của ứng dụng.

| Trường           | Mô tả                                                                                                                                                            | Kiểu dữ liệu                      | Mặc định                    | Ví dụ                                                   | Nhận xét                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | --------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clientId`       | Cho phép các gói intlayer xác thực với backend thông qua oAuth2. Truy cập [Intlayer Studio](https://studio.intlayer.org/projects) để lấy token truy cập của bạn. | `string` &#124; <br/> `undefined` | `undefined`                 |                                                         | Phải được giữ bí mật; sử dụng biến môi trường.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `clientSecret`   | Cho phép các gói intlayer xác thực với backend thông qua oAuth2. Truy cập [Intlayer Studio](https://studio.intlayer.org/projects) để lấy token truy cập của bạn. | `string` &#124; <br/> `undefined` | `undefined`                 |                                                         | Phải được giữ bí mật; sử dụng biến môi trường.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `applicationURL` | URL của ứng dụng, được trình chỉnh sửa trực quan và Studio mở.                                                                                                   | `string`                          | `undefined`                 | `'http://localhost:3000'` <br/> `'https://example.com'` | • Bắt buộc khi có `clientId`. Chỉ các trang thuộc tên miền này và các tên miền phụ của nó mới dùng được khóa công khai: analytics, Live Content trên origin khác và Intlayer Database. Chạy `npx intlayer config push` sau khi thay đổi.<br/>• Mỗi [môi trường](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/projects.md#use-environments) có thể có URL riêng, trên bất kỳ tên miền nào: `npx intlayer config push --env staging`.<br/>• Dùng một dự án cho mỗi ứng dụng. Các dự án có thể [dùng chung từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md#projectids-string). |
| `backendURL`     | URL của máy chủ backend.                                                                                                                                         | `string`                          | `https://back.intlayer.org` | `http://localhost:4000`                                 |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

### Cấu hình Editor (Editor)

Xác định cài đặt cho visual editor, bao gồm cổng máy chủ và trạng thái bật/tắt.

| Trường    | Mô tả                                                       | Kiểu dữ liệu | Mặc định                  | Ví dụ                                                                                           | Nhận xét                                                                                                                                                                                                                                    |
| --------- | ----------------------------------------------------------- | ------------ | ------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Liệu ứng dụng có nên giao tiếp với visual editor hay không. | `boolean`    | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • Nếu `false`, editor sẽ không thể giao tiếp với ứng dụng.<br/>• Vô hiệu hóa tính năng này cho một số môi trường sẽ tăng cường bảo mật.                                                                                                     |
| `port`    | Cổng của máy chủ visual editor.                             | `number`     | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                             |
| `url`     | URL của máy chủ editor.                                     | `string`     | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Được sử dụng để hạn chế các origin có thể giao tiếp với ứng dụng.<br/>• Nếu được đặt thành `'*'`, nó có thể truy cập được từ bất kỳ origin nào.<br/>• Cần thiết nếu cổng bị thay đổi hoặc nếu editor được lưu trữ trên một tên miền khác. |

### Cấu hình Intlayer Studio

Xác định nơi Intlayer Studio chạy và cách các dictionary của nó được hợp nhất với các dictionary cục bộ.

| Trường                       | Mô tả                                                                          | Kiểu dữ liệu | Mặc định                        | Ví dụ                           | Nhận xét                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------ | ------------ | ------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | Tải các dictionary của CMS trong lúc build.                                    | `boolean`    | `true`                          | `false`                         | Cần `auth.clientId` và `auth.clientSecret`.                                                                                                 |
| `url`                        | URL của Intlayer Studio.                                                       | `string`     | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                                             |
| `dictionaryPriorityStrategy` | Chiến lược ưu tiên dictionary khi cả dictionary cục bộ và từ xa đều hiện diện. | `string`     | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: Ưu tiên dictionary từ xa hơn dictionary cục bộ.<br/>• `'local_first'`: Ưu tiên dictionary cục bộ hơn dictionary từ xa. |

### Cấu hình Live Content (Live Content)

Live Content cập nhật nội dung của một ứng dụng đang chạy, kể cả trên production, mà không cần build lại hay deploy lại. Các chỉnh sửa trong Intlayer Studio hoặc trình chỉnh sửa trực quan sẽ đến được các trang đang mở. Xem [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md).

| Trường    | Mô tả                                                                                                  | Kiểu dữ liệu | Mặc định                             | Ví dụ                     | Nhận xét                                                                                                                                         |
| --------- | ------------------------------------------------------------------------------------------------------ | ------------ | ------------------------------------ | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `enabled` | Cập nhật các trang đang mở khi nội dung thay đổi trong Studio, trình chỉnh sửa trực quan hoặc backend. | `boolean`    | `false`                              | `true`                    | • Một bản build không có Live Content sẽ loại code của nó khỏi bundle.<br/>• Các trang đọc nội dung từ `intlayer live`: hãy đặt nó gần ứng dụng. |
| `port`    | Port mà `intlayer live` lắng nghe khi khởi động không kèm port (không có proxy).                       | `number`     | port của `url`, nếu không thì `4000` | `4000`                    |                                                                                                                                                  |
| `url`     | Origin của `intlayer live`, không có path. Các route live luôn nằm dưới `/_intlayer`.                  | `string`     | `undefined` (origin của trang)       | `'http://localhost:4000'` | • Không đặt khi dùng chế độ proxy (`intlayer live 3000:4143`).<br/>• Đặt khi `intlayer live` chạy trên port riêng, và cho React Native.          |

### Cấu hình Phân tích (Analytics)

Xác định các cài đặt liên quan đến phân tích của Intlayer: thu thập dữ liệu về nội dung thực sự được hiển thị cho người dùng (lượt xem trang, hiển thị nội dung) và hỗ trợ thử nghiệm A/B trên nội dung.

Tính năng phân tích là tùy chọn từ chối (opt-out): nó được bật theo mặc định và bắt đầu thu thập ngay khi gói [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md) được cài đặt **và** một khóa dự án (`auth.clientId`) được cấu hình để quy kết. Đặt `analytics.enabled` thành `false`, hoặc không cài gói, thì toàn bộ tích hợp phân tích sẽ bị loại bỏ khỏi gói ứng dụng của bạn (dead-code elimination).

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md)

| Trường            | Mô tả                                                                                                                                                                                                                                                                                             | Kiểu                                                                                    | Mặc định                           | Ví dụ            | Ghi chú                                                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`         | Bật thu thập dữ liệu phân tích (lượt xem trang, hiển thị nội dung, sự kiện A/B).                                                                                                                                                                                                                  | `boolean`                                                                               | `true`                             | `false`          | Yêu cầu đã cài đặt `@intlayer/analytics` và thiết lập `auth.clientId` để phục vụ việc quy kết; nếu không, phân tích vẫn bị vô hiệu hóa ngay cả khi `enabled` là `true`. |
| `flushInterval`   | Số mili giây giữa các lần gửi hàng loạt tự động đến backend.                                                                                                                                                                                                                                      | `number`                                                                                | `20000`                            | `10000`          |                                                                                                                                                                         |
| `sampleRate`      | Tỷ lệ phiên được ghi lại, từ `0` (không có) đến `1` (tất cả).                                                                                                                                                                                                                                     | `number`                                                                                | `1`                                | `0.5`            | Việc lấy mẫu là xác định theo từng phiên, vì vậy một phiên được ghi lại sẽ báo cáo tất cả các sự kiện của nó (không có phễu một phần).                                  |
| `deviceSignature` | Đọc các đặc điểm của thiết bị (màn hình, nhân bộ xử lý, nền tảng, điểm chạm, múi giờ, ngôn ngữ) để nhận ra [thành viên của dự án](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md#nhom-cua-ban).                                                                       | `boolean`                                                                               | `false`                            | `true`           | Không bao giờ được đọc khi tùy chọn `isCookieEnabled` của provider Intlayer là `false`.                                                                                 |
| `crossDomain`     | Giữ [cùng một lượt truy cập giữa các tên miền phụ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md#lượt-truy-cập-giữa-cac-ten-miền-phụ) của trang web, bằng cookie `INTLAYER_SESSION` (30 phút).                                                                       | `boolean`                                                                               | `false`                            | `true`           | Bật trong từng ứng dụng. Không bao giờ được ghi khi tùy chọn `isCookieEnabled` của provider Intlayer là `false`.                                                        |
| `domains`         | [Các tên miền khác](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md#trang-web-tren-nhieu-ten-mien) phục vụ ứng dụng, có lượt truy cập được gộp vào cùng báo cáo. Tên miền của `auth.applicationURL`, các tên miền phụ của nó và `routing.domains` luôn được chấp nhận. | `string[]`                                                                              | `undefined`                        | `['example.cn']` | Chạy `npx intlayer config push` sau khi thay đổi. Không bao giờ có trong bundle của trình duyệt.                                                                        |
| `auth.jwt`        | Các issuer tin cậy của JWT truyền cho `identify()`.                                                                                                                                                                                                                                               | `{ jwksURL: string; issuer: string; audience: string }` hoặc một mảng các đối tượng này | Các issuer của `database.auth.jwt` |                  | Chạy `npx intlayer config push` sau khi thay đổi. Không bao giờ có trong bundle của trình duyệt.                                                                        |

### Cấu hình Routing (Routing)

Cài đặt kiểm soát hành vi routing, bao gồm cấu trúc URL, lưu trữ locale và quản lý middleware.

| Trường        | Mô tả                                                                                                                                                                                                                    | Kiểu dữ liệu                                                                                                                                                                                                 | Mặc định               | Ví dụ                                                                                                                                                                                              | Nhận xét                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | Chế độ cấu trúc URL cho việc quản lý locale.                                                                                                                                                                             | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) hoặc `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard` . `'no-prefix'`: locale được quản lý theo cách khác. `'search-params'`: `/dashboard?locale=fr` | Không ảnh hưởng đến quản lý cookie hoặc local storage.                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `enableProxy` | Bật proxy định tuyến locale của Intlayer (middleware).                                                                                                                                                                   | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                             | • Không đặt (auto): máy chủ dev và preview bỏ qua locale lưu trong cookie/header làm nguồn chuyển hướng; tiền tố, việc lưu locale và phát hiện `Accept-Language` vẫn áp dụng. Ở production hoạt động như `true`.<br/>• `true`: hành vi đầy đủ ở mọi nơi.<br/>• `false`: không định tuyến locale. Trên Next.js, middleware `intlayerProxy` trở thành pass-through.                                                                                                          |
| `storage`     | Cấu hình cho việc lưu trữ locale phía client.                                                                                                                                                                            | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                                 | Xem bảng tham số lưu trữ bên dưới.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `basePath`    | Đường dẫn cơ sở cho các URL ứng dụng.                                                                                                                                                                                    | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                        | • Nếu ứng dụng nằm tại `https://example.com/my-app`, `basePath` là `'/my-app'` và URL trở thành `https://example.com/my-app/en`.<br/>• Đặt cùng giá trị trong framework của bạn (`basePath` trong Next.js, `base` trong Vite, `basepath` trong TanStack Router…).<br/>• `usePathname()` trả về đường dẫn không gồm đường dẫn gốc và locale.<br/>• `getLocalizedUrl()` giữ đường dẫn gốc của URL đã có nó, và không thêm vào đường dẫn tương đối, vì router tự làm việc đó. |
| `rewrite`     | Các quy tắc rewrite URL tùy chỉnh để ghi đè chế độ routing mặc định cho các đường dẫn cụ thể. Hỗ trợ các tham số động `[param]`.                                                                                         | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | Xem Ví dụ bên dưới                                                                                                                                                                                 | • Quy tắc rewrite có độ ưu tiên cao hơn `mode`.<br/>• Hoạt động với Next.js và Vite.<br/>• `getLocalizedUrl()` tự động áp dụng các quy tắc phù hợp.<br/>• Xem [Rewrite URL tùy chỉnh](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/custom_url_rewrites.md).                                                                                                                                                                                               |
| `domains`     | Ánh xạ các locale với tên máy chủ tên miền để routing dựa trên tên miền. Khi được thiết lập, URL cho một locale sẽ sử dụng tên miền đó làm cơ sở (URL tuyệt đối) và không có tiền tố locale nào được thêm vào đường dẫn. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                        | • Giao thức mặc định là `https://` khi không được bao gồm trong tên máy chủ.<br/>• Bản thân tên miền xác định locale, vì vậy không có tiền tố `/zh/` nào được thêm vào.<br/>• `getLocalizedUrl('/', 'zh')` trả về `https://intlayer.zh/`.                                                                                                                                                                                                                                  |

**Ví dụ về `rewrite`**:

```typescript
routing: {
  mode: "prefix-no-default", // Chiến lược dự phòng
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### Tham số Lưu trữ (Storage)

| Giá trị            | Nhận xét                                                                                                                                                                                             | Mô tả                                                                              |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `'cookie'`         | • Đảm bảo sự đồng ý của người dùng phù hợp để thực thi GDPR.<br/>• Có thể cấu hình thông qua `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`).       | Lưu trữ locale trong cookie - có thể truy cập được từ cả client và server.         |
| `'localStorage'`   | • Không hết hạn trừ khi bị xóa rõ ràng.<br/>• Intlayer Proxy không thể truy cập nó.<br/>• Có thể cấu hình thông qua `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`).         | Lưu trữ locale trong trình duyệt mà không có thời gian hết hạn - chỉ phía client.  |
| `'sessionStorage'` | • Bị xóa khi cửa sổ/tab trình duyệt đóng lại.<br/>• Intlayer Proxy không thể truy cập nó.<br/>• Có thể cấu hình thông qua `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`). | Lưu trữ locale trong thời gian diễn ra phiên làm việc của trang - chỉ phía client. |
| `'header'`         | • Hữu ích cho các lệnh gọi API.<br/>• Phía client không thể truy cập nó.<br/>• Có thể cấu hình thông qua `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`).                          | Lưu trữ hoặc chuyển qua locale thông qua các HTTP header - chỉ phía server.        |

#### Thuộc tính Cookie (Cookies Attributes)

Khi sử dụng bộ nhớ lưu trữ trong cookie, bạn có thể thiết lập các thuộc tính bổ sung:

| Trường     | Mô tả                                                                                                              | Kiểu dữ liệu                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `name`     | Tên của cookie. Mặc định: `'INTLAYER_LOCALE'`                                                                      | `string`                                              |
| `domain`   | Tên miền của cookie. Mặc định: `undefined`                                                                         | `string`                                              |
| `path`     | Đường dẫn của cookie. Mặc định: `'/'`                                                                              | `string`                                              |
| `secure`   | Yêu cầu HTTPS. Mặc định: `undefined`                                                                               | `boolean`                                             |
| `httpOnly` | Gờ (flag) HTTP-only. Mặc định: `undefined`                                                                         | `boolean`                                             |
| `sameSite` | Chính sách SameSite.                                                                                               | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | Số đại diện cho số ngày kể từ khi tạo; ngày (hoặc chuỗi ngày ISO) là ngày hết hạn tuyệt đối. Mặc định: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | Thời gian tồn tại tính bằng giây kể từ khi tạo. Được ưu tiên hơn `expires`. Mặc định: `undefined`                  | `number`                                              |

#### Thuộc tính Lưu trữ (Storage Attributes)

Khi sử dụng localStorage hoặc sessionStorage:

| Trường | Mô tả                                                          | Kiểu dữ liệu                                     |
| ------ | -------------------------------------------------------------- | ------------------------------------------------ |
| `type` | Kiểu lưu trữ.                                                  | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | Tên của khóa (key) trong bộ nhớ. Mặc định: `'INTLAYER_LOCALE'` | `string`                                         |

#### Các ví dụ Cấu hình

Các cấu hình phổ biến:

**Cấu hình Cơ bản (Mặc định)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Cấu hình tuân thủ GDPR**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**Chế độ tham số Tìm kiếm (Search Params)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Chế độ Không tiền tố (No-Prefix) với Bộ nhớ lưu trữ Tùy chỉnh**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**Rewrite URL tùy chỉnh với các đường dẫn động**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // Dự phòng cho các đường dẫn chưa được rewrite
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### Cấu hình Nội dung (Content)

`content` liệt kê các content rules: nơi chứa file `.content` và file thông điệp, nơi compiler ghi nội dung trích xuất, và nơi bản dịch AI được ghi. Khi không có, tất cả file `.content.*` của dự án được đọc.

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

Để dùng một design system nằm ngoài dự án mà vẫn giữ hành vi mặc định, hãy chỉ ra code của nó: `content: [{ code: "../../packages/design-system/src/**" }]`. `exclude` loại các đường dẫn khỏi một rule, code và nội dung của nó.

Xem [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) để biết tất cả các trường, biến đường dẫn, định dạng và công thức.

### Cấu hình Hệ thống

Các đường dẫn mà Intlayer đọc và ghi. Chúng là nội bộ và hiếm khi thay đổi. Để đọc code nằm ngoài dự án hoặc loại trừ thư mục, hãy dùng `code` và `exclude` của [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).

| Field          | Description                                                                 | Type                     | Default          | Example              | Note                                                                  |
| -------------- | --------------------------------------------------------------------------- | ------------------------ | ---------------- | -------------------- | --------------------------------------------------------------------- |
| `baseDir`      | Thư mục cơ sở cho dự án.                                                    | `string`                 | `process.cwd()`  | `'/path/to/project'` | Được sử dụng để giải quyết tất cả các thư mục liên quan đến Intlayer. |
| `dir`          | Thư mục chứa mọi tệp do Intlayer tạo ra: từ điển, kiểu, entry point, cache. | `string`                 | `'.intlayer'`    | `'build/intlayer'`   | Thêm nó vào `.gitignore`. Các thư mục bên trong là cố định.           |
| `outputFormat` | Định dạng của các entry point dictionary được tạo.                          | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']` | `['esm']`            | Chỉ giữ định dạng mà bundler của bạn đọc để ghi ít file hơn.          |

### Cấu hình Dictionary (Dictionary)

Các thiết lập điều khiển thao tác dictionary và tạo nội dung. Nơi bản dịch AI được ghi được đặt bằng trường `fill` của [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).

Cấu hình từ điển này phục vụ hai mục đích chính:

1. **Giá trị mặc định**: Xác định giá trị mặc định khi tạo tệp khai báo nội dung
2. **Hành vi dự phòng**: Cung cấp giá trị dự phòng khi các trường cụ thể không được xác định, cho phép bạn xác định hành vi hoạt động của từ điển trên toàn cầu

Để biết thêm thông tin về các tệp khai báo nội dung và cách các giá trị cấu hình được áp dụng, hãy xem [Tài liệu Tệp Nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

- [Tài liệu Tệp Nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

| Trường                      | Mô tả                                                                                                                                                      | Kiểu dữ liệu                                                                                             | Mặc định     | Ví dụ                    | Nhận xét                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `description`               | Giúp editor và Studio hiểu được mục đích của dictionary. Cũng được sử dụng làm ngữ cảnh để tạo các bản dịch bằng AI.                                       | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `locale`                    | Chuyển đổi dictionary thành định dạng cho một locale cụ thể. Mỗi trường đã khai báo trở thành một nút dịch. Nếu thiếu, dictionary được coi là đa ngôn ngữ. | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | Sử dụng tính năng này nếu dictionary dành cho một locale cụ thể thay vì chứa các bản dịch đa ngôn ngữ.                                                                                                                                                                                                                                                                                                                                                                           |
| `contentAutoTransformation` | Liệu có tự động chuyển đổi các chuỗi nội dung thành các nút có kiểu (Markdown, HTML hoặc chèn biến).                                                       | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • Markdown : `### Title` → `md('### Title')` .<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')` .<br/>• Chèn biến : `Hello {{name}}` → `insert('Hello {{name}}')` .                                                                                                                                                                                                                                                                                                  |
| `location`                  | Chỉ ra nơi lưu trữ các tệp dictionary và cách chúng được đồng bộ hóa với Studio.                                                                           | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'`: Chỉ quản lý cục bộ.<br/>• `'remote'`: Chỉ quản lý từ xa (Studio).<br/>• `'hybrid'`: Cả quản lý cục bộ và từ xa.<br/>• `'plugin'` hoặc các chuỗi tùy chỉnh: Quản lý thông qua plugin hoặc nguồn tùy chỉnh.                                                                                                                                                                                                                                                           |
| `importMode`                | Kiểm soát cách các dictionary được import.                                                                                                                 | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: Import tĩnh (`useIntlayer` → `useDictionary`).<br/>• `'dynamic'`: Import động thông qua Suspense (`useIntlayer` → `useDictionaryDynamic`).<br/>• `'fetch'`: được lấy khi chạy từ Live Content; quay về `'dynamic'` nếu thất bại.<br/>• Yêu cầu các plugin `@intlayer/babel` và `@intlayer/swc`.<br/>• Các khóa (keys) phải được khai báo tĩnh.<br/>• Bị bỏ qua nếu `optimize` tắt.<br/>• Không ảnh hưởng đến `getIntlayer`, `getDictionary`, `useDictionary`, v.v. |
| `format`                    | Định dạng tin nhắn mặc định cho tất cả các từ điển trong dự án.                                                                                            | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: Định dạng intlayer gốc.<br/>• `'icu'`: Định dạng tin nhắn ICU.<br/>• `'i18next'`: Định dạng i18next.<br/>• `'vue-i18n'`: Định dạng Vue I18n.<br/>• `'po'`: Định dạng GNU Gettext PO.                                                                                                                                                                                                                                                                             |
| `priority`                  | Độ ưu tiên của dictionary. Khi giải quyết xung đột giữa các dictionary, giá trị cao hơn sẽ giành chiến thắng trước các giá trị thấp hơn.                   | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `title`                     | Giúp xác định các dictionary trong editor và Studio.                                                                                                       | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `tags`                      | Phân loại các dictionary và cung cấp ngữ cảnh hoặc hướng dẫn cho editor và AI.                                                                             | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

### Cấu hình Logger (Log)

Các tham số để tùy chỉnh đầu ra log của Intlayer.

| Trường   | Mô tả                                 | Kiểu dữ liệu                                                   | Mặc định        | Ví dụ                  | Nhận xét                                                                                                           |
| -------- | ------------------------------------- | -------------------------------------------------------------- | --------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `mode`   | Biểu thị chế độ logger.               | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`            | • `'verbose'`: Ghi lại nhiều thông tin hơn cho quá trình gỡ lỗi.<br/>• `'disabled'`: Vô hiệu hóa logger hoàn toàn. |
| `prefix` | Tiền tố cho tất cả các thông báo log. | `string`                                                       | `'[intlayer] '` | `'[tiền tố của tôi] '` |                                                                                                                    |

### Cấu hình AI (AI)

Cài đặt điều khiển các tính năng AI của Intlayer, bao gồm nhà cung cấp, model và khóa API.

Cấu hình này là tùy chọn nếu bạn đăng ký với một khóa truy cập (access key) trên [Intlayer Studio](https://studio.intlayer.org/projects). Intlayer sẽ tự động quản lý giải pháp AI tiết kiệm chi phí và hiệu quả nhất cho nhu cầu của bạn. Sử dụng các tùy chọn mặc định đảm bảo hỗ trợ lâu dài tốt nhất vì Intlayer liên tục được cập nhật để sử dụng các model mới nhất.

Nếu bạn thích sử dụng khóa API riêng hoặc một model cụ thể, bạn có thể tự định nghĩa cấu hình AI cho mình.
Cấu hình AI này sẽ được sử dụng toàn cầu trong môi trường Intlayer của bạn. Các lệnh CLI như `fill` sẽ sử dụng các cài đặt này theo mặc định, cũng như SDK, Visual Editor và Studio. Bạn có thể ghi đè các giá trị mặc định này trong các trường hợp cụ thể thông qua các tham số lệnh.

Các provider được hỗ trợ:

- **OpenAI**
- **Anthropic Claude** (Mặc định)
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**
- **Moonshot AI**
- **[Claude Code, Codex, OpenCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)** (chỉ CLI)

| Trường               | Mô tả                                                                                                                                   | Kiểu dữ liệu                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Mặc định    | Ví dụ                                                         | Nhận xét                                                                                                                                                                                        |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | Nhà cung cấp được sử dụng cho các tính năng AI của Intlayer.                                                                            | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googlegenerativeai'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` &#124; <br/> `'claude-code'` &#124; <br/> `'codex'` &#124; <br/> `'opencode'` | `undefined` | `'anthropic'`                                                 | Các nhà cung cấp khác nhau yêu cầu các khóa API khác nhau và có mức giá khác nhau.                                                                                                              |
| `model`              | Model AI được sử dụng cho các tính năng AI.                                                                                             | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Không có    | `'gpt-5.6-terra'`                                             | Các model cụ thể phụ thuộc vào nhà cung cấp.                                                                                                                                                    |
| `temperature`        | Điều khiển tính ngẫu nhiên của phản hồi AI.                                                                                             | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Không có    | `0.1`                                                         | Nhiệt độ cao hơn = sáng tạo hơn và kém đáng tin cậy hơn.                                                                                                                                        |
| `apiKey`             | Khóa API của bạn cho nhà cung cấp đã chọn.                                                                                              | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Không có    | `process.env.OPENAI_API_KEY`                                  | Phải được giữ bí mật; sử dụng biến môi trường.                                                                                                                                                  |
| `applicationContext` | Ngữ cảnh bổ sung về ứng dụng của bạn để giúp AI tạo ra các bản dịch chính xác hơn (lĩnh vực, đối tượng mục tiêu, tông điệu, thuật ngữ). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Không có    | `'ngữ cảnh ứng dụng tùy chỉnh của tôi'`                       | Có thể được sử dụng để thêm các quy tắc (ví dụ: `"Bạn không nên dịch các URL của bạn"` ).                                                                                                       |
| `baseURL`            | URL cơ sở cho AI API.                                                                                                                   | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Không có    | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | Có thể trỏ tới các endpoint AI API cục bộ hoặc tùy chỉnh.                                                                                                                                       |
| `dataSerialization`  | Định dạng tuần tự hóa dữ liệu cho các tính năng AI.                                                                                     | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `undefined` | `'toon'`                                                      | • `'json'`: mặc định, đáng tin cậy; sử dụng nhiều token hơn.<br/>• `'toon'`: ít token hơn, kém ổn định hơn.<br/>• Chuyển ngữ cảnh cho model dưới dạng một tham số phụ (reasoning effort, v.v.). |

### Cấu hình Build (Build)

Các tham số kiểm soát cách Intlayer tối ưu hóa và biên dịch quá trình quốc tế hóa ứng dụng của bạn.

Các tùy chọn build được áp dụng cho các plugin `@intlayer/babel` và `@intlayer/swc`.

> Trong chế độ development, Intlayer sử dụng import tĩnh các dictionary để tạo thuận lợi cho quá trình phát triển.

> Trong quá trình tối ưu hóa, Intlayer sẽ thay thế các lời gọi dictionary để tối ưu hóa việc phân tách mã (chunking) sao cho gói kết quả chỉ import những dictionary thực sự được sử dụng.

| Trường                | Mô tả                                                                                                                | Kiểu dữ liệu                     | Mặc định                                                                                                                                                                                                         | Ví dụ                                                                                                                                                                                                                                                  | Nhận xét                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | Kiểm soát chế độ build.                                                                                              | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                                                         | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: Quá trình build được khởi chạy tự động trong quá trình build ứng dụng.<br/>• `'manual'`: Chỉ được thực thi thông qua một lệnh build rõ ràng.<br/>• Có thể được sử dụng để ngăn chặn quá trình build dictionary (ví dụ: để tránh chạy trong môi trường Node.js).                                                                                                                                                                                                                           |
| `optimize`            | Kiểm soát liệu các tối ưu hóa build có nên được thực hiện hay không.                                                 | `boolean`                        | `undefined`                                                                                                                                                                                                      | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • Nếu chưa được định nghĩa, quá trình tối ưu hóa được khởi chạy trong quá trình build framework (Vite/Next.js).<br/>• `true` buộc thực hiện tối ưu hóa ngay cả trong chế độ dev.<br/>• `false` vô hiệu hóa nó.<br/>• Nếu bật, nó sẽ thay thế các lệnh gọi dictionary để phục vụ tối ưu hóa chunking.<br/>• Yêu cầu các plugin `@intlayer/babel` và `@intlayer/swc`.<br/>• Các key phải được khai báo tĩnh.                                                                                            |
| `minify`              | Nén (Minify) các từ điển để giảm kích thước bundle.                                                                  | `boolean`                        | `false`                                                                                                                                                                                                          |                                                                                                                                                                                                                                                        | • Tùy chọn này sẽ bị bỏ qua nếu `optimize` bị tắt.<br/>• Tùy chọn này sẽ bị bỏ qua nếu `editor.enabled` là true.                                                                                                                                                                                                                                                                                                                                                                                      |
| `purge`               | Loại bỏ (Purge) các khóa không sử dụng trong từ điển.                                                                | `boolean`                        | `false`                                                                                                                                                                                                          |                                                                                                                                                                                                                                                        | • Tùy chọn này sẽ bị bỏ qua nếu `optimize` bị tắt.                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `cache`               | Giữ cache build trên đĩa (`.intlayer/cache`) giữa các lần chạy.                                                      | `boolean`                        | `true`                                                                                                                                                                                                           | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `checkTypes`          | Biểu thị liệu build có nên kiểm tra các kiểu dữ liệu TypeScript và ghi nhật ký lỗi hay không.                        | `boolean`                        | `false`                                                                                                                                                                                                          |                                                                                                                                                                                                                                                        | Có thể làm chậm quá trình build.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `chunkGrouping`       | Xác định có nhóm các phần từ điển theo ngôn ngữ dựa trên ranh giới tách mã sử dụng chúng hay không.                  | `boolean`                        | `true`                                                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Không nhóm, một trang gồm nhiều thành phần sẽ gửi một yêu cầu cho mỗi từ điển.<br/>• Các từ điển được truy cập từ nhiều ranh giới sẽ chuyển sang phần dùng chung, nên không trang nào mang nội dung của trang khác.<br/>• Chỉ áp dụng cho các từ điển dùng `importMode: 'dynamic'`.<br/>• Chỉ áp dụng cho bản build phía client, và chỉ khi đóng gói (không phải ở chế độ dev).                                                                                                                     |
| `dictionariesPreload` | Xác định từ điển có được tải cùng với phần mã sử dụng nó hay không, thay vì được lấy về sau khi phần mã đó render.   | `boolean`                        | `true`                                                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Điểm vào được tạo sẽ chờ ngôn ngữ duyệt ở cấp cao nhất, nên một route tải lười chưa được coi là đã tải cho đến khi có nội dung.<br/>• Việc đọc được render đồng bộ thay vì bị treo, nên điều hướng không còn nhấp nháy trạng thái đang tải.<br/>• Chỉ ngôn ngữ đã xác định mới được chờ, nên trang chỉ tải đúng ngôn ngữ mà nó hiển thị.<br/>• Chỉ áp dụng cho các từ điển dùng `importMode: 'dynamic'`, ở bản build phía client.<br/>• Yêu cầu bộ đóng gói hỗ trợ top-level await (Vite, esbuild). |
| `traversePattern`     | Pattern chỉ rõ các tệp cần quét trong quá trình tối ưu hóa.                                                          | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,astro}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', …, '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*', '!**/*.d.ts', '!**/*.map']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • Hạn chế tối ưu hóa cho các tệp có liên quan để cải thiện hiệu suất build.<br/>• Bị bỏ qua nếu `optimize` tắt.<br/>• Sử dụng các pattern glob.                                                                                                                                                                                                                                                                                                                                                       |
| `watch`               | Biểu thị liệu Intlayer có nên theo dõi các thay đổi trong các tệp khai báo nội dung để tạo lại dictionary hay không. | `boolean`                        | `true`                                                                                                                                                                                                           |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `formatCommand`       | Lệnh định dạng các tệp nội dung khi Intlayer ghi chúng cục bộ.                                                       | `string`                         | `undefined`                                                                                                                                                                                                      | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` sẽ được thay thế bằng đường dẫn tệp.<br/>• Nếu không đặt, Intlayer dùng formatter đầu tiên được khai báo trong `package.json` của bạn (hoặc của gốc workspace) và đã cài trong `node_modules/.bin`: oxfmt, Prettier, Biome, Vite+ (`vp fmt`), rồi ESLint.<br/>• Formatter chưa cài sẽ bị bỏ qua, nên tệp được ghi mà không định dạng.                                                                                                                                                    |

### Cấu hình Compiler (Compiler)

Trình kiểm soát trình biên dịch Intlayer, thu thập các bộ từ điển trực tiếp từ các component của bạn.
Nơi nội dung trích xuất được ghi được đặt bằng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) (`code` và `content`), và dictionary key bằng trường `key` của chúng.

| Trường                  | Mô tả                                                                                                                                                  | Kiểu dữ liệu                          | Mặc định    | Ví dụ                     | Nhận xét                                                                                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- | ----------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | Cho biết liệu compiler có nên hoạt động để thu thập các từ điển hay không.                                                                             | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'` bỏ qua trình biên dịch trong quá trình phát triển để xây dựng nhanh hơn; chỉ chạy trong quá trình thực hiện các lệnh build.                                                                                          |
| `saveComponents`        | Liệu các component có nên được lưu sau khi chúng đã được chuyển đổi hay không.                                                                         | `boolean`                             | `false`     |                           | • Nếu `true`, compiler sẽ ghi đè tệp component trên đĩa. Việc chuyển đổi là vĩnh viễn và sau đó có thể gỡ compiler.<br/>• Nếu `false`, compiler chỉ chèn lời gọi `useIntlayer()` vào mã ở kết quả build và giữ nguyên codebase gốc. |
| `extractAttributes`     | Các thuộc tính được trích xuất trên mọi phần tử, ngoài `title`, `description`, `placeholder`, `alt`, `aria-label` và `label`.                          | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • Áp dụng cho các component React, Vue và Svelte.                                                                                                                                                                                   |
| `extractComponentProps` | Trích xuất thêm các props dạng chuỗi văn bản của component (`<SettingsRow hint="Shown in the sidebar" />`).                                            | `boolean`                             | `false`     | `true`                    | • Chỉ trên các phần tử viết hoa chữ cái đầu, với giá trị từ hai từ trở lên.<br/>• Các props định danh và style không bao giờ được trích xuất: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`…                               |
| `cache`                 | Tái sử dụng kết quả trích xuất của một component khi mã nguồn, cấu hình compiler và khai báo nội dung của nó đều không thay đổi kể từ lần build trước. | `boolean`                             | `true`      | `false`                   | • Kết quả được lưu trong `.intlayer/cache/compiler`.<br/>• Chỉnh sửa một component hoặc file nội dung của nó chỉ trích xuất lại component đó.                                                                                       |

### Các Schema Tùy chỉnh (Custom Schemas)

| Trường    | Mô tả                                                                                                                                                                             | Kiểu dữ liệu                |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `schemas` | Các schema Zod có tên. Gắn một schema vào dictionary bằng trường `schema` để xác thực nội dung của mọi locale, hoặc liệt kê nó trong `database.tables` để biến nó thành một bảng. | `Record<string, ZodSchema>` |

Cùng một schema vừa xác thực dictionary vừa định nghĩa các trường của một bảng Intlayer Database, nên nội dung và bản ghi dùng chung một nguồn sự thật. Xem [Xác thực dictionary bằng schema](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/schema.md) và [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_database.md).

### Cấu hình Database

`database` biến các schema thành bảng của [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_database.md): các bản ghi đa ngôn ngữ được quản lý trong Studio, đọc và ghi bằng `@intlayer/db`. Mỗi key của `database.tables` là tên của một schema trong `schemas`. Chạy `npx intlayer config push` để tạo hoặc cập nhật các bảng.

```ts
schemas: {
  product: z.object({ name: z.string(), price: z.number() }),
},
database: {
  tables: {
    product: { indexes: [["price"]], autoFill: true, publicRead: true },
  },
},
```

| Trường            | Mô tả                                                                                                            | Kiểu dữ liệu                          | Mặc định            | Nhận xét                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------ |
| `tables`          | Các bảng cần tạo, theo tên schema của chúng trong `schemas`.                                                     | `Record<string, DatabaseTableConfig>` | `undefined`         | Xem các tùy chọn bảng bên dưới.                                                                  |
| `auth`            | Bên phát hành token của người dùng cuối (`{ jwt: { jwksURL, issuer, audience } }`), cho các rule `owner`.        | `DatabaseAuthConfig`                  | `undefined`         | Nhiều bên phát hành trong một mảng khi đang đổi nhà cung cấp xác thực.                           |
| `migrationsDir`   | Thư mục chứa các file migration, tính từ gốc dự án.                                                              | `string`                              | `'./db/migrations'` |                                                                                                  |
| `functions`       | Các file export hàm `query` và `mutation`: đường dẫn hoặc glob, tính từ gốc dự án. `[]` tắt tính năng phát hiện. | `string \| string[]`                  | `'**/*.db.*'`       | Được gọi trên `key` của chúng, như `comment.addComment()`, cả trên server lẫn trong trình duyệt. |
| `exposeFunctions` | Cho phép trình duyệt gọi các hàm qua `intlayer live` (cần `liveContent`).                                        | `boolean`                             | `false`             | Mọi khách truy cập đều gọi được: hãy kiểm tra phiên trong từng handler.                          |

Các tùy chọn bảng (`database.tables.<name>`):

| Trường       | Mô tả                                                                                           | Kiểu dữ liệu                                                   | Mặc định    |
| ------------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `indexes`    | Các index của bảng.                                                                             | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | Dịch các trường đa ngôn ngữ bằng AI sau mỗi lần ghi.                                            | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | Cho phép trình duyệt đọc bảng bằng token công khai. Dạng object giới hạn bản ghi và trường.     | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | Cho phép người dùng cuối đọc và ghi bản ghi của chính họ (`{ field, allow, writableFields? }`). | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | Các quan hệ có tên mà `include` có thể tải.                                                     | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | Các biến thể của bản ghi (A/B test, chiến dịch, ghi đè theo tenant).                            | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Các tag nhóm bảng trong Studio.                                                                 | `string[]`                                                     | `undefined` |

### Cấu hình Feature Flag

`flags` khai báo các [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/feature_flags.md) của dự án, theo key. Đọc chúng bằng `useFlag` (`react-intlayer/flags`, …) hoặc `getFlag` (`intlayer/flags`), và bật tắt từ Studio mà không cần rebuild khi Live Content được bật. Các giá trị hiện tại nằm trong `.intlayer/flag/flags.json`.

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| Trường        | Mô tả                                                 | Kiểu dữ liệu                  | Mặc định                                    |
| ------------- | ----------------------------------------------------- | ----------------------------- | ------------------------------------------- |
| `type`        | Kiểu của giá trị.                                     | `'boolean'` &#124; `'string'` |                                             |
| `values`      | Các giá trị được phép của một flag kiểu string.       | `string[]`                    | Bắt buộc với `type: 'string'`               |
| `default`     | Giá trị được trả về khi không có gì khác đặt giá trị. | `boolean` &#124; `string`     | `false`, hoặc giá trị đầu tiên của `values` |
| `description` | Mục đích của flag, hiển thị trong Studio.             | `string`                      | `undefined`                                 |

### Cấu hình Experiment

`experiments` quyết định, cho từng khách truy cập, giá trị nào của một flag được trả về và nội dung nào đi theo nó: nhắm mục tiêu, rollout dần và [A/B test](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md). Các rule được thử theo thứ tự; rule đầu tiên áp dụng sẽ thắng.

```ts
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      { kind: "target", when: { countries: ["FR"] }, value: "urgent" },
      { kind: "experiment", arms: [{ value: "default" }, { value: "urgent" }] },
    ],
  },
},
```

| Trường         | Mô tả                                                                                                                                                                 | Kiểu dữ liệu |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `flag`         | Key của flag (`flags.<key>`) mà experiment đặt.                                                                                                                       | `string`     |
| `dictionaries` | Các dictionary có biến thể đi theo flag. Flag string trả về biến thể có tên trùng giá trị của nó, flag boolean trả về biến thể có tên trùng tên flag khi là `true`.   | `string[]`   |
| `database`     | Các bảng database có biến thể bản ghi đi theo flag.                                                                                                                   | `string[]`   |
| `rules`        | Các rule theo khách truy cập: `target` (một nhóm đối tượng), `rollout` (một tỷ lệ ổn định khách truy cập) hoặc `experiment` (các nhánh được so sánh trong analytics). | `Rule[]`     |
| `description`  | Mục đích của experiment.                                                                                                                                              | `string`     |

Một nhóm đối tượng (`when`) có thể khớp `locales`, `countries`, `urlPatterns` (`/blog/*`) và `devices`. Rule `experiment` nhận `arms` (`{ value, weight? }`, nhánh đầu tiên là nhóm đối chứng) và `allocation` từ 0 đến 100.

### Plugin (Plugins)

| Trường    | Mô tả                                                                                                       | Kiểu dữ liệu       |
| --------- | ----------------------------------------------------------------------------------------------------------- | ------------------ |
| `plugins` | Các plugin đưa dictionary từ nguồn khác vào, hoặc ghi chúng ra nơi khác, xung quanh bản build của Intlayer. | `IntlayerPlugin[]` |

Một plugin kết nối Intlayer với một hệ thống bên ngoài, chẳng hạn một nền tảng dịch thuật. Để đọc hoặc ghi các file thông điệp của một thư viện (JSON, PO, catalog Lingui…), hãy dùng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md): `content: { format: "next-intl" }` là đủ cho một dự án. Các plugin [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) và [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md) vẫn hoạt động và giữ hành vi của v9.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tệp intlayer.config.ts nên đặt ở đâu?">

Ở thư mục gốc dự án, cạnh `package.json`. Intlayer cũng chấp nhận `intlayer.config.js`, `intlayer.config.mjs`, `intlayer.config.cjs` và JSON, nên tệp phù hợp với hệ thống module mà dự án của bạn dùng.

</Question>
<Question title="Nhiều ứng dụng trong một monorepo có thể dùng chung một cấu hình không?">

Có. Đặt các thiết lập chung (locale, nhà cung cấp AI…) vào một tệp, rồi trỏ trường `preset` của mỗi ứng dụng đến tệp đó: `preset: "../../packages/i18n/intlayer.config.ts"`. Mỗi ứng dụng chỉ khai báo phần khác biệt, và giá trị của nó được ưu tiên.

</Question>
<Question title="i18n làm tăng kích thước bundle của tôi bao nhiêu?">

Ít hơn nhiều so with các cấu hình dựa trên namespace, vì trang không bao giờ tải catalog mà nó không hiển thị. Mã hiển thị trên server phân giải nội dung ngay trên server, và compiler tại thời điểm build thay thế các lệnh gọi `useIntlayer` bằng chính xác các mục từ điển mà component sử dụng, do đó các khóa và ngôn ngữ không sử dụng sẽ bị loại bỏ. [Từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md) chia phần còn lại theo từng locale. So với các giải pháp thông thường, Intlayer giảm kích thước bundle và trang tới 50%. Xem [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md).

- [Từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)

</Question>
<Question title="Tôi có thể di chuyển từ i18next, next-intl hoặc react-i18next mà không cần viết lại component không?">

Có, theo hai cách. Bạn có thể di chuyển nội dung dần dần bằng [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md) hoặc [hướng dẫn di chuyển từ next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md). Hoặc bạn có thể giữ nguyên API hiện tại: [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) cung cấp chính xác các API tương tự như `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` và `Lingui`, nhưng chạy trên các từ điển Intlayer, nhờ đó chỉ có các lệnh import thay đổi còn mã component vẫn giữ nguyên.

- [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md)
- [hướng dẫn di chuyển từ next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md)
- [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Một [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md) đọc chúng ngay tại chỗ: `content: { format: "next-intl" }` cho `/messages/{locale}.json`, và tương tự cho catalog của `i18next`, `react-intl`, `vue-i18n` hoặc `lingui` (JSON và PO). Các file vẫn là nguồn sự thật: nội dung do compiler trích xuất và bản dịch AI từ `fill` được ghi ngược lại vào chúng. [File theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) cũng cho phép bạn tách các file `.content` theo ngôn ngữ.

- [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. Chạy `npx intlayer extract` và Intlayer sẽ đọc các tệp nguồn của bạn, trích xuất các chuỗi dành cho người dùng và tạo tệp `.content` bên cạnh mỗi tệp, nhờ đó bạn xem lại diff thay vì sao chép chuỗi vào catalog thủ công. Xem [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md).

- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Đối với quy trình làm việc hoàn toàn tự động, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) thực hiện việc tương tự trong quá trình build trên mã JSX, TSX, Vue và Svelte, tạo từ điển trên mỗi thay đổi mà không cần quản lý khóa thủ công.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

</Question>
<Question title="Có những công cụ editor và AI agent nào có sẵn?">

Năm công cụ, tất cả đều là tùy chọn:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)**: nhảy từ khóa `useIntlayer` đến tệp nội dung khai báo nó, trích xuất nội dung từ component, và chạy build, fill, test, push và pull từ command palette hoặc tab Intlayer.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**: cùng khả năng đó trong mọi editor hỗ trợ LSP: go to definition, find all references, xem trước bản dịch khi hover, tự động hoàn thành key và field, và cảnh báo khi key không được khai báo ở đâu. Nó cũng hiểu các lệnh gọi `i18next`, `react-i18next`, `next-intl` và `use-intl`, hữu ích khi bạn migrate.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)**: cung cấp tài liệu và CLI Intlayer cho Cursor, VS Code, Claude Desktop, Claude Code và ChatGPT, để trợ lý trả lời theo tài liệu hiện hành thay vì đoán, và có thể tự chạy các lệnh như `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**: các skill chuyên biệt như `intlayer-config`, `intlayer-cli` và `intlayer-content`, cùng một skill cho mỗi framework, dạy agent cách bạn thiết lập định tuyến và các loại node nội dung.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)**: `no-raw-text` đánh dấu các chuỗi hardcode, kèm các quy tắc khác cho key từ điển tĩnh và nội dung không dùng.

</Question>
<Question title="Làm cách nào để thêm ngôn ngữ mới vào ứng dụng của tôi?">

Thêm locale vào `internationalization.locales`, rồi chạy `npx intlayer fill` để dịch nội dung hiện có sang ngôn ngữ đó. Các type được sinh ra cập nhật cùng lúc, nên tệp nội dung thiếu locale mới sẽ thành lỗi type thay vì fallback âm thầm.

</Question>
<Question title="Làm cách nào để xóa tiền tố locale khỏi URL?">

Đặt `routing.mode`. Mặc định `"prefix-no-default"` cho `/about` với locale mặc định và `/fr/about` với các locale khác. `"prefix-all"` thêm tiền tố cho mọi locale. `"no-prefix"` hoàn toàn không đưa locale vào đường dẫn và xác định nó từ cookie, header hoặc domain. `"search-params"` đặt nó vào query string như `/about?locale=fr`.

</Question>
<Question title="Tôi có thể phục vụ mỗi ngôn ngữ từ tên miền riêng không?">

Có. `routing.domains` ánh xạ locale tới hostname, ví dụ `{ fr: 'example.fr', en: 'example.com' }`. Domain xác định locale nên đường dẫn không có tiền tố, và `getLocalizedUrl` trả về URL tuyệt đối trên đúng domain.

</Question>
<Question title="Ngôn ngữ của người dùng được phát hiện như thế nào?">

Thông qua `routing.storage`, liệt kê các nguồn theo thứ tự ưu tiên: thường là URL trước, sau đó là cookie, tiếp theo là tiêu đề `Accept-Language`, và trở về ngôn ngữ mặc định nếu không tìm thấy.

</Question>
<Question title="routing.enableProxy làm nhiệm vụ gì?">

Tùy chọn này điều khiển proxy định tuyến locale, tức middleware phân giải tiền tố và chuyển hướng. Khi không đặt, proxy vẫn chạy nhưng server dev và preview bỏ qua locale đã lưu khi chuyển hướng, để bạn không bị đẩy sang ngôn ngữ đang không kiểm thử; production hoạt động như `true`. Đặt `false` để tự xử lý định tuyến locale.

</Question>
<Question title="Sự khác biệt giữa importMode static, dynamic và fetch là gì?">

Locale trong URL được ưu tiên. Nếu không có, Intlayer đọc locale đã lưu từ các nguồn trong `routing.storage` (cookie, header…), sau đó đến header `Accept-Language`, cuối cùng dùng `defaultLocale`. Lựa chọn rõ ràng của người dùng được lưu lại và được áp dụng ở lần truy cập sau.

</Question>
<Question title="Tôi thiết lập AI provider và API key cho việc dịch tự động ở đâu?">

Trong tệp cấu hình hoặc trên dòng lệnh với `--provider`, `--model` và `--api-key`. Khóa vẫn thuộc về bạn: các lệnh gọi dịch đi từ máy của bạn hoặc CI runner của bạn trực tiếp đến provider bạn đã chọn, vì vậy không có gì đi qua bên thứ ba. Xem [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md).

- [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)

</Question>
<Question title="Tôi có cần khởi động lại dev server sau khi thay đổi cấu hình không?">

Thường là không. Watcher của Intlayer theo dõi `intlayer.config.ts`: khi lưu, nó tải lại cấu hình và chuẩn bị lại từ điển, nên locale hoặc chế độ định tuyến mới được áp dụng như một thay đổi nội dung. Công cụ khác có thể cache cấu hình, hãy khởi động lại ứng dụng nếu thay đổi không xuất hiện.

</Question>

</FAQ>
