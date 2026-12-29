---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "Ý nghĩa i18n: Quốc tế hóa là gì? (so với l10n)"
description: "i18n là viết tắt của internationalization (quốc tế hóa): i, 18 chữ cái, n. Phạm vi của nó, khác gì l10n, g11n và t9n, kèm ví dụ code và các lỗi thường gặp."
keywords:
  - ý nghĩa i18n
  - i18n là viết tắt của gì
  - i18n là gì
  - i18n
  - i18n vs l10n
  - l10n
  - quốc tế hóa
  - bản địa hóa
  - Blog
  - phát triển web
  - đa ngôn ngữ
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# Ý nghĩa i18n: quốc tế hóa là gì và khác l10n ở điểm nào

**i18n** là viết tắt của internationalization (quốc tế hóa): chữ cái đầu i, chữ cái cuối n và 18 chữ cái nằm giữa. Nó có nghĩa là xây dựng phần mềm sao cho có thể thích ứng với bất kỳ ngôn ngữ và khu vực nào (văn bản, ngày tháng, số, tiền tệ, hướng văn bản) mà không phải sửa code.

<iframe title="Tất cả về i18n: Hướng dẫn đầy đủ về quốc tế hóa web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Mục lục

<TOC/>

## i18n nghĩa là gì?

"i18n" là một numeronym (từ viết tắt bằng số): một từ được rút gọn thành chữ cái đầu, số chữ cái bị lược bỏ và chữ cái cuối. Developer dùng nó vì từ đầy đủ quá dài để gõ. Một số từ phổ biến khác là l10n (localization, bản địa hóa) và a11y (accessibility, khả năng truy cập).

Trong thực tế, một ứng dụng đã được quốc tế hóa giữ văn bản và định dạng bên ngoài code. Thay vì một nhãn viết cứng (hardcode):

```jsx
<button>Submit</button>
```

component sẽ đọc một key, và ứng dụng tải từ điển phù hợp với ngôn ngữ của người dùng:

```jsx
<button>{t("submit_button")}</button>
```

Để thêm tiếng Nhật, bạn chỉ cần thêm một từ điển tiếng Nhật và giữ nguyên component.

## i18n so với l10n, g11n và t9n

| Thuật ngữ | Viết tắt của                       | Phạm vi                                                                                               | Ví dụ                                                                   |
| :-------- | :--------------------------------- | :---------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------- |
| i18n      | internationalization (quốc tế hóa) | Chuẩn bị code cho mọi locale: tách strings, định dạng theo locale, bố cục từ phải sang trái           | Thay `<button>Submit</button>` bằng `t("submit_button")`                |
| l10n      | localization (bản địa hóa)         | Điều chỉnh sản phẩm cho một locale: văn bản đã dịch, định dạng địa phương, hình ảnh, nội dung pháp lý | Phát hành bản tiếng Pháp với "Envoyer" và ngày theo dạng ngày/tháng/năm |
| g11n      | globalization (toàn cầu hóa)       | Chiến lược tổng thể để kinh doanh ở nhiều thị trường, kết hợp i18n và l10n                            | Quyết định ra mắt ở Đức và Nhật, rồi thực hiện công việc cho cả hai     |
| t9n       | translation (dịch thuật)           | Chuyển văn bản từ ngôn ngữ này sang ngôn ngữ khác. Đây là một phần của l10n                           | Dịch "Submit" thành "Envoyer"                                           |

i18n được làm một lần, chủ yếu bởi developer. l10n được lặp lại cho mỗi locale mới, thường do người dịch đảm nhận. Hãy hình dung i18n như việc chế tạo một chiếc xe có thể đặt vô lăng ở bên nào cũng được, còn l10n là chuyển vô lăng sang bên phải để bán xe ở Vương quốc Anh.

## i18n trông như thế nào trong code

Một phiên bản tối giản, không dùng thư viện:

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

