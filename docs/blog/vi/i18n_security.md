---
createdAt: 2026-12-04
updatedAt: 2026-12-20
priority: 7
title: "Bảo mật i18n: sửa đổi nội dung, XSS và rủi ro chuỗi cung ứng"
description: "Ai có thể đổi văn bản trên website của bạn? Bề mặt tấn công, cảnh báo, tốc độ vá lỗi và chuỗi cung ứng của mười thư viện i18n, so với cách biên dịch của Intlayer."
keywords:
  - bảo mật i18n
  - sửa đổi nội dung trái phép
  - XSS
  - prototype pollution
  - chuỗi cung ứng
  - i18next
  - vue-i18n
  - next-intl
  - Intlayer
slugs:
  - blog
  - i18n-security
author: aymericzip
---

# Hiểu bảo mật i18n: rủi ro, tác động và ai có thể đổi văn bản trên website

Cuộc tấn công dễ xảy ra nhất vào lớp dịch thuật là một câu bị sửa: liên kết thanh toán trỏ sang nơi khác, thông báo pháp lý bị đổi hoặc một dòng giới thiệu đối thủ bằng ngôn ngữ không ai trong nhóm đọc được.

Thư viện dịch thuật còn đọc tệp, hợp nhất đối tượng, nội suy biến và đôi khi tái tạo markup. Mỗi thao tác đều là nơi thường xuất hiện lỗ hổng.

Tôi duy trì Intlayer. Đây là bài xem xét kiến trúc và cảnh báo công khai, không phải kiểm thử xâm nhập hay kiểm toán độc lập.

<TOC/>

## Ba thứ cần bảo vệ

- **Nội dung:** ai có thể đổi văn bản người dùng đọc, gồm liên kết thanh toán và thông báo pháp lý.
- **Ứng dụng:** chuỗi đã dịch có thể thực thi mã hoặc làm hỏng đối tượng không.
- **Chuỗi phát triển:** thứ gì chạy trên máy và CI, bạn cài gì từ npm.

## Bề mặt tấn công theo kiến trúc

| Kiến trúc                     | Ví dụ                                       | Ai có thể đổi văn bản production     | Bề mặt tấn công chính               |
| ----------------------------- | ------------------------------------------- | ------------------------------------ | ----------------------------------- |
| Biên dịch lúc build           | Intlayer, Paraglide, Lingui                 | Người có thể merge và triển khai     | Tệp nội dung, compiler, CI          |
| Thông điệp xử lý lúc runtime  | i18next, next-intl, vue-i18n với tệp cục bộ | Người có thể merge và triển khai     | Nội suy, phân tích, tải tệp         |
| Từ điển từ xa                 | Backend HTTP i18next, dịch vụ OTA, CMS      | Mọi tài khoản hoặc khóa có quyền ghi | Tài khoản, khóa API, nguồn từ xa    |
| Script dịch trong trình duyệt | Dịch vụ dịch DOM                            | Nhà cung cấp                         | Script bên thứ ba trên trang        |
| Reverse proxy dịch thuật      | Dịch vụ dựa trên proxy                      | Nhà cung cấp                         | Lưu lượng đi qua bên thứ ba         |
| Dịch AI lúc runtime           | Công cụ gọi mô hình cho mỗi request         | Mô hình và thứ nó đọc                | Dữ liệu gửi đi, đầu ra bị thao túng |

Một dự án có thể kết hợp nhiều cách. Intlayer mặc định biên dịch từ điển cục bộ và cũng có thể tải từ điển từ xa từ CMS.

## Sửa đổi nội dung trái phép

Muốn đổi văn bản chỉ cần quyền ghi tại nơi lưu trữ.

Từ điển từ xa lên production không cần triển khai. Một sửa đổi trong dịch vụ dịch OTA hoặc CMS headless đến người dùng trong vài giây, không có diff trong repository hay review mã.

Tệp cục bộ cũng có điểm mù. Với từ mười ngôn ngữ, pull request sửa tệp tiếng Ả Rập hay Hàn thường được duyệt bằng niềm tin, và thương hiệu hay liên kết chèn vào có thể tồn tại nhiều tháng. Dịch AI làm vấn đề nặng hơn: chuỗi nguồn chứa chỉ dẫn cho mô hình có thể trở thành lời nhắc đến một đối tượng trong mọi locale.

