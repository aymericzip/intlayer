---
createdAt: 2026-06-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer scan: kiểm tra i18n và SEO của website"
description: Tìm hiểu cách sử dụng lệnh scan của Intlayer CLI để đo lường kích thước trang và kiểm toán sức khỏe i18n/SEO của bất kỳ trang web nào.
keywords:
  - Quét
  - SEO
  - i18n
  - Kiểm toán
  - CLI
  - Intlayer
  - Kích thước trang
  - Bundle
slugs:
  - doc
  - concept
  - cli
  - scan
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Thêm kiểm tra khả năng lập chỉ mục và tiêu đề / mô tả đã dịch"
  - version: 9.5.11
    date: 2026-09-26
    changes: "Phát hiện chiến lược định tuyến và ngăn xếp i18n (thư viện, TMS); thêm kiểm tra tính tương hỗ hreflang, og:locale và bộ chuyển đổi ngôn ngữ; theo dõi sitemap từ robots.txt, chỉ mục sitemap và sitemap nén gzip"
  - version: 9.5.2
    date: 2026-09-12
    changes: "Thêm cờ `--ci`"
  - version: 9.0.0
    date: 2026-06-11
    changes: "Thêm nội dung lệnh scan"
author: aymericzip
---

# Quét trang web

Lệnh `scan` tìm nạp một URL công khai, đo tổng kích thước trang và chấm điểm sức khỏe i18n và SEO của trang từ 0 đến 100. Lệnh kiểm tra các thuộc tính HTML, liên kết canonical, thẻ hreflang và liên kết trả về, robots.txt, sitemap, liên kết nội bộ được bản địa hóa và dung lượng locale trong các bundle JavaScript.

