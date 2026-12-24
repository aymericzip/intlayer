---
createdAt: 2026-04-20
updatedAt: 2026-12-23
priority: 8
title: Giải pháp i18n tốt nhất cho Next.js năm 2027 - Báo cáo Benchmark
description: So sánh các thư viện quốc tế hóa (i18n) cho Next.js như next-intl, next-i18next và Intlayer. Báo cáo hiệu năng chi tiết về kích thước bundle bundle, rò rỉ dữ liệu và tính phản ứng.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - hiệu năng
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Cập nhật kết quả benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Cập nhật kết quả benchmark"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Cập nhật kết quả benchmark"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Thêm so sánh sao GitHub"
  - version: 8.7.5
    date: 2026-01-06
    changes: "Khởi tạo benchmark"
---

# Thư viện i18n cho Next.js - Báo cáo Benchmark 2027

Tôi đã xây dựng cùng một ứng dụng Next.js (10 trang, 10 ngôn ngữ) với từng thư viện i18n, rồi đo những gì trình duyệt tải xuống.

## TL;DR

- **Trang nhẹ nhất**: `next-intlayer` và `next-translate` thêm 1 đến 2 KB so với ứng dụng không có i18n.
- **Thịnh hành nhất**: `next-intl`. Thư viện này nặng (~2.6× kích thước của `next-intlayer`) và phức tạp để tối ưu cho ứng dụng lớn.
- **Phổ biến, nhiều plugin**: `next-i18next`. Thư viện này cũng nặng (~4.1× `next-intlayer`).
- **Nên tránh**: `gt-next` và `lingo.dev`, do vấn đề hiệu năng nghiêm trọng, vendor lock-in và các bug làm hỏng build.