Cả hai trường hợp đều cần diff có người review và kiểm tra nội dung thực sự phát hành.

## Ma trận rủi ro

Bảy vectơ tấn công lặp lại ở các thư viện i18n. Tôi xếp chúng theo khả năng xảy ra và mức tác động. Đây là đánh giá dựa trên các cảnh báo đã công bố và việc đọc mã của từng thư viện.

![Ma trận rủi ro của bảy vectơ tấn công i18n theo khả năng xảy ra và mức tác động](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_risk_matrix.webp?raw=true)

Vectơ dễ xảy ra nhất là thứ không thư viện nào sửa được: một locale không ai trong nhóm đọc. Tác động lớn nhất đến từ locale lấy từ request đi tới đường dẫn tệp hoặc URL, và từ mã chạy lúc build.

![Mức phơi nhiễm của mười thư viện i18n trước bảy vectơ tấn công](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_exposure_matrix.webp?raw=true)

"Mechanism" nghĩa là thư viện có bước rủi ro, ví dụ render thông điệp thành HTML, nhưng chưa có lỗ hổng nào được biết. Intlayer không bị ảnh hưởng bởi V1. Mức phơi nhiễm của nó đến từ mã chạy lúc build, CMS tùy chọn, việc render HTML và Markdown, và middleware định tuyến.

## Cảnh báo theo từng thư viện

Từ OSV.dev, nơi đồng bộ GitHub Advisory Database, cho từng thư viện và package chính thức, xem ngày 4 tháng 12 năm 2026:

| Thư viện                                                                                      | Cảnh báo | 12 tháng qua | Nghiêm trọng / cao | Đã sửa trước công bố |
| --------------------------------------------------------------------------------------------- | -------- | ------------ | ------------------ | -------------------- |
| i18next và plugin chính thức                                                                  | 15       | 13           | 2 / 5              | 15 / 15              |
| vue-i18n                                                                                      | 6        | 2            | 0 / 2              | 6 / 6                |
| next-intl                                                                                     | 2        | 2            | 0 / 0              | 2 / 2                |
| FormatJS (react-intl), Lingui, Paraglide, svelte-i18n, ngx-translate, typesafe-i18n, Intlayer | 0        | 0            | -                  | -                    |

![Cảnh báo đã công bố theo thư viện và mức độ nghiêm trọng, từ tháng 10/2024 đến tháng 12/2026](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_advisories_timeline.webp?raw=true)

Phần lớn ra đời năm 2026, trong đó có sáu cảnh báo của i18next trong cùng một ngày, 22 tháng 4.

Số liệu i18next gồm backend tệp và HTTP, middleware HTTP và SDK Locize. Mọi bản sửa đã có trên npm trước khi cảnh báo công khai, nên người duy trì xử lý công bố tốt. Các dự án còn phơi nhiễm là những dự án không bao giờ cập nhật.

Những cảnh báo cần biết:

