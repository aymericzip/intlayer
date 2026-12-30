---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "Hệ thống quản lý bản dịch (TMS) là gì? Hướng dẫn 2027"
description: "Hệ thống quản lý bản dịch làm gì, TMS tính phí ra sao, TMS nào là mã nguồn mở, và khi nào một đội phát triển dịch bằng AI có thể không cần đến nó."
keywords:
  - hệ thống quản lý bản dịch
  - TMS
  - TMS là gì
  - hệ thống quản lý bản dịch mã nguồn mở
  - phần mềm quản lý bản dịch
  - hệ thống quản lý bản dịch miễn phí
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# Hệ thống quản lý bản dịch là gì, và bạn có còn cần nó không?

Hệ thống quản lý bản dịch (TMS, translation management system) là phần mềm lưu văn bản của một sản phẩm bằng mọi ngôn ngữ, gửi văn bản đó cho người dịch hoặc dịch máy, rồi trả các tệp đã dịch về sản phẩm. Nó nằm giữa code, nơi các string được dùng, và những người dịch chúng.

Suốt hai mươi năm, lớp trung gian này là cần thiết: người dịch không thể làm việc trong một repository Git, và việc dịch đủ chậm và đắt để cần một workflow riêng. Từ đó, các mô hình ngôn ngữ lớn đã làm việc dịch trở nên nhanh và rẻ, khiến phần lớn lý do tồn tại của workflow đó biến mất. Dưới đây: TMS ngày nay làm gì, được tính giá ra sao, cái nào là mã nguồn mở, và khi nào một đội phát triển có thể bỏ qua nó.

## Mục lục

<TOC/>

## TMS làm gì

Hầu hết các TMS đảm nhận cùng những việc:

- Đồng bộ với code: một CLI hoặc tích hợp Git đẩy các string nguồn lên nền tảng và kéo bản dịch về dưới dạng tệp hoặc pull request.
- Trình biên tập cho người dịch: mỗi lần một string, kèm văn bản nguồn, bình luận, ảnh chụp màn hình hoặc bản xem trước trực tiếp của trang.
- Bộ nhớ dịch và bảng thuật ngữ: các câu đã dịch được dùng lại, và các thuật ngữ đã thống nhất được áp dụng bắt buộc.
- Dịch máy và dịch bằng AI: bản nháp đầu tiên từ DeepL, Google hoặc một mô hình ngôn ngữ lớn.
- Workflow: phân công ngôn ngữ, review, phê duyệt, theo dõi tiến độ theo từng locale.
- Kiểm tra chất lượng: thiếu placeholder, giới hạn độ dài, thuật ngữ không nhất quán.
- Phân phối: tệp trong repo, hoặc cập nhật over-the-air qua CDN cho ứng dụng di động.

## TMS tính phí như thế nào

Ba thước đo, thường được kết hợp:

| Thước đo        | Tính cái gì                                                         | Ví dụ                                                           |
| :-------------- | :------------------------------------------------------------------ | :-------------------------------------------------------------- |
| Hosted words    | Số từ nguồn nhân với số ngôn ngữ đích, trong thời gian được lưu trữ | Crowdin: 500 từ trong 10 ngôn ngữ dùng 5.000 hosted words       |
| Processed words | Mọi từ được tạo hoặc cập nhật, bởi người, bởi import hay bởi AI     | Lokalise: một lượt AI trên văn bản đã thay đổi bị tính lại      |
| Ghế             | Những người có quyền truy cập, đôi khi theo vai trò                 | Ghế lập trình viên, người dịch và người review có giá khác nhau |

Ngoài nền tảng, một số nhà cung cấp còn bán dịch thuật bởi con người theo từ. Phrase niêm yết dịch chuyên nghiệp từ 0,06 US$ mỗi từ.

Để so sánh giá, hãy chiếu chúng lên mức tăng trưởng của chính bạn: hosted words tăng theo mỗi locale mới, processed words theo mỗi lần chỉnh sửa (kể cả chỉnh sửa bằng AI), và số ghế tăng theo đội.

## Bức tranh TMS

Giá lấy từ trang giá của từng nhà cung cấp vào ngày 10 tháng 12 năm 2026.

| TMS      | Giấy phép                                 | Tự host                    | Cơ sở tính phí                                       |
| :------- | :---------------------------------------- | :------------------------- | :--------------------------------------------------- |
| Crowdin  | Độc quyền                                 | Không                      | Hosted words, Pro từ $75/tháng (trả theo năm)        |
| Lokalise | Độc quyền                                 | Không                      | Processed words, từ $149/tháng                       |
| Phrase   | Độc quyền                                 | Không                      | Gói nền tảng, cộng dịch thuật theo từ                |
| Locize   | Độc quyền, do đội i18next phát triển      | Không                      | Số từ và ngôn ngữ, gói miễn phí rồi từ $7/tháng      |
| Tolgee   | Open core: Apache-2.0 cộng giấy phép EE   | Có                         | Cloud từ €59/tháng (trả theo năm), khóa giấy phép EE |
| Weblate  | GPL-3.0                                   | Có                         | Tự host miễn phí, hosting trả phí                    |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | Có, không giới hạn sử dụng | Tự host miễn phí, các gói cloud                      |

