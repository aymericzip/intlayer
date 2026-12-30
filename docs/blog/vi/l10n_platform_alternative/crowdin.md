---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "Giải pháp thay thế Crowdin mã nguồn mở cho ứng dụng JavaScript"
description: "Bạn đang tìm giải pháp rẻ hơn Crowdin? Intlayer là mã nguồn mở, tự host miễn phí và dịch bằng khóa AI của chính bạn. Giá, giới hạn, cách chuyển đổi."
keywords:
  - thay thế crowdin
  - giải pháp thay thế crowdin
  - crowdin mã nguồn mở thay thế
  - giá crowdin
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Phiên bản ban đầu
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Giải pháp thay thế Crowdin mã nguồn mở cho ứng dụng JavaScript

Crowdin là một hệ thống quản lý bản dịch (TMS) đã trưởng thành. Nó đọc được gần như mọi định dạng tệp, có cộng đồng dịch giả lớn và miễn phí cho các dự án mã nguồn mở công khai. Nếu bạn bản địa hóa một ứng dụng di động, một backend PHP và một trung tâm trợ giúp ở cùng một nơi, rất khó thay thế nó.

Trang này nói về một trường hợp hẹp hơn: một ứng dụng JavaScript hoặc TypeScript mà phần lớn bản dịch giờ do mô hình AI tạo ra và lập trình viên xem lại. Khi đó, một TMS được host thêm vào một bước đồng bộ, một hóa đơn tính theo từ và một bản sao thứ hai của nội dung bên cạnh mã nguồn.

## Mục lục

<TOC/>

## Trả lời ngắn

Hãy giữ Crowdin nếu:

- bạn còn dịch cả nội dung ngoài JavaScript: Android XML, strings iOS, PHP, tài liệu Office;
- dịch giả tình nguyện hoặc từ agency làm việc hằng ngày trong trình biên tập của Crowdin;
- dự án của bạn công khai và mã nguồn mở, gói Free đã đủ.

Hãy cân nhắc Intlayer nếu:

- ứng dụng của bạn chạy trên React, Next.js, Vue, Nuxt, Svelte, Angular, Solid hoặc một framework JavaScript khác;
- AI đảm nhận phần lớn việc dịch, và bạn muốn trả tiền trực tiếp cho nhà cung cấp mô hình thay vì cho một nền tảng tính phí theo từ;
- bạn cần tự host, hoặc muốn nội dung có kiểu và được review ngay trong codebase.

## Chi phí của Crowdin

Crowdin tính phí theo hosted words: số từ trong tệp nguồn nhân với số ngôn ngữ đích. Một tệp 500 từ trong dự án có 10 ngôn ngữ đích tiêu tốn 5.000 hosted words.

Các gói trên trang giá của Crowdin ngày 10 tháng 12 năm 2026:

| Gói      | Giá (thanh toán theo năm) | Hosted words                                    |
| :------- | :------------------------ | :---------------------------------------------- |
| Free     | $0                        | 40.000, một dự án riêng tư, các dự án công khai |
| Pro      | từ $75/tháng              | 80.000                                          |
| Team     | từ $450/tháng             | 500.000                                         |
| Business | theo yêu cầu              | tùy chỉnh                                       |

Một ứng dụng có 8.000 từ nguồn với 10 ngôn ngữ đã lấp đầy gói Pro, và mỗi locale mới lại cộng thêm toàn bộ nguồn một lần nữa.

## Crowdin và các thư viện i18n

Crowdin tài trợ một phần đáng kể hệ sinh thái i18n JavaScript:

- `next-intl` hiển thị Crowdin là đối tác trong README cho đến phiên bản 4.15;
- README của Lingui có logo đối tác Crowdin, và người commit tích cực thứ hai của dự án là engineering lead tại Crowdin;
- Crowdin tài trợ cho maintainer của `vue-i18n` trên GitHub.

Crowdin không mua các dự án này, chúng vẫn dùng giấy phép MIT. Khoản tài trợ giúp chúng tồn tại, đồng thời cũng định hướng roadmap của chúng. Crowdin kiếm tiền từ các từ được lưu trữ và xử lý trên nền tảng của mình, nên một thư viện dịch ứng dụng của bạn miễn phí, ngay trong repo của bạn, bằng mô hình của chính bạn, sẽ cạnh tranh với sản phẩm chính của họ.