| Package                   | Vấn đề                                       | Đã sửa trong | Cảnh báo                                                                 |
| ------------------------- | -------------------------------------------- | ------------ | ------------------------------------------------------------------------ |
| `i18next-fs-backend`      | Prototype pollution qua chuỗi khóa thiếu     | 2.6.6        | [GHSA-2933-q333-qg83](https://github.com/advisories/GHSA-2933-q333-qg83) |
| `i18next-fs-backend`      | Path traversal qua ngôn ngữ và namespace     | 2.6.4        | [GHSA-8847-338w-5hcj](https://github.com/advisories/GHSA-8847-338w-5hcj) |
| `i18next-http-middleware` | Path traversal và SSRF qua cùng đầu vào      | 3.9.3        | [GHSA-jfgf-83c5-2c4m](https://github.com/advisories/GHSA-jfgf-83c5-2c4m) |
| `i18next`                 | Làm hỏng đối tượng tích hợp dùng chung (DoS) | 26.3.4       | [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) |
| `vue-i18n`                | XSS qua `srcdoc` dù có `escapeParameter`     | 11.4.14      | [GHSA-83rm-6c8r-g728](https://github.com/advisories/GHSA-83rm-6c8r-g728) |
| `next-intl`               | Chuyển hướng mở                              | 4.9.1        | [GHSA-8f24-v5vv-gm5j](https://github.com/advisories/GHSA-8f24-v5vv-gm5j) |

Đã có bản vá, hãy cập nhật. Ba lỗi chung nguyên nhân: giá trị từ request (ngôn ngữ, namespace hoặc khóa thiếu) đi vào đường dẫn tệp, URL hoặc khóa đối tượng khi chạy.

Không có cảnh báo không chứng minh an toàn. i18next có khoảng 37 triệu lượt tải mỗi tuần, Intlayer khoảng 120.000: thư viện càng phổ biến thì càng nhiều người đọc mã.

## Bảo trì và thời gian phản hồi

Lỗ hổng được sửa bởi người vẫn còn hoạt động. Thống kê mười hai tháng qua chỉ tính commit của người (không bot, không merge) trong repository từng dự án, phiên bản package chính trên npm (kể cả prerelease) và issue mở trong 180 ngày qua:

![Commit của người theo tuần trong 52 tuần gần nhất, theo thư viện](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_commit_activity.webp?raw=true)

| Thư viện         | Commit | Ngày có commit | Bản phát hành npm | Issue đóng trong 7 ngày | Trung vị số ngày đến khi đóng | Commit cuối |
| ---------------- | ------ | -------------- | ----------------- | ----------------------- | ----------------------------- | ----------- |
| Intlayer         | 3,859  | 324            | 231               | 70%                     | 1.1                           | 2026-12-03  |
| FormatJS         | 1,450  | 208            | 67                | 94%                     | 0.5                           | 2026-12-04  |
| i18next + plugin | 917    | 142            | 101               | 91%                     | 0.1                           | 2026-12-04  |
| Paraglide        | 426    | 120            | 54                | 58%                     | 3.5                           | 2026-12-03  |
| next-intl        | 238    | 80             | 103               | 69%                     | 1.7                           | 2026-12-03  |
| Lingui           | 229    | 113            | 29                | 28%                     | 25.3                          | 2026-12-04  |
| vue-i18n         | 206    | 67             | 44                | 65%                     | 1.1                           | 2026-12-04  |
| ngx-translate    | 171    | 27             | 11                | 12%                     | 1,923                         | 2026-12-03  |
| typesafe-i18n    | 5      | 3              | 1                 | -                       | -                             | 2026-02-11  |
| svelte-i18n      | 0      | 0              | 0                 | -                       | -                             | 2024-10-21  |

ngx-translate đã đóng một loạt issue tồn tại nhiều năm trong kỳ này, giải thích cho trung vị của nó.

Intlayer có commit trong 324 trên 365 ngày qua. Khoảng cách trung vị giữa các bản ổn định là 1,1 ngày; 90% xuất hiện trong bốn ngày sau bản trước, nên bản sửa không đợi lâu để phát hành. Hai lưu ý: dự án trẻ tự nhiên có nhiều commit hơn, và 57% commit Intlayer từ một tác giả. Ở đầu kia, svelte-i18n không có commit từ tháng 10 năm 2024, còn typesafe-i18n có năm commit trong một năm. Lỗ hổng tìm thấy hôm nay có thể không bao giờ được sửa.

## Quy mô chuỗi cung ứng

Package được cài trong bộ thiết lập thường dùng của từng thư viện (không tính peer dependency) và chỉ dấu phát hành của package chính:

| Thư viện                                   | Package cài đặt | Nguồn gốc npm | SECURITY.md | OpenSSF Scorecard |
| ------------------------------------------ | --------------- | ------------- | ----------- | ----------------- |
| typesafe-i18n                              | 1               | có            | không       | chưa đánh giá     |
| ngx-translate                              | 2               | có            | không       | 4.2               |
| i18next (react-i18next, backend, detector) | 6               | không         | không       | 4.6               |
| FormatJS (react-intl)                      | 6               | có            | không       | 4.2               |
| vue-i18n                                   | 7               | có            | có          | chưa đánh giá     |
| next-intl                                  | 51              | có            | có          | 6.9               |
| svelte-i18n                                | 55              | không         | không       | 2.9               |
| Paraglide                                  | 70              | có            | không       | chưa đánh giá     |
| Lingui (core, react, CLI)                  | 128             | có            | không       | 6.3               |
| Intlayer (core, React, Next.js, Vite)      | 154             | có            | có          | chưa đánh giá     |

`npm audit` không báo gì trong các cây này, trừ hai vấn đề mức trung bình trong dependency của svelte-i18n.

Intlayer cài cây lớn nhất vì gồm compiler, CLI và plugin build. Phần lớn mã chạy lúc build thay vì trong trình duyệt, nhưng CI vẫn thực thi nó. Thư viện runtime như i18next hay FormatJS gần như không cài thêm gì và chuyển công việc sang trình duyệt.

## Ma trận quyết định

Cùng dữ liệu đó, chấm từ 0 đến 10 cho mỗi yếu tố rồi lấy trọng số: khả năng phản hồi 25%, bề mặt tấn công 20%, cảnh báo trong 12 tháng qua 15%, chuỗi cung ứng 15%, mức sử dụng 15%, bus factor 10%. Trọng số do tôi chọn, trọng số khác sẽ cho thứ tự khác.

![Ma trận quyết định bảo mật của mười thư viện i18n: sáu yếu tố chấm từ 0 đến 10 và điểm tổng có trọng số](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_decision_matrix.webp?raw=true)

FormatJS đứng đầu: không có cảnh báo, sáu package được cài và xử lý issue nhanh. Intlayer dẫn đầu về khả năng phản hồi và mất điểm ở bề mặt tấn công, mức sử dụng và bus factor. i18next đứng cuối vì 13 cảnh báo trong 12 tháng qua, dù mỗi cảnh báo đều được sửa trước khi công bố.

## So sánh cách tiếp cận của Intlayer

**Đổi văn bản mặc định đi qua Git.** Từ điển cục bộ được biên dịch vào ứng dụng. Mỗi thay đổi là commit có diff, review và revert. Không có CDN dịch để xâm nhập hay kênh OTA để chiếm quyền. Rủi ro chuyển sang repository và CI vốn đã được bảo vệ.

**Request không bao giờ chọn tệp.** Từ điển được import lúc build. Locale trong URL chọn mục trong map do build tạo, không thành đường dẫn tệp, URL từ xa hay khóa trong đối tượng hợp nhất. Cảnh báo path traversal và SSRF ở trên phụ thuộc đúng vào bước runtime đó.

**Schema kiểm tra giá trị.** Bạn có thể gắn [schema Zod](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/schema.md) vào từ điển. Build kiểm tra mọi locale; build production thất bại nếu nội dung không hợp lệ. Kiểu phát hiện khóa sai, schema phát hiện giá trị sai: liên kết ngoài tên miền của bạn, từ không bao giờ muốn phát hành, tiêu đề quá dài.

```typescript fileName="intlayer.config.ts"
import { type IntlayerConfig } from "intlayer";
import { z } from "zod";

const ownLink = z
  .url()
  .refine((link) => new URL(link).hostname.endsWith("example.com"));

const config: IntlayerConfig = {
  // ...
  schemas: {
    pricing: z.object({
      title: z.string().max(60),
      checkoutUrl: ownLink,
    }),
  },
};

export default config;
```

Sau đó đặt `schema: "pricing"` cho từ điển cần dùng. Schema chỉ xác thực từ điển khai báo nó, nên gắn vào mọi từ điển chứa liên kết hoặc văn bản pháp lý.

**Ít nội dung gửi tới trình duyệt hơn.** Với [tối ưu build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md), trang nhận nội dung nó dùng. Danh mục toàn cục có thể lộ tính năng chưa phát hành hay thông báo quản trị cho ai mở tab mạng. Đây không phải kiểm soát truy cập: giữ văn bản mật trên server.

**Nội dung nằm cạnh component.** Người review thấy văn bản và mã render trong cùng diff, dễ phát hiện liên kết hoặc tên bất thường hơn trong `fr.json` dài 3.000 dòng.

Giải pháp biên dịch như Paraglide và Lingui chia sẻ một phần các đặc tính này. Nói Intlayer an toàn hơn cần kiểm toán mã so sánh.

## Điều cần chú ý với Intlayer

### Tệp nội dung là mã

Tệp `.content.ts` chạy lúc build. Ai sửa được nó có thể truy cập những gì build truy cập, gồm biến môi trường và thông tin xác thực CI. Review chúng như mọi tệp nguồn, kể cả tệp AI tạo. Với người đóng góp bên ngoài, ưu tiên tệp nội dung JSON và cũng review chúng.

Hàm [`file()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/file.md) đọc đường dẫn tương đối và tuyệt đối. Không bao giờ tạo đối số từ đầu vào không đáng tin.

### CMS và live sync

[CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) đưa mô hình từ xa trở lại, với hai đường vào production:

- **Kéo lúc build.** Khi build có thông tin xác thực CMS, từ điển từ xa được hợp nhất với cục bộ. Sửa đổi đến người dùng ở lần triển khai tiếp theo, không cần commit.
- **Lấy lúc runtime.** Với `importMode: "fetch"` và server live sync, sửa đổi đến người dùng không cần build. Phục vụ live sync qua HTTPS và coi là hạ tầng production.

Từ điển từ xa còn có thể thêm trường, locale hay mục danh sách mà tệp cục bộ không định nghĩa, ngay cả khi nội dung cục bộ được ưu tiên.

Vì vậy:

- Giữ liên kết thanh toán, văn bản pháp lý và mọi thứ không thể chấp nhận bị đổi trong từ điển cục bộ.
- Cấp quyền tối thiểu cho từng tài khoản và khóa truy cập. Khóa CI chỉ cần đọc.
- Bật xác thực hai yếu tố cho mọi tài khoản có quyền ghi.
- Chỉ dùng `fetch` cho từ điển cần sửa trực tiếp.

### HTML và Markdown

Renderer [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md) từ chối URL `javascript:`, `vbscript:` và `data:` không phải hình ảnh trong liên kết và ảnh. Đó là một bộ lọc, không phải phòng vệ đầy đủ.

Không dùng [`html()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/html.md) hay renderer i18n làm bộ làm sạch. Nếu markup từ người dùng, người đóng góp CMS hay mô hình, làm sạch bằng thư viện chuyên dụng và giới hạn tag, thuộc tính cho phép. Thêm Content Security Policy.

### Trình chỉnh sửa trực quan

[Trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) trao đổi với app qua iframe và `postMessage`, lọc theo origin. Đặt URL editor rõ ràng, chỉ cho phép origin đó trong `frame-ancestors` và chỉ bật editor ở môi trường cần dùng.

### Dịch bằng AI

`intlayer fill` gửi nội dung đến nhà cung cấp AI, kèm component nguồn cho chuỗi được compiler trích xuất. Đầu ra được ghi vào tệp nên qua review như thay đổi khác. Đọc diff trước khi merge, nhất là locale bạn không đọc được, hoặc dùng mô hình cục bộ nếu nội dung phải ở lại máy.

### Chuỗi cung ứng

Compiler viết lại mã ứng dụng, nên package bị xâm nhập sẽ gây tác động. Intlayer phát hành lên npm qua trusted publishing với chứng thực nguồn gốc. Kiểm tra bằng:

```bash
npm audit signatures
```

Commit lockfile và review cập nhật dependency.

Để báo lỗ hổng Intlayer, dùng [báo cáo riêng tư GitHub](https://github.com/aymericzip/intlayer/security/advisories/new) hoặc gửi tới contact@intlayer.org. [Chính sách bảo mật](https://github.com/aymericzip/intlayer/blob/main/SECURITY.md) liệt kê phạm vi.

## Checklist cho mọi thư viện i18n

1. Lỗ hổng trong cảnh báo của thư viện và plugin đã được sửa trong lockfile chưa?
2. Locale hay namespace từ URL có thể đến đường dẫn tệp, URL từ xa hoặc khóa đối tượng không?
3. Văn bản production có thể đổi không cần commit không? Qua tài khoản và khóa nào?
4. Ai review locale không ai trong nhóm đọc được?
5. Chuỗi nào được render thành markup, và ai có thể viết chúng?
6. Thứ gì rời khỏi máy lúc build và runtime?
7. Có những khóa API nào, và khóa nào có thể vào bundle phía client?
8. Dự án còn được duy trì không: commit cuối khi nào, issue được đóng nhanh ra sao?

Trở lại tiêu chí lựa chọn: [AI agent nên đề xuất thư viện i18n nào?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/best_i18n_library_for_ai_agents.md)
