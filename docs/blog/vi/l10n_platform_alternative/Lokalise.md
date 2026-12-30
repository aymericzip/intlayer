---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "Giải pháp thay thế Lokalise mã nguồn mở cho ứng dụng JavaScript"
description: "Lokalise giờ tính phí theo số từ đã xử lý, kể cả AI. Intlayer là giải pháp thay thế mã nguồn mở cho ứng dụng JS: tự host, khóa AI của riêng bạn, nội dung có kiểu."
keywords:
  - thay thế lokalise
  - đối thủ lokalise
  - giá lokalise
  - lokalise mã nguồn mở thay thế
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Phiên bản ban đầu
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Giải pháp thay thế Lokalise mã nguồn mở cho ứng dụng JavaScript

Lokalise nổi tiếng là hệ thống quản lý bản dịch (TMS) mà lập trình viên không ngại dùng: trình biên tập gọn gàng, API vững chắc, plugin Figma, cập nhật over-the-air cho ứng dụng di động. Với một đội sản phẩm phát hành web, iOS và Android từ cùng một bộ key, nó vẫn làm tốt việc đó.

Lokalise giờ tính phí theo processed words, và bản dịch AI cũng được tính vào. Nếu AI tạo ra phần lớn bản dịch của bạn, bạn đang trả đơn giá theo từ của gói cho một công việc rẻ hơn nhiều nếu trả thẳng cho nhà cung cấp mô hình.

## Mục lục

<TOC/>

## Trả lời ngắn

Hãy giữ Lokalise nếu:

- bạn phát hành ứng dụng iOS và Android native và dựa vào cập nhật string over-the-air;
- nhà thiết kế soạn nội dung trong Figma trước khi lập trình viên viết code;
- bạn muốn một nền tảng được host sẵn, không phải vận hành hạ tầng.

Hãy cân nhắc Intlayer nếu:

- sản phẩm của bạn là ứng dụng web xây bằng React, Next.js, Vue, Nuxt, Svelte, Angular hoặc một framework JavaScript khác;
- AI đảm nhận phần lớn việc dịch và thứ bạn thực sự trả tiền là hạn mức processed words;
- bạn muốn nội dung có kiểu ngay trong codebase, hoặc cần tự host.

## Lokalise tính phí hiện nay ra sao

Các gói của Lokalise dựa trên processed words, không dựa trên số key hay số ghế. Theo trung tâm trợ giúp của họ, một từ được tính khi một thao tác tạo hoặc cập nhật nội dung ở ngôn ngữ gốc hoặc ngôn ngữ đích, dù là thủ công, qua import, bằng AI hay bằng dịch máy. Một key đã xóa rồi import lại sẽ bị tính lần nữa.

Các gói trên trang giá của Lokalise ngày 10 tháng 12 năm 2026:

| Gói        | Giá          |
| :--------- | :----------- |
| Explorer   | $149/tháng   |
| Growth     | $379/tháng   |
| Advanced   | $1.049/tháng |
| Enterprise | theo yêu cầu |

Với một đội dịch bằng AI trước tiên, mỗi lần sửa văn bản nguồn kích hoạt một lượt AI mới đều tính lại số từ, và giá dịch AI đi theo gói chứ không theo chi phí thực của mô hình.

## Cùng vòng lặp đó với Intlayer

<iframe title="Trình chỉnh sửa trực quan + CMS cho ứng dụng web của bạn: Giải thích Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer giữ vòng lặp bên trong repo và CI của bạn:

- Mỗi component có một tệp `.content.ts` hoặc JSON chứa tất cả locale. Kiểu được sinh tự động, nên `tsc` bắt được key thiếu và build bắt được locale thiếu.
- `npx intlayer fill` chỉ gửi các trường mới hoặc đã thay đổi tới nhà cung cấp của bạn (OpenAI, Anthropic, Mistral, Gemini) hoặc tới mô hình cục bộ qua Ollama hay LM Studio. Một tệp journal ghi lại những gì đã được dịch, nên văn bản không đổi sẽ không bao giờ bị gửi hai lần.
- Người không lập trình sửa văn bản trong trình chỉnh sửa trực quan, chạy ngay trên ứng dụng của bạn và ghi thay đổi lại vào tệp nội dung. CMS lo phần nội dung cần thay đổi mà không phải deploy.
- Bạn có thể dùng cloud của Intlayer, hoặc tự host CMS và trình chỉnh sửa bằng Docker. Bản tự host dùng Apache-2.0 + Commons Clause, không giới hạn số ghế, số từ hay số dự án.
- `intlayer scan` kiểm tra một trang đã deploy: `hreflang`, liên kết canonical, `<html lang>` và nội dung của các locale khác bị lọt vào bundle JavaScript. TMS không kiểm tra những điều này.