Intlayer không bán gì theo từ. Lệnh `fill` gọi mô hình bằng khóa của chính bạn, và CMS tự host là cùng một mã nguồn với bản cloud, không giới hạn.

## Intlayer làm khác ở đâu

<iframe title="Trình chỉnh sửa trực quan + CMS cho ứng dụng web của bạn: Giải thích Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer khởi đầu là một thư viện i18n, rồi một CMS phát triển xung quanh nó. Những phần thay thế được TMS:

- Mỗi component khai báo nội dung trong một tệp `.content.ts` hoặc JSON nằm cạnh nó. Kiểu được sinh ra từ nội dung đó, nên thiếu một locale sẽ làm build thất bại, và không có dự án từ xa nào cần đồng bộ.
- `npx intlayer fill` dịch các trường mới hoặc đã thay đổi bằng khóa OpenAI, Anthropic, Mistral hoặc Gemini của bạn, hoặc bằng mô hình cục bộ qua Ollama hay LM Studio. Bạn trả tiền trực tiếp cho nhà cung cấp.
- CMS và trình chỉnh sửa trực quan được phát hành dưới dạng image Docker, một container all-in-one hoặc một stack Compose. Tất cả đều Apache-2.0 + Commons Clause, không giới hạn số ghế, số từ hay số dự án.
- Trong trình chỉnh sửa trực quan, bạn nhấp vào một đoạn văn bản trong ứng dụng đang chạy và sửa nó. Thay đổi được ghi lại vào đúng tệp nội dung và đi qua quy trình review thông thường.
- Trong CI, `intlayer test` liệt kê các bản dịch còn thiếu, còn `intlayer scan` kiểm tra một trang đã deploy: `hreflang`, liên kết canonical, `<html lang>`, và lượng nội dung của các locale khác bị đóng gói vào JavaScript.
- Các adapter tương thích giữ nguyên API của `next-intl`, `vue-i18n`, Lingui, `react-i18next` và `react-intl`, và các tệp JSON hoặc PO của bạn vẫn ở nguyên chỗ cũ.

- [hướng dẫn tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)
- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [lệnh scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/scan.md)
- [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

## So sánh

|                          | Crowdin                                           | Intlayer                                  |
| :----------------------- | :------------------------------------------------ | :---------------------------------------- |
| Giấy phép                | Nền tảng độc quyền, CLI và SDK mã nguồn mở        | Apache-2.0 (CMS: Commons Clause)          |
| Hosting                  | Cloud của Crowdin                                 | Tự host miễn phí, hoặc cloud của Intlayer |
| Tính phí                 | Hosted words, theo gói                            | Miễn phí khi tự host, chỉ trả phí mô hình |
| Dịch bằng AI             | Tích hợp sẵn, theo gói của Crowdin                | Khóa của bạn hoặc mô hình cục bộ          |
| Nguồn sự thật            | Dự án Crowdin, đồng bộ với repo                   | Repo, tùy chọn thêm CMS                   |
| An toàn kiểu             | Tùy thư viện i18n bạn dùng                        | Sinh ra từ nội dung                       |
| Chỉnh sửa trong ngữ cảnh | Có                                                | Có, ghi lại vào tệp nội dung              |
| Định dạng tệp            | Hàng chục: JSON, XLIFF, PO, Android, iOS, Office… | JSON, PO, `.content.ts`, Markdown         |
| Nền tảng                 | Tất cả                                            | Chỉ framework JavaScript                  |
| Dịch giả con người       | Marketplace nhà cung cấp và cộng đồng             | Người review của chính bạn                |
| Kiểm tra i18n và SEO     | Không                                             | `intlayer scan`, tiện ích Chrome          |

## Điểm yếu của Intlayer

- Chỉ hỗ trợ framework JavaScript. Không hỗ trợ PHP, Ruby, Python, Java, .NET, iOS native hay Android native. React Native và Expo được hỗ trợ.
- Không có bộ nhớ dịch, trình quản lý thuật ngữ hay marketplace nhà cung cấp. Thuật ngữ và giọng văn được viết trong prompt `applicationContext` của cấu hình AI.
- Tự host không tốn phí giấy phép, nhưng sao lưu, nâng cấp, máy chủ mail và chi phí mô hình là việc của bạn.
- Hệ sinh thái nhỏ hơn. Crowdin có nhiều năm tích hợp với công cụ thiết kế, trung tâm trợ giúp và agency dịch thuật.

## Chuyển từ Crowdin

<Steps>
<Step number={1} title="Tải bản dịch về lần cuối">

Chạy `crowdin download` để repo của bạn có phiên bản mới nhất của mọi locale.

</Step>
<Step number={2} title="Giữ thư viện hiện tại">

Cài adapter tương thích cho thư viện của bạn, hoặc plugin đồng bộ JSON hay PO. Component và tệp message giữ nguyên.

- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)