Ứng dụng thực tế cần nhiều hơn thế: số nhiều, lazy loading theo trang và theo locale, key có kiểu (typed keys), routing theo locale. Đó là những gì các thư viện i18n đảm nhận. Để chọn một thư viện cho stack của bạn:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_react_i18n_library.md)
- [Vue và Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_vue_i18n_library.md)
- [Svelte và SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_solid_i18n_library.md)
- [Next.js: next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [Cách dịch ứng dụng của bạn sang nhiều ngôn ngữ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_translate_an_app.md)

## Những gì cần được quốc tế hóa?

1. Văn bản: tiêu đề, nội dung, nút bấm, placeholder.
2. Thông báo lỗi: "Invalid email address" trở thành "Adresse e-mail non valide" trong tiếng Pháp.
3. Email và thông báo: đặt lại mật khẩu, xác nhận đơn hàng, push notification.
4. Nhãn accessibility: văn bản `alt` và giá trị `aria-label`, để trình đọc màn hình đọc bằng ngôn ngữ của người dùng.
5. Số: "1,000.50" ở Mỹ, "1.000,50" ở Đức.
6. Tiền tệ: ký hiệu, vị trí của nó và dấu phân cách đều thay đổi ("$1,000.50" so với "1.000,50 €"). Việc quy đổi chính số tiền là một quyết định về giá, nằm ngoài phạm vi i18n.
7. Đơn vị: 68°F cho người dùng Mỹ, 20°C cho hầu hết những nơi khác.
8. Hướng văn bản: tiếng Ả Rập và tiếng Hebrew được đọc từ phải sang trái, nên bố cục phải được lật ngược.
9. Ngày và giờ: "12/25/2026, 3:00 PM" ở Mỹ, "25/12/2026 15:00" ở Pháp.
10. Múi giờ: một webinar lúc 3:00 PM EST là 8:00 PM GMT đối với người xem ở London.

## Vì sao i18n quan trọng

Những người không đọc được tiếng Anh chỉ có thể dùng sản phẩm của bạn nếu nó nói ngôn ngữ của họ, và ngày tháng, giá cả, đơn vị theo định dạng quen thuộc thì dễ đọc đúng hơn. Công cụ tìm kiếm cũng có thể xếp hạng từng phiên bản ngôn ngữ trong thị trường riêng của nó, miễn là URL, thẻ `hreflang` và `<html lang>` được thiết lập đúng. Xem [SEO và i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/internationalization_and_SEO.md) và [hướng dẫn hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/hreflang_guide_multilingual_seo.md).

- [SEO và i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/internationalization_and_SEO.md)
- [Hướng dẫn hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/hreflang_guide_multilingual_seo.md)

## Những thách thức thường gặp của i18n

![minh họa khó khăn i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- Bảo trì: mọi thay đổi nội dung phải đến được mọi ngôn ngữ, nếu không các phiên bản sẽ lệch nhau.
- Nối strings: `"Hello, " + username + "!"` bị hỏng trong những ngôn ngữ có thứ tự từ khác. Hãy dùng placeholder như `Hello, {username}!`.
- Số nhiều: tiếng Anh có hai dạng, tiếng Ả Rập có sáu, tiếng Nhật có một. Hãy dùng ICU MessageFormat hoặc API số nhiều của thư viện. Xem [định dạng ICU message](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/icu_message_format.md).
- Độ dài văn bản: strings tiếng Đức thường dài hơn tiếng Anh, nên các nút có chiều rộng cố định bị tràn chữ.
- Encoding: dùng UTF-8 ở mọi nơi, nếu không các hệ chữ không phải Latin sẽ biến thành ký tự lỗi.
- Chuyển ngôn ngữ: người dùng muốn đổi ngôn ngữ mà không phải tải lại ứng dụng hay đăng nhập lại.
- Hỗ trợ từ phải sang trái: thêm RTL muộn đồng nghĩa với việc làm lại bố cục.
- Ý nghĩa văn hóa: biểu tượng, màu sắc và cử chỉ không mang cùng một ý nghĩa ở mọi nơi.

- [Định dạng ICU message](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/icu_message_format.md)

## Thực tiễn tốt nhất

- Lên kế hoạch i18n từ commit đầu tiên. Bổ sung về sau đồng nghĩa với việc săn lùng các strings viết cứng trong toàn bộ codebase.
- Dùng một thư viện. Số nhiều, interpolation và định dạng là những bài toán đã có lời giải.
- Không để bất kỳ văn bản viết cứng nào trong component. Một lint rule có thể bắt buộc điều này.
- Dùng các API `Intl` cho ngày tháng, số, tiền tệ và danh sách thay vì tự định dạng bằng tay. Xem [định dạng ngày, giờ và số](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/date_time_number_formatting_locales.md).
- Phát hiện bản dịch bị thiếu ngay trong CI, trước khi chúng đến tay người dùng. Xem [phát hiện bản dịch bị thiếu](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/detecting_missing_translations.md).
- Cung cấp ngữ cảnh cho người dịch: ảnh chụp màn hình, một visual editor hoặc một môi trường preview giúp tránh những bản dịch không vừa với UI.

- [Định dạng ngày, giờ và số](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/date_time_number_formatting_locales.md)
- [Phát hiện bản dịch bị thiếu](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/detecting_missing_translations.md)

## File dịch so với CMS

Với một blog hoặc trang marketing, một CMS như WordPress, Wix hay Drupal thường hỗ trợ đa ngôn ngữ sẵn. Với một ứng dụng có logic nghiệp vụ, nội dung thường nằm trong các file dịch bên trong codebase, được quản lý bởi một thư viện i18n.

File dịch có một nhược điểm: thay đổi nội dung đòi hỏi thay đổi code và một lần deploy. Chuyển nội dung sang một headless CMS giải quyết được điều đó, nhưng cũng kéo theo những chi phí riêng:

- Không phải CMS nào cũng hỗ trợ tốt đa ngôn ngữ, nên plugin và workaround cứ chồng chất.
- Locale được cấu hình hai lần, một lần trong CMS và một lần trong ứng dụng.
- Nội dung bị chia giữa CMS và code thì khó giữ nhất quán hơn.
- Các gói CMS cao cấp và add-on i18n đều tốn tiền.

Hãy chọn dựa trên người chỉnh sửa nội dung. Nếu đó là developer, file trong repo là đủ. Nếu đó là đội ngũ nội dung, hãy tính đến một CMS hoặc một editor kết nối với file dịch của bạn.

## Câu hỏi thường gặp

<FAQ>

<Question title="i18n là viết tắt của gì?">

Internationalization (quốc tế hóa). Số "18" thay cho 18 chữ cái nằm giữa chữ "i" đầu tiên và chữ "n" cuối cùng.

</Question>

<Question title="i18n được đọc như thế nào?">

Thường được đọc là "i-eighteen-n". Một số người nói luôn "internationalization".

</Question>

<Question title="i18n và l10n khác nhau thế nào?">

i18n chuẩn bị code để hỗ trợ mọi locale. l10n (bản địa hóa) điều chỉnh sản phẩm cho một locale cụ thể, bằng cách dịch văn bản và áp dụng định dạng địa phương.

</Question>

<Question title="i18n có giống dịch thuật không?">

Không. Dịch thuật (t9n) chỉ liên quan đến văn bản. i18n còn bao gồm số nhiều, ngày tháng, số, tiền tệ, hướng văn bản và cấu trúc code giúp tất cả những thứ đó có thể hoán đổi được.

</Question>

<Question title="Có thể thêm i18n vào một ứng dụng có sẵn về sau không?">

Có, nhưng tốn kém hơn so với làm ngay từ đầu: mọi string viết cứng phải được tìm ra và tách ra, và bố cục được xây cho một ngôn ngữ thường phải làm lại cho văn bản dài hơn hoặc hệ chữ từ phải sang trái.

</Question>

</FAQ>
