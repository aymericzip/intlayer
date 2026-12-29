---
createdAt: 2026-12-10
updatedAt: 2026-12-29
priority: 8
title: "Công cụ bản địa hóa phần mềm cho ứng dụng JavaScript (2027)"
description: "Những công cụ bản địa hóa mà một ứng dụng JavaScript cần: thư viện i18n, trích xuất string, dịch AI hoặc dịch máy, TMS hoặc CMS, kiểm tra CI và kiểm tra SEO."
keywords:
  - phần mềm bản địa hóa
  - công cụ bản địa hóa
  - công cụ bản địa hóa phần mềm
  - nền tảng bản địa hóa
  - bản địa hóa ứng dụng
  - công cụ i18n
slugs:
  - blog
  - software-localization-tools
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Công cụ bản địa hóa phần mềm: stack cho một ứng dụng JavaScript

"Phần mềm bản địa hóa" bao gồm những thứ rất khác nhau: một thư viện React, một lệnh trích xuất string, một nền tảng dịch thuật, một API dịch máy, một bước kiểm tra trong CI. Các danh sách công cụ bản địa hóa thường trộn chúng lại, khiến việc so sánh trở nên khó khăn.

Bài hướng dẫn này chia công việc thành sáu lớp, nêu các công cụ phổ biến cho từng lớp và đưa ra ba stack hoạt động tốt cho một ứng dụng JavaScript. Bài không đề cập đến di động native, game hay tài liệu, vì ở đó công cụ khác hẳn.

## Mục lục

<TOC/>

## Sáu lớp