</Step>
<Step number={3} title="Dịch trên máy của bạn trước, rồi trong CI">

Thêm một nhà cung cấp AI vào `intlayer.config.ts`, chạy `npx intlayer fill` và review diff. Sau đó chạy cùng lệnh đó trong CI ở mỗi pull request.

- [hướng dẫn CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md)

</Step>
<Step number={4} title="Cấp trình chỉnh sửa cho người không lập trình nếu cần">

Khởi chạy trình chỉnh sửa trực quan cho nội dung do lập trình viên quản lý, hoặc tự host CMS cho nội dung do đội marketing quản lý.

</Step>
</Steps>

<iframe title="Cách tự động hóa bản dịch JSON next-intl của bạn bằng Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Câu hỏi thường gặp

<FAQ>

<Question title="Crowdin có phải mã nguồn mở không?">

Không. Nền tảng là độc quyền. CLI và một số SDK của nó là mã nguồn mở trên GitHub, và các dự án mã nguồn mở công khai có thể dùng nền tảng miễn phí.

</Question>

<Question title="Có giải pháp thay thế Crowdin miễn phí không?">

Với ứng dụng JavaScript, Intlayer tự host là miễn phí và không giới hạn sử dụng; bạn chỉ trả tiền cho nhà cung cấp AI. Với mọi định dạng tệp, Weblate là một TMS mã nguồn mở hoàn toàn theo giấy phép GPL, gần với cách Crowdin hoạt động hơn. Tolgee là open core: phần lớn mã nguồn theo Apache-2.0, còn các tính năng enterprise cần license key.

</Question>

<Question title="Có giải pháp rẻ hơn Crowdin dùng AI thay cho dịch giả con người không?">

Có. Với Intlayer, lệnh gọi AI đi thẳng từ máy hoặc CI của bạn đến nhà cung cấp, nên chi phí một bản dịch đúng bằng giá mô hình tính cho token, không có phụ phí theo từ.

</Question>

<Question title="Crowdin hay Lokalise?">

Cả hai đều là TMS được host và tính phí theo từ, nhưng cách đếm khác nhau. Crowdin đếm hosted words, tức số từ lưu trữ nhân với số ngôn ngữ đích. Lokalise đếm processed words, tức mọi từ được tạo hoặc cập nhật, kể cả bởi AI hay dịch máy. Nội dung ổn định có lợi với mô hình của Lokalise, cập nhật thường xuyên có lợi với mô hình của Crowdin. Xem [giải pháp thay thế Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/Lokalise.md).

- [giải pháp thay thế Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="Tôi có thể giữ next-intl, Lingui hoặc vue-i18n không?">

Có. Các adapter tương thích giữ nguyên API của chúng, nên bạn có thể dùng CLI, trình chỉnh sửa và CMS trước, rồi chuyển component sau nếu muốn.

</Question>

</FAQ>

## Đọc thêm

- [Giải pháp thay thế Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/phrase.md)
- [Giải pháp thay thế Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/l10n_platform_alternative/Lokalise.md)
- [Tự động hóa bản dịch trong CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Thư viện i18n tốt nhất cho React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_react_i18n_library.md)