Một số nhà cung cấp TMS cũng tài trợ cho các thư viện i18n. README của i18next giới thiệu Locize là dịch vụ chính thức của những người tạo ra nó. Crowdin đã tài trợ `next-intl`, Lingui và `vue-i18n`. Paraglide gia nhập General Translation vào tháng 11 năm 2026. Một thư viện được tài trợ bởi nền tảng tính phí theo từ có rất ít lý do để làm cho việc dịch trong repo của bạn trở thành miễn phí.

## TMS mã nguồn mở

Nếu bạn cần sở hữu nền tảng, hãy xem ba cái tên này:

- Weblate hoàn toàn mã nguồn mở theo GPL và đọc được hầu hết các định dạng tệp. Đây là phương án mã nguồn mở gần nhất với một TMS được host kiểu truyền thống, có cả bộ nhớ dịch.
- Tolgee theo mô hình open core. Phần lớn code dùng Apache-2.0, nhưng các binary chính thức có kèm module enterprise theo giấy phép riêng, được mở khóa bằng một key.
- Intlayer dùng MIT (Studio: Apache 2.0 + Commons Clause) từ đầu đến cuối: thư viện, CLI, trình chỉnh sửa trực quan, backend CMS và dashboard. Ở chế độ tự host, backend không giới hạn số ghế, số từ hay số dự án, và AI chạy qua nhà cung cấp của chính bạn. Nó chỉ nhắm đến các framework JavaScript và không có bộ nhớ dịch.

- [Hướng dẫn tự host Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

## Bạn có còn cần TMS không?

<iframe title="Tất cả về i18n: Hướng dẫn đầy đủ về quốc tế hóa web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

TMS giả định có một danh mục trung tâm cho mỗi locale, được chỉnh sửa bên ngoài code bởi những người không dùng Git. Khi điều đó đúng, nó là công cụ phù hợp.

Có lẽ bạn cần nó nếu:

- người dịch hoặc agency làm phần lớn công việc, và cần bộ nhớ dịch cùng bảng thuật ngữ;
- sản phẩm trải trên nhiều nền tảng: web, iOS và Android native, email từ backend, tài liệu;
- bộ phận pháp lý hoặc thương hiệu phải phê duyệt từng string trước khi release.

Có lẽ bạn có thể bỏ qua nó nếu:

- lập trình viên viết nội dung và review bản dịch trong pull request;
- một mô hình AI tạo bản nháp đầu tiên cho mọi locale;
- ứng dụng được xây bằng một framework JavaScript duy nhất.

Trong trường hợp thứ hai, các việc của TMS chuyển vào repo. Nội dung nằm cạnh component, CLI điền các locale còn thiếu bằng key AI của bạn, CI thất bại khi thiếu bản dịch, và trình chỉnh sửa trực quan hoặc CMS phục vụ những người không viết code. [Intlayer TMS](https://intlayer.org/tms) được xây dựng xoay quanh cách làm này.

- [Intlayer TMS](https://intlayer.org/tms)
- [Tự động hóa bản dịch trong CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18n_in_ci_cd_pipelines.md)
- [i18n theo component hay tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md)

## Câu hỏi thường gặp

<FAQ>

<Question title="TMS khác công cụ CAT ở điểm nào?">

Công cụ CAT (dịch có máy tính hỗ trợ) là trình biên tập mà người dịch làm việc trong đó, có bộ nhớ dịch và gợi ý thuật ngữ. TMS quản lý toàn bộ luồng xung quanh nó: dự án, tệp, con người, hạn chót và phân phối. Hầu hết các TMS hiện đại đều có sẵn một trình biên tập CAT.

</Question>

<Question title="TMS khác CMS ở điểm nào?">

CMS quản lý nội dung: trang, bài viết, dữ liệu sản phẩm, thường trước tiên bằng một ngôn ngữ. TMS quản lý việc dịch nội dung nằm ở nơi khác. Các headless CMS có sẵn tính năng bản địa hóa, như Intlayer Studio, làm mờ ranh giới này đối với nội dung ứng dụng.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Question>

<Question title="Có hệ thống quản lý bản dịch miễn phí không?">

Weblate và Intlayer miễn phí khi tự host, không giới hạn sử dụng. Bản tự host của Tolgee miễn phí với phần Apache-2.0. Crowdin miễn phí cho các dự án mã nguồn mở công khai, và một số TMS được host có gói miễn phí nhỏ.

</Question>

<Question title="TMS nào tốt nhất cho lập trình viên?">

Tùy vào ai là người dịch. Nếu là người dịch chuyên nghiệp, hãy chọn TMS có tích hợp Git tốt nhất cho stack của bạn và thước đo phù hợp với nhịp release. Nếu là lập trình viên và AI, một thư viện có dịch AI ngay trong CLI sẽ loại bỏ hoàn toàn bước đồng bộ. [Các trang về giải pháp thay thế](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/crowdin.md) so sánh các lựa chọn chính.

- [các trang về giải pháp thay thế](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## Đọc thêm

- [Giải pháp thay thế Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/crowdin.md)
- [Giải pháp thay thế Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/Lokalise.md)
- [Giải pháp thay thế Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/phrase.md)
- [Công cụ bản địa hóa phần mềm cho ứng dụng JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/software_localization_tools.md)
- [Quốc tế hóa là gì](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/what_is_internationalization.md)