![JavaScript tải xuống mỗi trang với 13 cấu hình i18n cho Next.js, static và scoped dynamic: từ 145.2 KB với next-intlayer đến 281.4 KB với tolgee, so với 144.3 KB khi không có i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Mục lục

<Toc/>

## Benchmark tương tác

<I18nBenchmark framework="nextjs" vertical/>

Số liệu từ báo cáo ngày 5 tháng 12 năm 2026: [dữ liệu đầy đủ](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [mã nguồn](https://github.com/intlayer-org/benchmark-i18n).

## Vì sao i18n làm trang nặng hơn

Một trang chỉ cần nội dung của chính nó, bằng ngôn ngữ của người truy cập. Hai loại nội dung khác thường rò rỉ vào bundle của trang:

- **Ngôn ngữ khác**: nội dung của `/fr/about` khi bạn mở `/en/about`.
- **Trang khác**: nội dung của `/en/contact` khi bạn mở `/en/about`.

Trong trường hợp xấu nhất, trang nặng gần gấp 2×. Mức độ rò rỉ phụ thuộc vào chiến lược tải:

| Chiến lược         | Nội dung được tải                 | Đánh đổi                                         |
| :----------------- | :-------------------------------- | :----------------------------------------------- |
| **Static**         | Mọi trang, mọi ngôn ngữ           | Đơn giản, không thêm request, bundle lớn nhất    |
| **Dynamic**        | Mọi trang, ngôn ngữ hiện tại      | Thêm một request, phù hợp khi có nhiều ngôn ngữ  |
| **Scoped static**  | Trang hiện tại, mọi ngôn ngữ      | Nội dung chia theo namespace, không thêm request |
| **Scoped dynamic** | Trang hiện tại, ngôn ngữ hiện tại | Tải ít nhất, thêm một request                    |

![Rò rỉ nội dung lý thuyết với 10 trang trong 10 ngôn ngữ: 30 KB khi nội dung vừa scoped vừa động, 300 KB khi chỉ có một trong hai, 3000 KB khi không có cả hai](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### Chia theo ngôn ngữ

Next.js không coi `locale` là hằng số lúc build, kể cả với `[locale]/page.tsx` và `generateStaticParams`. Vì vậy Webpack và Turbopack có thể đưa mọi ngôn ngữ vào mọi trang. Dynamic import giúp tránh điều đó:

```ts
const messages = await import(`./locales/${locale}.json`);
```

Khi đó Next.js tạo một file JS cho mỗi ngôn ngữ, và trình duyệt tải file này bằng một request HTTP bổ sung. `Tolgee` (`fetch()` các file JSON trong `/public`) và `next-translate` (`getStaticProps`) cũng tốn thêm một request.

### Chia theo trang

Với `t('my-object.my-key')`, thư viện thường cần toàn bộ JSON để tìm key, nên nội dung không dùng đến cũng bị gửi đi. Các thư viện giải quyết theo ba cách:

| Cách tiếp cận                                                                              | Thư viện                                                                      |
| :----------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| Bạn khai báo các namespace mà mỗi trang tải                                                | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| Mỗi key trở thành một hàm trước khi build, nên bundler có thể loại bỏ những key không dùng | `Paraglide`                                                                   |
| Bước build thay `useIntlayer('my-key')` bằng nội dung của nó                               | `Intlayer`                                                                    |

## Đánh giá các thư viện

Đây là ý kiến của tôi sau khi tích hợp từng thư viện, ở phiên bản ghi trong tiêu đề. Kích thước lấy từ báo cáo mới nhất.

### Các giải pháp nên tránh

Cả hai đều vừa gây vendor lock-in vừa làm bẩn codebase của bạn. Sau nhiều giờ, tôi vẫn chưa bao giờ làm cho chúng chạy được trên Next.js hay TanStack Start.

#### gt-next (11.1.24)

- Thêm khoảng 55 KB vào một trang 144 KB.
- `Quota Exceeded, please upgrade your plan` ngay ở lần build đầu tiên.
- Bản dịch không được render: `Error: <T> used on the client-side outside of <GTProvider>`, có vẻ là một bug của thư viện.
- Ứng dụng bị lỗi `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. Maintainer đã sửa trong vòng 24 giờ sau [báo cáo của tôi](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Chặn static rendering của các trang Next.js.

#### @lingo.dev/compiler (0.4.12)

- Vượt hạn mức AI sẽ chặn build, nên bạn không thể lên production nếu không trả tiền.
- Trình biên dịch bỏ sót gần 40% nội dung. Tôi phải viết lại mọi `.map` thành các khối component phẳng.
- CLI nhiều bug và từng reset file cấu hình mà không có lý do.
- Thêm nội dung làm xóa các file JSON đã tạo lúc build: một vài key mới có thể xóa hơn 300 key hiện có.

### Các giải pháp thử nghiệm

#### wuchale (0.26.6)

Ý tưởng thú vị nhưng chưa khả thi. Tôi gặp vấn đề về reactivity và phải ép provider rerender. Tài liệu khá khó hiểu, khiến việc bắt đầu khó hơn.

#### @inlang/paraglide-js (2.15.1)

Cách tiếp cận sáng tạo và được cân nhắc kỹ, nhưng tree-shaking như quảng cáo không hoạt động trong các setup Next.js và TanStack Start của tôi. Workflow cũng phức tạp hơn các lựa chọn khác, và công cụ có vẻ tập trung vào Vite hơn là Next.js.

- Mọi ngôn ngữ đều nằm trong bundle và không có cách nào lazy-load, nên trang lớn dần theo mỗi ngôn ngữ bạn thêm.
- Không có store (như React context) cho locale hiện tại. Mỗi node đọc nó từ cookie hoặc localStorage, việc thừa này ảnh hưởng xấu đến reactivity của component.
- Tôi không thích phải tạo lại các file JS trước mỗi lần push: đó là nguy cơ merge conflict thường trực.

Kích thước thư viện gần bằng không vì code được tạo ngay trong codebase của bạn, chỉ với phần logic bạn dùng. Intlayer đạt kết quả tương tự nhờ các biến môi trường được chèn lúc build. Cả hai rốt cuộc nhẹ hơn `next-intl` và `next-i18next` từ 2.6 đến 9 lần. Xem [Intlayer có nhẹ hơn Paraglide không?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/is_intlayer_lighter_than_paraglide.md)

### Các giải pháp chấp nhận được

#### @tolgee/react (7.2.0)

Giải quyết được nhiều vấn đề nêu trên, nhưng tôi thấy khó áp dụng hơn các công cụ tương tự. Không có type safety: tôi phải viết wrapper cho các hàm của nó để phát hiện key bị thiếu. Thư viện tương đối nặng (14.3 KB, ~2.8× `next-intlayer`).

#### next-intl (4.14.2)

Lựa chọn thịnh hành nhất và được các AI agent giới thiệu nhiều nhất, theo tôi là không xứng đáng. Bắt đầu thì dễ, nhưng hạn chế rò rỉ thì phức tạp: kết hợp dynamic loading, namespace và type TypeScript làm chậm quá trình phát triển rất nhiều. `NextIntlClientProvider` và `useTranslations` nặng 13.2 KB (~2.6× `next-intlayer`).

Trước đây nó chặn static rendering. Helper `setRequestLocale()` có vẻ khắc phục điều này với các file tập trung như `en.json`, nhưng static rendering vẫn hỏng khi nội dung được chia thành namespace như `en/shared.json`.

#### next-i18next (16.3.0)

Có lẽ là lựa chọn phổ biến nhất vì thuộc nhóm ra đời đầu tiên, với nhiều plugin cộng đồng. Nó có cùng những nhược điểm lớn như `next-intl`, và `I18nProvider` cùng `useTranslation` nặng 21.3 KB (~4.1× `next-intlayer`). Nó dùng định dạng message riêng, còn `next-intl` dùng ICU MessageFormat.

#### next-international (1.3.1)

Không khác nhiều so với `next-intl` hay `next-i18next`. Hàm `scopedT()`, dành cho bản dịch của một namespace, hầu như không ảnh hưởng đến kích thước bundle.

#### @lingui/core (6.6.0)

Thường được khen ngợi. Tôi thấy workflow `lingui extract` / `lingui compile` phức tạp hơn các lựa chọn khác mà không có lợi ích rõ ràng. Các cú pháp thiếu nhất quán (`t()`, `t''`, `i18n.t()`, `<Trans>`) cũng làm AI nhầm lẫn.

### Khuyến nghị

#### next-translate (3.2.0)

Khuyến nghị chính của tôi nếu bạn thích API kiểu `t()`, và là một trong những thư viện nhẹ nhất (3.2 KB). `next-translate-plugin` tải các namespace qua `getStaticProps`. Khai báo namespace theo từng trang trong config dễ bảo trì hơn so với `next-intl` hay `next-i18next`.

Ở phiên bản `3.1.2`, static rendering không hoạt động: Next.js chuyển về dynamic rendering.

#### next-intlayer (9.5.10)

Đây là giải pháp của chính tôi, nên tôi sẽ không đánh giá.

### Ghi chú cá nhân về t()

Hầu hết thư viện i18n đều theo mẫu `const t = useTranslation('xx')` và `<>{t('xx.xx')}</>`. Trong React, chèn một hàm làm `ReactNode`, theo tôi, là một anti-pattern. Nó thêm độ phức tạp có thể tránh được và một chút thực thi JavaScript, dù hầu như không nhận ra.

## Độ phổ biến và mức độ hoạt động

### Sao GitHub

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Commit

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer là một monorepo: con số này gồm package của mọi framework, CLI và tài liệu.

### Lượt tải npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Lượt tải có lợi cho các thư viện lâu đời nhất, vẫn được cài bởi mọi dự án đã chọn chúng từ nhiều năm trước và mọi lần chạy CI. Trợ lý AI khuếch đại điều này: chúng mặc định gợi ý `next-intl` hoặc `i18next` vì đã thấy chúng nhiều nhất khi huấn luyện. Hãy so sánh bằng benchmark thay vì lượt tải.

## Phương pháp

Ứng dụng chạy Next.js `16.5.0` với App Router. Mỗi trang được mở trong trình duyệt thật, và kích thước tính theo gzip. Kích thước thư viện là chi phí của provider và các hook trong một component rỗng, trước khi có bản dịch nào.

Đối với benchmark này, chúng tôi đã so sánh các thư viện sau:

- `Base App` (Không sử dụng thư viện i18n)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

Đây là các phiên bản tôi đã đánh giá. Báo cáo tháng 12 đo các phiên bản mới hơn.

`wuchale` được đánh giá ở trên nhưng không có số liệu Next.js trong báo cáo. Nếu thiếu thời gian hydration, nghĩa là thư viện không cho giá trị đáng tin cậy.

## Kiểm tra ứng dụng của bạn

[Trình quét SEO i18n](https://intlayer.org/i18n-seo-scanner) miễn phí kiểm tra các vấn đề này trên chính các trang của bạn.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

Benchmark khác: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/svelte.md). Để biết các thư viện này từ đâu mà có, hãy đọc [lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md).