Báo cáo cũng cho biết trang web mã hóa locale trong URL ra sao (chiến lược định tuyến) và đang dùng framework, thư viện i18n, hệ thống quản lý dịch thuật (TMS) hoặc proxy dịch thuật nào. [Công cụ quét SEO i18n trực tuyến](https://intlayer.org/i18n-seo-scanner) và tiện ích Chrome của Intlayer chạy cùng các kiểm tra này.

Không cần thêm phụ thuộc nào. Khi đã cài [puppeteer](https://pptr.dev/), quá trình quét còn thu thập các chunk JavaScript lazy-loaded để phân tích bundle chính xác hơn. Nếu không có, chỉ các script tải ngay được khai báo trong HTML được kiểm tra.

## Cách sử dụng

```bash packageManager="npm"
npx intlayer scan <url>
```

```bash packageManager="yarn"
yarn intlayer scan <url>
```

```bash packageManager="pnpm"
pnpm intlayer scan <url>
```

```bash packageManager="bun"
bun x intlayer scan <url>
```

### Ví dụ

```bash packageManager="npm"
npx intlayer scan https://example.com/fr
```

Kết quả mẫu:

```
🔍 Scanned https://example.com/fr (basic mode)

Score: 92/100
Page size: 10.60 MB (HTML 42.31 KB)
Locales: fr, en, es, de
Routing: locale prefix except for the default locale (every hreflang alternate but "en" starts with a locale segment, default locale: en)

Stack:
  Framework Next.js 15.1.0
  i18n library next-intl
  TMS Crowdin
Checks:
  ✓ html lang attribute
  ✓ html dir attribute
  ✓ locale signals consistent (lang, URL, hreflang)
  ⚠ og:locale meta tag
      Missing <meta property="og:locale">: social previews default to en_US
  ✓ page open to indexing
  ✓ canonical link
  ✓ hreflang tags
  ✓ x-default hreflang
  ✓ title and description translated
  ✓ hreflang alternates link back
  ✗ unused bundle locale content
  ✓ localized internal links
  ⚠ all internal links keep the locale
      2 internal links leave the "fr" locale (0 to another locale, 2 without locale)
        <a href="/pricing">Tarifs</a>
  ✓ crawlable language switcher
  ✓ robots.txt present
  ✓ robots.txt keeps localized URLs crawlable
  ✓ sitemap present
  ✓ sitemap lists every locale
  ✓ sitemap has alternate links
  ✓ sitemap has x-default

Bundle locale weight:
  Translations shipped: 120.50 KB
  Unused (other locales): 45.20 KB (38%)
```

## Tùy chọn

### `<url>` (bắt buộc)

URL cần quét (ví dụ: `https://example.com`). Chỉ nhập tên miền cũng được: `https://` được ngầm định.

### `--no-deep`

Bỏ qua bước quét dựa trên kết xuất.

Theo mặc định, [puppeteer](https://pptr.dev/) kết xuất trang trong trình duyệt headless, thu thập các chunk JavaScript lazy-loaded và đo kích thước của mọi phản hồi đã tải. Không có puppeteer, lệnh chuyển về chế độ cơ bản.

`--no-deep` buộc dùng chế độ cơ bản ngay cả khi đã cài puppeteer.

> Ví dụ: `npx intlayer scan https://example.com --no-deep`

### `--json`

In toàn bộ kết quả dưới dạng đối tượng JSON thay vì báo cáo định dạng sẵn, dành cho script và pipeline CI.

> Ví dụ: `npx intlayer scan https://example.com --json`

### Tùy chọn cấu hình tiêu chuẩn

- **`--base-dir`**: Thư mục gốc dùng để xác định vị trí của tệp `intlayer.config.*`.
- **`-e, --env`**: Môi trường đích (ví dụ: `development`, `production`).
- **`--env-file`**: Đường dẫn đến tệp `.env` tùy chỉnh.
- **`--no-cache`**: Tắt bộ nhớ đệm cấu hình.
- **`--ci`**: Chạy lệnh trong mọi dự án Intlayer của monorepo (hoặc chỉ dự án hiện tại khi chạy từ thư mục dự án). Thông tin xác thực theo từng dự án có thể được đưa vào qua `INTLAYER_PROJECT_CREDENTIALS`, một đối tượng JSON ánh xạ đường dẫn dự án tới `{ "clientId", "clientSecret" }`.
- **`--verbose`**: Bật ghi nhật ký chi tiết (mặc định trong chế độ CLI).
- **`--prefix`**: Tiền tố nhật ký tùy chỉnh.

## Chiến lược định tuyến

Mẫu chung của các liên kết thay thế hreflang trên trang cho biết chiến lược định tuyến. Nếu có ít hơn hai liên kết thay thế, chỉ URL được quét được sử dụng (độ tin cậy thấp).

| Chiến lược          | Ví dụ                                   |
| ------------------- | --------------------------------------- |
| `prefix-all`        | `/en/about`, `/fr/about`                |
| `prefix-no-default` | `/about` (locale mặc định), `/fr/about` |
| `search-params`     | `/about?lang=fr`                        |
| `subdomain`         | `fr.example.com`                        |
| `domain`            | `example.fr`, `example.de`              |
| `no-prefix`         | Một URL cho mọi locale (cookie)         |

Kiểm tra liên kết, canonical và sitemap đọc từng URL theo chiến lược này. Ví dụ, một liên kết không có tiền tố là đúng trên locale mặc định của trang `prefix-no-default`, còn liên kết không có `?lang=` sẽ rời khỏi locale trên trang `search-params`.

## Ngăn xếp được phát hiện

Các framework, thư viện i18n (Intlayer, i18next, react-i18next, next-i18next, next-intl, use-intl, react-intl, vue-i18n, @nuxtjs/i18n, Lingui, svelte-i18n, Paraglide, ngx-translate, Transloco, Polylang, WPML…), hệ thống quản lý dịch thuật (Crowdin, Phrase, Lokalise, locize, Transifex, Tolgee, Localazy, SimpleLocalize, Localizely, Smartling, Intlayer Studio) và proxy dịch thuật (Weglot, Localize, GTranslate…) được nhận diện từ HTML, tài nguyên đã tải và các gói JavaScript. Chế độ quét sâu cũng đọc các biến toàn cục window và cookie.

## Những gì được kiểm tra

| Kiểm tra                           | Mô tả                                                                                                | Trọng số điểm |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------- |
| `html lang`                        | `<html lang>` xuất hiện và là một thẻ BCP 47 hợp lệ                                                  | 9             |
| `html dir`                         | `dir="rtl"` được thiết lập cho các ngôn ngữ viết từ phải sang trái (`ltr` là mặc định)               | 3             |
| `locale signals consistent`        | `<html lang>`, locale của URL và mục hreflang tự tham chiếu đồng nhất với nhau                       | 5             |
| `og:locale`                        | `og:locale` được thiết lập và khớp với `<html lang>`                                                 | 3             |
| `page open to indexing`            | Không có chỉ thị `noindex` hoặc `none` trong các meta tag `robots` và `googlebot`                    | 10            |
| `title and description translated` | Tiêu đề và mô tả khác với các ngôn ngữ khác (bỏ qua nếu không có liên kết thay thế)                  | 6             |
| `canonical`                        | Liên kết canonical tồn tại và không trỏ đến một phiên bản ngôn ngữ khác                              | 10            |
| `hreflang`                         | Các thẻ hreflang tồn tại, có mã hợp lệ, URL tuyệt đối, không trùng lặp và có tự tham chiếu           | 9             |
| `x-default hreflang`               | Có sự tồn tại của hreflang thay thế `x-default`                                                      | 7             |
| `hreflang alternates link back`    | Các trang thay thế trả về mã 200, không bị chuyển hướng, liên kết ngược trở lại và khai báo ngôn ngữ | 8             |
| `localized links`                  | Các liên kết nội bộ trỏ tới locale của trang                                                         | 8             |
| `all links keep the locale`        | Không có liên kết nội bộ nào chuyển đổi hoặc làm mất locale                                          | 6             |
| `language switcher`                | Tồn tại các liên kết `<a href>` có thể thu thập dữ liệu dẫn đến các phiên bản ngôn ngữ khác          | 6             |
| `robots.txt present`               | Đường dẫn `/robots.txt` trả về phản hồi 200                                                          | 10            |
| `robots.txt localized URLs`        | Cả trang web lẫn các URL đã bản địa hóa đều không bị chặn đối với Googlebot                          | 8             |
| `sitemap present`                  | Tìm thấy sitemap (chỉ thị robots.txt `Sitemap:`, `/sitemap.xml`, `/sitemap_index.xml`)               | 10            |
| `sitemap locale coverage`          | Mọi locale đều được liệt kê, và các mục có liên kết thay thế tự liệt kê chính nó                     | 9             |
| `sitemap alternates`               | Sơ đồ trang web chứa các liên kết thay thế `hreflang`                                                | 8             |
| `sitemap x-default`                | Sơ đồ trang web chứa hreflang `x-default`                                                            | 7             |
| `unused bundle content`            | Gói JS chính không chứa bản dịch thừa của các locale khác                                            | 8             |

Cảnh báo được tính một nửa trọng số. Điểm số là tổng có trọng số của các kiểm tra đã chạy, tính theo phần trăm (0–100). Cảnh báo và lỗi in ra các vấn đề đầu tiên; dùng `--json` để xem đầy đủ.

## Sử dụng hàm quét theo chương trình

Hàm `scan` cũng được xuất bản từ gói `@intlayer/cli` để bạn có thể gọi từ các tập lệnh của riêng mình:

```ts
import { scan } from "@intlayer/cli";

await scan("https://example.com", {
  deep: false,
  json: false,
});
```

Để truy cập ở cấp độ thấp hơn, `scanWebsite` từ `@intlayer/engine/scan` sẽ trả về một đối tượng `ScanResult` có cấu trúc:

```ts
import { scanWebsite } from "@intlayer/engine/scan";

const result = await scanWebsite("https://example.com", { deep: false });
console.log(result.score, result.totalPageSize, result.events);
```