- [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)
- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [hướng dẫn tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)
- [lệnh scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/scan.md)

## So sánh

|                      | Lokalise                              | Intlayer                                  |
| :------------------- | :------------------------------------ | :---------------------------------------- |
| Giấy phép            | Độc quyền                             | Apache-2.0 (CMS: Commons Clause)          |
| Hosting              | Cloud của Lokalise                    | Tự host miễn phí, hoặc cloud của Intlayer |
| Tính phí             | Processed words, theo gói             | Miễn phí khi tự host, chỉ trả phí mô hình |
| Dịch bằng AI         | Tích hợp sẵn, tính là processed words | Khóa của bạn hoặc mô hình cục bộ          |
| Nguồn sự thật        | Dự án Lokalise, đồng bộ với repo      | Repo, tùy chọn thêm CMS                   |
| An toàn kiểu         | Tùy thư viện i18n bạn dùng            | Sinh ra từ nội dung                       |
| Công cụ thiết kế     | Plugin Figma                          | Không có                                  |
| Di động              | SDK iOS và Android, over-the-air      | Chỉ React Native và Expo                  |
| Nền tảng             | Tất cả                                | Chỉ framework JavaScript                  |
| Kiểm tra i18n và SEO | Không                                 | `intlayer scan`, tiện ích Chrome          |

## Điểm yếu của Intlayer

- Chỉ hỗ trợ framework JavaScript: không có iOS hay Android native, không có PHP, Ruby, Python, Java hay .NET.
- Không tích hợp với công cụ thiết kế, nên nội dung viết trong Figma phải chuyển sang thủ công.
- Không có bộ nhớ dịch hay trình quản lý thuật ngữ. Thuật ngữ và giọng văn được viết trong prompt `applicationContext`.
- Tự host cần thời gian vận hành. Nếu bạn không muốn vận hành gì cả, hãy dùng bản cloud hoặc tiếp tục dùng một TMS được host.

## Câu hỏi thường gặp

<FAQ>

<Question title="Với một đội do lập trình viên dẫn dắt, thư viện i18n mã nguồn mở hay TMS tốt hơn?">

Với một đội mà lập trình viên viết và review nội dung, một thư viện có dịch AI ngay trong CLI thường thắng: một nguồn sự thật duy nhất, không cần đồng bộ, và mọi key đều có kiểu. TMS đáng dùng khi người không lập trình dịch phần lớn nội dung, hoặc khi sản phẩm trải trên các nền tảng mà thư viện không hỗ trợ.

</Question>

<Question title="Các đối thủ chính của Lokalise là ai?">

TMS được host: Crowdin, Phrase, Transifex, Smartling. Mã nguồn mở: Weblate theo GPL, và Tolgee theo mô hình open core. Với ứng dụng JavaScript dịch bằng AI, Intlayer thay TMS bằng một thư viện, một CLI và một CMS có thể tự host.

</Question>

<Question title="Startup không có đội vận hành nên dùng nền tảng dịch nào?">

Một nền tảng được host. Với Intlayer, đó là bản cloud, hoặc chỉ dùng CLI: `fill` và `test` chạy trong CI hiện có của bạn mà không cần máy chủ. Tự host miễn phí, nhưng khi đó sao lưu và nâng cấp là trách nhiệm của bạn.

</Question>

<Question title="Tôi có thể rời Lokalise mà không phải viết lại component không?">

Có. Tải tệp của bạn từ Lokalise, rồi dùng adapter tương thích cho thư viện của bạn (`react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui) hoặc plugin đồng bộ JSON. Component vẫn giữ nguyên API hiện tại.

- [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)
- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)

</Question>

</FAQ>

## Đọc thêm

- [Giải pháp thay thế Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/crowdin.md)
- [Giải pháp thay thế Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/phrase.md)
- [Tự động hóa bản dịch trong CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18n_in_ci_cd_pipelines.md)
- [Phát hiện bản dịch còn thiếu](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/detecting_missing_translations.md)