| Lớp                    | Nhiệm vụ                                              | Công cụ phổ biến                                                                         |
| :--------------------- | :---------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| 1. Thư viện i18n       | Hiển thị đúng văn bản, số nhiều, ngày tháng và con số | `react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui, Intlayer                 |
| 2. Trích xuất          | Đưa các string hard-code ra khỏi component            | `i18next-cli`, `formatjs extract`, `lingui extract`, `intlayer extract`                  |
| 3. Dịch                | Tạo ra các locale còn lại                             | Người dịch, DeepL, Google Translate, LLM (OpenAI, Anthropic, Mistral)                    |
| 4. Quản lý             | Cho phép mọi người chỉnh sửa và review bản dịch       | TMS (Crowdin, Lokalise, Phrase, Tolgee, Weblate, Locize), CMS, trình chỉnh sửa trực quan |
| 5. Kiểm tra chất lượng | Bắt các bản dịch thiếu hoặc hỏng trước khi release    | Kiểu, test key bị thiếu, pseudo-locale, xác thực ICU                                     |
| 6. Phân phối và SEO    | Phục vụ đúng locale cho người dùng và crawler         | Định tuyến theo locale, `hreflang`, sitemap đã bản địa hóa, kiểm tra bundle              |

Lớp 4 được chú ý nhiều nhất, vì đó là lớp có đội ngũ bán hàng đứng sau. Theo kinh nghiệm của tôi, bug trên production đến từ các lớp 1, 5 và 6.

## 1. Thư viện i18n

Thư viện quyết định nội dung nằm ở đâu và bao nhiêu phần trong đó tới được trình duyệt. Trong [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md), hầu hết các thư viện gửi kèm nội dung của mọi trang khác (khoảng 90% nội dung đã dịch trong bundle) cho đến khi namespace được tách thủ công. Hãy chọn dựa trên điều đó, không phải số lượt tải. [Hướng dẫn React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_react_i18n_library.md) đi qua từng bước của lựa chọn này.

- [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md)
- [Hướng dẫn React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_react_i18n_library.md)

## 2. Trích xuất

<iframe title="Tất cả về i18n: Hướng dẫn đầy đủ về quốc tế hóa web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Công cụ trích xuất hoạt động ở ba cấp độ. Công cụ trích xuất key (`formatjs extract`, `i18next-cli extract`) thu thập các key bạn đã bọc trong một hàm và ghi chúng vào một catalog. Công cụ trích xuất message (`lingui extract`) dùng văn bản nguồn làm key, nên bạn bọc văn bản trong một macro thay vì tự đặt key. Công cụ viết lại code tự tìm văn bản hard-code: `i18next-cli localize` bọc nó trong `t()` và kết nối dự án với Locize, còn compiler của Intlayer chuyển nó vào các tệp nội dung cạnh từng component, ngay trong repo của bạn.

- [Compiler của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)
- [Compiler hay i18n khai báo](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md)

## 3. Dịch

Ba nguồn, thường được kết hợp:

- Người dịch, trong công ty hoặc qua agency, phù hợp nhất với nội dung marketing và văn bản pháp lý, đồng thời là lựa chọn chậm và đắt nhất.
- Dịch máy (DeepL, Google Translate) nhanh và rẻ, nhưng làm việc từng câu một và không biết gì về sản phẩm của bạn.
- Các mô hình ngôn ngữ lớn nhận được ngữ cảnh: component, giọng văn, những thuật ngữ cần giữ nguyên. Vì vậy nhiều đội giờ bắt đầu dịch UI bằng một bản nháp từ LLM.

Nơi gọi mô hình ảnh hưởng đến hóa đơn. Bên trong một TMS, dịch AI được tính phí theo điều khoản của nền tảng. Từ CLI của chính bạn, bạn trả tiền trực tiếp cho nhà cung cấp mô hình.

## 4. Quản lý

Đây là lớp mà mọi người muốn nói khi nhắc đến "nền tảng bản địa hóa". Có hai mô hình:

- Một TMS giữ một bản sao của mọi string và đồng bộ nó với repo. Phù hợp khi người dịch hoặc agency làm phần lớn công việc. Xem [hệ thống quản lý bản dịch làm gì](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/translation_management_system.md).
- Repo vẫn là nguồn sự thật, với một trình chỉnh sửa trực quan hoặc CMS ở trên cho những người không viết code. Phù hợp khi lập trình viên và AI làm phần lớn công việc.

- [hệ thống quản lý bản dịch làm gì](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/translation_management_system.md)

## 5. Kiểm tra chất lượng

Bug dịch thuật lọt lên production vì không ai kiểm tra chúng. Bốn bước kiểm tra bắt được phần lớn:

- Gắn kiểu cho key, để `t("checkout.totl")` làm build thất bại.
- Một test bản dịch thiếu trong CI, để không locale nào được phát hành khi mới dịch một nửa.
- Xác thực placeholder và số nhiều, để `{count}` không bị dịch thành `{số_lượng}`.
- Một pseudo-locale, để phát hiện string hard-code và layout bị vỡ khi văn bản dài hơn.

- [Phát hiện bản dịch còn thiếu](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/detecting_missing_translations.md)
- [Kiểm thử bản dịch](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18n_testing_strategies.md)

## 6. Phân phối và SEO

Một trang đã dịch mà công cụ tìm kiếm không tìm thấy, hoặc mang theo chín ngôn ngữ khác trong JavaScript của nó, mới chỉ xong một nửa. Hãy kiểm tra locale trong URL, `<html lang>`, các alternate `hreflang` trỏ qua lại lẫn nhau, sitemap đã bản địa hóa, và lượng nội dung của các locale khác lọt vào bundle. [Trình quét SEO i18n](https://intlayer.org/i18n-seo-scanner) chạy các bước kiểm tra này trên bất kỳ URL công khai nào, còn `npx intlayer scan` chạy chúng từ CI.

- [Trình quét SEO i18n](https://intlayer.org/i18n-seo-scanner)
- [Lệnh scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/scan.md)
- [Hướng dẫn hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/hreflang_guide_multilingual_seo.md)

## Ba stack hoạt động tốt

<Tabs defaultTab="classic">
  <Tab label="Lấy TMS làm trung tâm" value="classic">

Cho một sản phẩm có người dịch hoặc agency, và nhiều nền tảng.

- Thư viện: `react-i18next`, `next-intl` hoặc `vue-i18n`
- Trích xuất: công cụ trích xuất của chính thư viện
- Dịch: người dịch trong TMS, dịch máy làm bản nháp
- Quản lý: Crowdin, Lokalise hoặc Phrase, đồng bộ qua tích hợp GitHub của họ
- Kiểm tra: một script kiểm tra key bị thiếu trong CI

Stack này đã được kiểm chứng và có tài liệu đầy đủ. Bạn trả tiền theo từ hoặc theo ghế, và repo với nền tảng có thể lệch nhau giữa hai lần đồng bộ.

  </Tab>
  <Tab label="Lấy repo làm trung tâm" value="repo">

Cho một ứng dụng JavaScript mà lập trình viên quản lý nội dung và AI viết bản nháp đầu tiên.

- Thư viện và trích xuất: Intlayer, với compiler hoặc tệp `.content.ts`
- Dịch: `intlayer fill` với key AI của bạn hoặc một mô hình cục bộ
- Quản lý: pull request, cộng với trình chỉnh sửa trực quan hoặc CMS tự host
- Kiểm tra: kiểu được sinh tự động, `intlayer test` và `intlayer scan` trong CI

Bạn có một nguồn sự thật duy nhất và không có hóa đơn theo từ, nhưng stack này chỉ dành cho các framework JavaScript và không có bộ nhớ dịch.

  </Tab>
  <Tab label="Kết hợp" value="hybrid">

Cho một đội đã có thư viện và một TMS do bộ phận marketing sử dụng.

- Thư viện: giữ thư viện hiện tại, thông qua adapter tương thích của Intlayer hoặc plugin đồng bộ JSON
- Dịch: `intlayer fill` cho ứng dụng, TMS cho các trang marketing
- Quản lý: TMS cho người dịch, trình chỉnh sửa trực quan cho lập trình viên
- Kiểm tra: `intlayer test` trong CI

Cách này giảm hóa đơn theo từ cho các string của ứng dụng mà không phải viết lại.

- [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md)

  </Tab>

</Tabs>

## Câu hỏi thường gặp

<FAQ>

<Question title="Phần mềm bản địa hóa là gì?">

Phần mềm giúp điều chỉnh một sản phẩm cho các ngôn ngữ và khu vực khác. Với một ứng dụng, đó là thư viện i18n trong code, cộng với các công cụ để trích xuất, dịch, review, kiểm thử và phân phối văn bản. Hệ thống quản lý bản dịch là một trong những công cụ đó, không phải toàn bộ stack.

</Question>

<Question title="Có phần mềm bản địa hóa miễn phí không?">

Có. Các thư viện i18n đều là mã nguồn mở. Về quản lý bản dịch, Weblate và Intlayer miễn phí khi tự host, và CLI của Intlayer dịch bằng key AI của chính bạn. Các TMS được host thường có một gói miễn phí nhỏ.

</Question>

<Question title="AI có thể thay thế công cụ bản địa hóa không?">

AI thay thế phần lớn bước dịch, không phải phần còn lại. Bạn vẫn cần một thư viện để hiển thị văn bản, các bước kiểm tra để bắt những gì mô hình bỏ sót, và một cách để con người review và sửa lại.

</Question>

</FAQ>

## Đọc thêm

- [Hệ thống quản lý bản dịch là gì](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/translation_management_system.md)
- [Cách dịch ứng dụng của bạn sang nhiều ngôn ngữ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_translate_an_app.md)
- [Giải pháp thay thế Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/crowdin.md)
- [Giải pháp thay thế Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/Lokalise.md)
- [Giải pháp thay thế Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/phrase.md)
- [Benchmark thư viện i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)
