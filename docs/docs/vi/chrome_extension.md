---
createdAt: 2026-09-22
updatedAt: 2026-12-27
priority: 6
title: Tiện ích mở rộng Chrome & Firefox, Trình quét i18n & SEO
description: Kiểm tra cấu hình i18n của bất kỳ trang web nào bằng tiện ích mở rộng Intlayer cho Chrome. Phát hiện framework, thư viện i18n, ngôn ngữ, thẻ hreflang và SEO, đồng thời chạy kiểm tra toàn diện i18n SEO.
keywords:
  - Tiện ích mở rộng Chrome
  - Trình quét i18n
  - Kiểm tra hreflang
  - SEO đa ngôn ngữ
  - Intlayer
  - Bản địa hóa
  - Công cụ phát triển
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "Kiểm tra tính năng Intlayer của một trang (phân tích, nội dung trực tiếp, cờ tính năng, thử nghiệm A/B, cơ sở dữ liệu), đổi cờ tính năng, kết nối với Studio tự lưu trữ"
  - version: 9.5.13
    date: 2026-09-30
    changes: "Thêm hỗ trợ WebMCP cho các tác nhân AI trong trình duyệt"
  - version: 9.5.6
    date: 2026-09-22
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Tiện ích mở rộng Chrome & Firefox: Trình quét i18n & SEO

## Tổng quan

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) là tiện ích mở rộng Chrome chính thức dành cho **Intlayer**. Mở tiện ích trên bất kỳ trang web nào để xem cách trang web đó xử lý quốc tế hóa: sử dụng framework và thư viện i18n nào, hỗ trợ những ngôn ngữ (locales) nào và liệu các thẻ SEO đa ngôn ngữ đã được thiết lập chính xác hay chưa.

Tiện ích hoạt động trên mọi trang web, cho dù trang web đó có sử dụng Intlayer hay không.

![Tiện ích mở rộng Intlayer cho Chrome](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[Liên kết tiện ích Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Liên kết tiện ích Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Tính năng

- **Phát hiện công nghệ**: nhận diện framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) và thư viện i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Mỗi phát hiện sẽ hiển thị bằng chứng kích hoạt nó, chẳng hạn như biến toàn cục (global variable), cookie hoặc dấu hiệu DOM.
- **Ngôn ngữ (Locales)**: liệt kê các ngôn ngữ được tìm thấy trong thuộc tính `lang`, thẻ hreflang và `og:locale`, tiền tố ngôn ngữ trên URL, cùng với cookie hoặc mục lưu trữ ngôn ngữ.
- **Thẻ SEO i18n**: kiểm tra `html lang`, `html dir`, liên kết chuẩn (canonical), thẻ hreflang, `x-default`, `og:locale` và tỷ lệ các liên kết nội bộ được bản địa hóa.
- **Điều hướng giữa các locale**: chuyển trang hiện tại sang bất kỳ phiên bản bản địa hóa nào chỉ với một cú nhấp, dựa trên các thẻ hreflang.
- **Tìm kiếm trong sitemap**: tìm kiếm mọi trang được liệt kê trong sitemap của trang web và mở trang đó trong tab hiện tại.
- **Kiểm tra toàn diện**: chạy cùng một quy trình kiểm tra như [Trình quét SEO i18n](https://intlayer.org/i18n-seo-scanner) và hiển thị điểm số trực tiếp.
- **Tính năng Intlayer**: trên trang của bạn được xây bằng Intlayer, kiểm tra phân tích và nội dung trực tiếp, đổi cờ tính năng, xem trước thử nghiệm A/B và liệt kê các bảng cơ sở dữ liệu.
- **Công cụ cho tác nhân AI (WebMCP)**: cho phép một tác nhân AI chạy trong trình duyệt kiểm tra, điều hướng và kiểm định trang web hiện tại thay bạn.

## Cài đặt

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Cài đặt [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) từ Chrome Web Store, sau đó ghim tiện ích vào thanh công cụ của bạn.

Tiện ích mở rộng hoạt động trên Chrome và bất kỳ trình duyệt dựa trên Chromium nào hỗ trợ các tiện ích mở rộng của Chrome Web Store (Edge, Brave, Arc, Opera).

  </Tab>
  <Tab label="Firefox" value="firefox">

Cài đặt [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) từ Firefox Add-ons, sau đó ghim tiện ích vào thanh công cụ của bạn.

  </Tab>
</Tabs>

## Sử dụng

### Kiểm tra một trang

1. Mở trang web bạn muốn kiểm tra.
2. Nhấp vào biểu tượng **Intlayer i18n Scanner** trên thanh công cụ.
3. Cửa sổ bật lên sẽ hiển thị các phần **Công nghệ được phát hiện**, **Ngôn ngữ** và **Thẻ SEO i18n** cho trang hiện tại.

Quá trình phát hiện chạy cục bộ trong trình duyệt của bạn và chỉ trên tab hiện tại.

### Điều hướng giữa các locale

![Điều hướng của tiện ích mở rộng Intlayer cho Chrome](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

Phần **Điều hướng** liệt kê các **Phiên bản bản địa hóa** của trang hiện tại, được đọc từ các thẻ hreflang của trang. Nhấp vào một locale để mở phiên bản đó trong tab hiện tại.

Trong **Các trang trong sitemap**, nhập để tìm kiếm các URL trong sitemap của trang web, rồi nhấp vào một kết quả để mở.

### Chạy kiểm tra toàn diện

![Điểm kiểm tra của tiện ích mở rộng Intlayer cho Chrome](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

Cuộn xuống phần **Kiểm tra toàn diện** và nhấp vào **Chạy kiểm tra i18n toàn diện**. Kết quả sẽ hiển thị ngay khi từng mục kiểm tra hoàn tất, được nhóm thành:

- **Trang**: thuộc tính `html lang` và `dir`, ngôn ngữ hiện tại, thẻ hreflang, `x-default`, liên kết canonical, liên kết nội bộ được bản địa hóa, bộ chọn ngôn ngữ, biểu tượng cờ và nội dung ngôn ngữ không sử dụng được đính kèm trong bundle JavaScript.
- **Robots.txt**: sự hiện diện và kiểm tra xem các đường dẫn ngôn ngữ có thể thu thập dữ liệu (crawlable) hay không.
- **Sitemap**: sự hiện diện, danh sách từng ngôn ngữ, liên kết thay thế và `x-default`.
- **Tên miền**: số lượng ngôn ngữ được phát hiện trên toàn bộ trang web.

Mỗi mục kiểm tra được đánh dấu là đạt, cảnh báo hoặc không đạt, và điểm số sẽ tóm tắt tình trạng SEO i18n tổng thể của trang.

### Kiểm tra tính năng Intlayer của trang

Khi phát hiện Intlayer trên trang, mục **Tính năng Intlayer** xuất hiện bên dưới các công nghệ được phát hiện.

1. Nhấp **Kiểm tra tính năng Intlayer**, rồi **Đăng nhập Studio** nếu bạn chưa đăng nhập. Với Studio tự lưu trữ, hãy [đặt địa chỉ của nó trước](#ket-noi-voi-studio-tu-luu-tru).
2. Quay lại bảng. Bảng tìm các dự án của bạn có `auth.applicationURL` bao phủ trang, và liệt kê các tính năng mà cấu hình của chúng sử dụng.
3. Chọn dự án và môi trường nếu có nhiều, rồi kiểm tra từng tính năng.

**Hiện các tính năng chưa dùng** liệt kê các tính năng còn lại kèm liên kết tới tài liệu. Nếu một tính năng bạn đang dùng nằm ở đó, hãy chạy lại `npx intlayer config push`: tiện ích đọc cấu hình lưu trong Studio.

#### Phân tích

Nhấp **Kiểm tra phân tích**. Máy chủ Intlayer truy cập `auth.applicationURL` của bạn để xem SDK có ở đó không và đang dùng access key nào. Việc kiểm tra có thể mất tới một phút, và lượt truy cập này không được tính vào thống kê. Bảng cho biết Studio nhận lượt xem trang gần nhất khi nào, hoặc cần sửa gì. Xem [Phân tích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md#kiem-tra-hoat-đong).

#### Nội dung trực tiếp

Nhấp **Kiểm tra máy chủ live**. Studio gửi một bài kiểm tra tới máy chủ [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md) của bạn, và bảng cho biết từng liên kết có hoạt động không: từ Studio tới `intlayer live`, giữa `intlayer live` và máy chủ web của bạn, rồi tới trang. Hoạt động ở chế độ proxy và trên cổng riêng.

Sau đó bảng liệt kê các feature flag mà trang nhận được. Đổi một flag hoặc nội dung trong Studio: tên của nó xuất hiện khi thay đổi tới trang.

#### Cờ tính năng

Nhấp **Kiểm tra** để liệt kê các [cờ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/feature_flags.md) của môi trường, rồi đổi giá trị như trong Studio. Thay đổi áp dụng cho mọi khách truy cập của môi trường, và yêu cầu xác nhận ở production. Cờ có quy tắc hiển thị số quy tắc áp dụng trước giá trị. Vai trò của bạn trong dự án phải cho phép ghi cờ, nếu không danh sách chỉ đọc.

#### Thử nghiệm A/B

Nhấp **Kiểm tra** để liệt kê các [thử nghiệm](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md) và các nhánh, rồi nhấp một nhánh để xem trong tab hiện tại. Chỉ tab này thay đổi, và các lượt truy cập này không tính vào kết quả. **Dừng xem trước** quay về nhánh bạn được gán.

#### Cơ sở dữ liệu

Nhấp **Kiểm tra** để liệt kê các bảng của [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_database.md), kèm số bản ghi và khách truy cập có đọc được hay không.

### Kết nối với Studio tự lưu trữ

Mở menu tài khoản, mở rộng **Phiên bản Studio**, nhập `STUDIO_URL` và `BACKEND_URL` của [phiên bản tự lưu trữ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md), rồi nhấp **Kết nối**. Trình duyệt yêu cầu quyền truy cập máy chủ API. Khi đó tài khoản và các tính năng Intlayer dùng phiên bản của bạn; kiểm toán đầy đủ vẫn chạy trên `back.intlayer.org`.

### Sử dụng với tác nhân AI (WebMCP)

Tiện ích hỗ trợ [WebMCP](https://webmachinelearning.github.io/webmcp/), tiêu chuẩn trình duyệt cho phép trang web và tiện ích cung cấp công cụ cho các tác nhân AI chạy trong trình duyệt. Khi cửa sổ bật lên đang mở, tác nhân có thể dùng tiện ích giống như bạn, ví dụ để:

- Giải thích cách trang web hiện tại xử lý quốc tế hóa và hướng dẫn chuyển đổi sang Intlayer nào phù hợp với thư viện i18n của nó.
- Duyệt trang web: chuyển sang phiên bản bản địa hóa của trang, hoặc tìm và mở một trang có trong sitemap.
- Chạy kiểm định đầy đủ, tóm tắt các mục kiểm tra thất bại và đề xuất cách khắc phục.
- Trả lời các câu hỏi về Intlayer dựa trên tài liệu của nó.

## Quyền riêng tư và cấp phép

Tiện ích mở rộng chỉ yêu cầu các quyền tối thiểu:

- **activeTab** và **scripting**: bộ phát hiện chỉ chạy trên tab bạn đang xem và chỉ khi bạn mở cửa sổ bật lên.
- **back.intlayer.org**: nhận URL của trang được kiểm tra cùng các công nghệ phát hiện trên đó, URL cần quét khi bạn chạy kiểm toán đầy đủ, và origin của trang khi bạn kiểm tra tính năng Intlayer của nó. Máy chủ này cũng đọc phiên Studio của bạn, và đổi cờ tính năng khi bạn yêu cầu. Phiên bản tự lưu trữ thay thế nó cho phiên và các tính năng Intlayer.
- **mcp.intlayer.org**: chỉ được kết nối khi có tác nhân trình duyệt WebMCP, để tải các công cụ tài liệu của Intlayer.

Không có lịch sử duyệt web nào được thu thập và không có gì chạy ngầm.

## Câu hỏi thường gặp

<FAQ>

<Question title="Trang web có cần phải sử dụng Intlayer không?">

Không. Tiện ích có thể kiểm tra bất kỳ trang web nào, bất kể trang đó sử dụng framework hay thư viện i18n nào.

</Question>
<Question title="Tại sao một công nghệ không được phát hiện?">

Việc phát hiện dựa trên những gì trang web hiển thị trong trình duyệt: biến toàn cục, cookie, thẻ meta và dấu hiệu DOM. Một số bản build production sẽ loại bỏ các dấu hiệu này, vì vậy một thư viện có thể đang được sử dụng mà không để lại dấu vết rõ ràng.

</Question>
<Question title="Làm cách nào để khắc phục các vấn đề phát hiện bởi kiểm tra?">

Hầu hết các mục kiểm tra đều tương ứng với cấu hình định tuyến hoặc siêu dữ liệu. Với Intlayer, hreflang, canonical, `x-default`, liên kết bản địa hóa, sitemap và robots.txt được tạo tự động từ [cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md) của bạn. Xem hướng dẫn tích hợp cho framework của bạn, ví dụ: [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nuxt.md) hoặc [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_tanstack.md).

- [cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_tanstack.md)

</Question>

</FAQ>

## Công cụ liên quan

- [Tiện ích mở rộng VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [Máy chủ MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)
- [Máy chủ LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
