---
createdAt: 2026-04-20
updatedAt: 2026-12-26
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

## Mục lục

<Toc/>

## Benchmark tương tác

<I18nBenchmark framework="nextjs" vertical/>

## Tham chiếu kết quả:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Xem dữ liệu benchmark đầy đủ](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (5 tháng 12 năm 2026)
- [Xem kho lưu trữ benchmark đầy đủ](https://github.com/intlayer-org/benchmark-i18n)

## Giới thiệu

Các thư viện quốc tế hóa có tác động nặng nề đến ứng dụng của bạn. Rủi ro chính là tải nội dung cho mọi trang và mọi ngôn ngữ ngay cả khi người dùng chỉ truy cập một trang duy nhất.

Ví dụ, trong những trường hợp xấu nhất, sau khi triển khai đa ngôn ngữ, trang của bạn có thể nặng hơn gần 2 lần.

Một tác động khác của các thư viện i18n là làm chậm quá trình phát triển. Việc chuyển đổi các component thành nội dung đa ngôn ngữ trên nhiều ngôn ngữ khác nhau rất tốn thời gian.

Vì bài toán này khó, nên có nhiều giải pháp tồn tại: một số tập trung vào trải nghiệm phát triển (DX), một số khác vào hiệu năng hoặc khả năng mở rộng, v.v. Intlayer cố gắng tối ưu hóa trên tất cả các khía cạnh này.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## TL;DR

- **Trang nhẹ nhất**: `next-intlayer` và `next-translate` thêm 1 đến 2 KB so với ứng dụng không có i18n.
- **Thịnh hành nhất**: `next-intl`. Thư viện này nặng (~2.6× kích thước của `next-intlayer`) và phức tạp để tối ưu cho ứng dụng lớn.
- **Phổ biến, nhiều plugin**: `next-i18next`. Thư viện này cũng nặng (~4.1× `next-intlayer`).
- **Nên tránh**: `gt-next` và `lingo.dev`, do vấn đề hiệu năng nghiêm trọng, vendor lock-in và các bug làm hỏng build.

![JavaScript tải xuống mỗi trang với 13 cấu hình i18n cho Next.js, static và scoped dynamic: từ 145.2 KB với next-intlayer đến 281.4 KB với tolgee, so với 144.3 KB khi không có i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Kiểm tra ứng dụng của bạn

[Trình quét SEO i18n](https://intlayer.org/i18n-seo-scanner) miễn phí kiểm tra các vấn đề này trên chính các trang của bạn.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Vấn đề

Có hai cách chính để hạn chế tác động của một ứng dụng đa ngôn ngữ lên gói bundle của bạn:

- Chia nhỏ tệp JSON (hoặc nội dung) của bạn thành nhiều tệp / biến / namespace để công cụ đóng gói (bundler) có thể loại bỏ mã thừa (tree-shake) cho nội dung không dùng đến trên một trang cụ thể.
- Tải nội dung trang một cách linh hoạt (dynamic load) chỉ theo ngôn ngữ của người dùng.

Các hạn chế kỹ thuật đối với các phương pháp này:

**Tải động (Dynamic loading)**

Next.js không coi `locale` là hằng số lúc build, kể cả với `[locale]/page.tsx` và `generateStaticParams`. Vì vậy Webpack và Turbopack có thể đưa mọi ngôn ngữ vào mọi trang. Cách chính để hạn chế điều này là dynamic import (ví dụ: `import(`./locales/${locale}.json`)`).

Khi đó Next.js tạo một file JS cho mỗi ngôn ngữ, và trình duyệt tải file này bằng một request HTTP bổ sung.

> `Tolgee` (`fetch()` các file JSON trong `/public`) và `next-translate` (`getStaticProps`) cũng tốn thêm một request.

**Chia tách nội dung (Content splitting)**

Với `t('my-object.my-key')`, thư viện thường cần toàn bộ JSON để tìm key, nên nội dung không dùng đến cũng bị gửi đi.

Để giảm thiểu điều này, một số thư viện yêu cầu bạn khai báo theo từng trang những namespace nào cần tải - ví dụ: `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international`.

Ngược lại, `Paraglide` thêm một bước bổ sung trước khi build để chuyển đổi tệp JSON thành các biểu tượng phẳng như `const en_my_var = () => 'giá trị của tôi'`. Về lý thuyết, điều đó cho phép loại bỏ mã thừa cho nội dung không dùng đến trên trang. Như chúng ta sẽ thấy, phương pháp đó vẫn có những nhược điểm đánh đổi.

Cuối cùng, `Intlayer` áp dụng một tối ưu hóa tại thời điểm build để `useIntlayer('key-của-tôi')` được thay thế trực tiếp bằng nội dung tương ứng.

## Phương pháp đo lường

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

Ứng dụng chạy Next.js `16.5.0` với App Router.

Tôi đã xây dựng một ứng dụng đa ngôn ngữ với **10 trang** và **10 ngôn ngữ**.

Tôi đã so sánh **bốn chiến lược tải**:

| Chiến lược   | Không có namespace (global)                         | Có namespace (scoped)                                                        |
| :----------- | :-------------------------------------------------- | :--------------------------------------------------------------------------- |
| **Tải tĩnh** | **Static**: Mọi thứ nằm trong bộ nhớ khi khởi động. | **Scoped static**: Chia tách theo namespace; mọi thứ được tải khi khởi động. |
| **Tải động** | **Dynamic**: Tải theo yêu cầu cho mỗi ngôn ngữ.     | **Scoped dynamic**: Tải chi tiết theo từng namespace và ngôn ngữ.            |

![Rò rỉ nội dung lý thuyết với 10 trang trong 10 ngôn ngữ: 30 KB khi nội dung vừa scoped vừa động, 300 KB khi chỉ có một trong hai, 3000 KB khi không có cả hai](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## Tóm tắt chiến lược

- **Static**: Đơn giản; không có độ trễ mạng sau lần tải đầu tiên. Nhược điểm: kích thước bundle bundle lớn.
- **Dynamic**: Giảm bớt gánh nặng ban đầu (lazy-loading). Lý tưởng khi bạn có nhiều ngôn ngữ.
- **Scoped static**: Giữ cho mã được tổ chức (tách biệt logic) mà không cần các yêu cầu mạng bổ sung phức tạp.
- **Scoped dynamic**: Phương pháp tốt nhất cho việc _chia tách mã_ (code splitting) và hiệu năng. Giảm thiểu bộ nhớ bằng cách chỉ tải những gì cần thiết cho chế độ xem hiện tại và ngôn ngữ đang hoạt động.

### Những gì tôi đã đo lường:

Mỗi trang được mở trong trình duyệt thật, và kích thước tính theo gzip.

- **Kích thước thư viện quốc tế hóa**: Sau khi đóng gói, loại bỏ mã thừa và thu gọn mã, kích thước của thư viện i18n là kích thước của các provider (ví dụ: `NextIntlClientProvider`) + mã của các hook (ví dụ: `useTranslations`) trong một component trống. Nó không bao gồm việc tải các tệp bản dịch.
- **JavaScript trên mỗi trang**: Đối với mỗi route benchmark, trình duyệt tải bao nhiêu mã script cho lần truy cập đó, được tính trung bình trên các trang trong bộ thử nghiệm (và trên các ngôn ngữ mà báo cáo tổng hợp chúng).
- **Rò rỉ từ các ngôn ngữ khác (Leakage)**: Đó là nội dung của cùng một trang nhưng ở ngôn ngữ khác mà vô tình được tải vào trang đang kiểm tra. Nội dung này là không cần thiết và nên tránh (ví dụ: nội dung trang `/fr/about` nằm trong gói bundle của trang `/en/about`).
- **Rò rỉ từ các route khác**: Ý tưởng tương tự cho **các màn hình khác** trong ứng dụng: liệu văn bản của chúng có đi kèm khi bạn chỉ mở một trang (ví dụ: nội dung trang `/en/about` nằm trong gói bundle của trang `/en/contact`). Điểm số cao cho thấy việc chia tách yếu hoặc các gói bundle quá rộng.
- **Kích thước bundle bundle trung bình cho component**: Các thành phần giao diện người dùng (UI) phổ biến được đo lường **từng cái một** thay vì ẩn bên trong một con số khổng lồ của ứng dụng. Nó cho thấy liệu việc quốc tế hóa có âm thầm làm phồng các component hàng ngày hay không. Ví dụ, nếu component của bạn render lại, nó sẽ tải toàn bộ dữ liệu đó từ bộ nhớ.
- **Khả năng phản ứng khi chuyển đổi ngôn ngữ**: Tôi chuyển đổi ngôn ngữ bằng bộ điều khiển của chính ứng dụng và đo thời gian cho đến khi trang được chuyển đổi rõ ràng - những gì một khách truy cập sẽ nhận thấy, không phải là một bước vi mô trong phòng thí nghiệm.
- **Công việc render sau khi thay đổi ngôn ngữ**: Một theo dõi hẹp hơn: giao diện mất bao nhiêu công sức để vẽ lại cho ngôn ngữ mới sau khi việc chuyển đổi đang diễn ra. Hữu ích khi thời gian "cảm nhận được" và chi phí framework khác biệt.
- **Thời gian tải trang ban đầu**: Từ lúc điều hướng cho đến khi trình duyệt coi trang đã được tải đầy đủ cho các kịch bản tôi đã kiểm tra.
- **Thời gian Hydration**: Khi ứng dụng hiển thị nó, khách hàng mất bao lâu để chuyển đổi mã HTML từ máy chủ thành thứ mà bạn thực sự có thể nhấp vào. Dấu gạch ngang trong các bảng có nghĩa là việc triển khai đó không cung cấp một con số hydration đáng tin cậy trong benchmark này.

## Sao GitHub

Sao GitHub là một chỉ số mạnh mẽ về mức độ phổ biến của dự án, sự tin tưởng của cộng đồng và mức độ phù hợp lâu dài. Mặc dù không phải là thước đo trực tiếp về chất lượng kỹ thuật, chúng phản ánh số lượng nhà phát triển thấy dự án hữu ích, theo dõi tiến trình của nó và có khả năng áp dụng nó.

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## Hoạt động commit

Số sao thể hiện độ phổ biến. Số commit thể hiện lượng công sức đổ vào một dự án. Tại thời điểm viết bài, Intlayer có khoảng 8.700 commit, nhiều hơn phần lớn các thư viện được so sánh ở đây và gấp khoảng 5 lần `next-intl` hoặc `next-i18next`.

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer là một monorepo, nên con số này bao gồm mọi gói framework, CLI và tài liệu. Hãy xem commit là tín hiệu về mức độ hoạt động, không phải về chất lượng.

## Lượt tải npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Lượt tải có lợi cho các thư viện lâu đời nhất, vẫn được cài bởi mọi dự án đã chọn chúng từ nhiều năm trước và mọi lần chạy CI.

Trợ lý AI khuếch đại điều này: chúng mặc định gợi ý `next-intl` hoặc `i18next` vì đã thấy chúng nhiều nhất khi huấn luyện. Hãy so sánh bằng benchmark thay vì lượt tải.

## Kết quả chi tiết

### 1 - Các giải pháp cần tránh

Một số giải pháp, chẳng hạn như `gt-next` hoặc `lingo.dev`, rõ ràng là tốt nhất nên tránh. Chúng kết hợp việc phụ thuộc vào nhà cung cấp (vendor lock-in) với việc làm ô nhiễm mã nguồn của bạn. Mặc dù đã dành nhiều giờ để thử triển khai chúng, tôi chưa bao giờ làm cho chúng hoạt động bình thường - kể cả trên TanStack Start hay Next.js.

Các vấn đề gặp phải:

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- Thêm khoảng 55 KB vào một trang 144 KB.
- Thông báo `Quota Exceeded, please upgrade your plan` ngay trong lần xây dựng đầu tiên với General Translation.
- Bản dịch không được render: `Error: <T> used on the client-side outside of <GTProvider>`, có vẻ là một bug của thư viện.
- Ứng dụng bị lỗi `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. Maintainer đã sửa trong vòng 24 giờ sau [báo cáo của tôi](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Chặn static rendering của các trang Next.js.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- Vượt hạn mức AI sẽ chặn build, nên bạn không thể lên production nếu không trả tiền.
- Trình biên dịch bỏ sót gần 40% nội dung. Tôi phải viết lại mọi `.map` thành các khối component phẳng.
- CLI nhiều bug và từng reset file cấu hình mà không có lý do.
- Thêm nội dung làm xóa các file JSON đã tạo lúc build: một vài key mới có thể xóa hơn 300 key hiện có.

</Tab>
</Tabs>

### 2 - Các giải pháp thử nghiệm

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

Ý tưởng thú vị nhưng chưa khả thi. Tôi gặp vấn đề về reactivity và phải ép provider rerender. Tài liệu khá khó hiểu, khiến việc bắt đầu khó hơn. Báo cáo không có số liệu Next.js cho thư viện này.

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

Cách tiếp cận sáng tạo và được cân nhắc kỹ, nhưng tree-shaking như quảng cáo không hoạt động trong các setup Next.js và TanStack Start của tôi. Workflow cũng phức tạp hơn các lựa chọn khác, và công cụ có vẻ tập trung vào Vite hơn là Next.js.

Tôi không thích phải tạo lại các file JS trước mỗi lần push: đó là nguy cơ merge conflict thường trực.

Mọi ngôn ngữ đều nằm trong bundle và không có cách nào lazy-load, nên trang lớn dần theo mỗi ngôn ngữ bạn thêm.

Không có store (như React context) cho locale hiện tại. Mỗi node đọc nó từ cookie hoặc localStorage, việc thừa này ảnh hưởng xấu đến reactivity của component.

> Kích thước thư viện gần bằng không vì code được tạo ngay trong codebase của bạn, chỉ với phần logic bạn dùng. Intlayer đạt kết quả tương tự nhờ các biến môi trường được chèn lúc build. Cả hai rốt cuộc nhẹ hơn `next-intl` và `next-i18next` từ 2.6 đến 9 lần.

</Tab>
</Tabs>

### 3 - Các giải pháp chấp nhận được

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

Giải quyết được nhiều vấn đề nêu trên, nhưng tôi thấy khó áp dụng hơn các công cụ tương tự. Không có type safety: tôi phải viết wrapper cho các hàm của nó để phát hiện key bị thiếu. Thư viện tương đối nặng (14.3 KB, ~2.8× `next-intlayer`).

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

Lựa chọn thịnh hành nhất và được các AI agent giới thiệu nhiều nhất, theo tôi là không xứng đáng. Bắt đầu thì dễ, nhưng hạn chế rò rỉ thì phức tạp: kết hợp dynamic loading, namespace và type TypeScript làm chậm quá trình phát triển rất nhiều. `NextIntlClientProvider` và `useTranslations` nặng 13.2 KB (~2.6× `next-intlayer`). Trước đây nó chặn static rendering. Helper `setRequestLocale()` có vẻ khắc phục điều này với các file tập trung như `en.json`, nhưng static rendering vẫn hỏng khi nội dung được chia thành namespace như `en/shared.json`.

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

Có lẽ là lựa chọn phổ biến nhất vì thuộc nhóm ra đời đầu tiên, với nhiều plugin cộng đồng. Nó có cùng những nhược điểm lớn như `next-intl`, và `I18nProvider` cùng `useTranslation` nặng 21.3 KB (~4.1× `next-intlayer`).

Các định dạng thông báo cũng khác nhau: `next-intl` sử dụng ICU MessageFormat, trong khi `i18next` sử dụng định dạng riêng của mình.

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

Không khác nhiều so với `next-intl` hay `next-i18next`. Hàm `scopedT()`, dành cho bản dịch của một namespace, hầu như không ảnh hưởng đến kích thước bundle.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

Thường được khen ngợi. Tôi thấy workflow `lingui extract` / `lingui compile` phức tạp hơn các lựa chọn khác mà không có lợi ích rõ ràng. Các cú pháp thiếu nhất quán (`t()`, `t''`, `i18n.t()`, `<Trans>`) cũng làm AI nhầm lẫn.

</Tab>
</Tabs>

### 4 - Các khuyến nghị

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

Khuyến nghị chính của tôi nếu bạn thích API kiểu `t()`, và là một trong những thư viện nhẹ nhất (3.2 KB). `next-translate-plugin` tải các namespace qua `getStaticProps`. Khai báo namespace theo từng trang trong config dễ bảo trì hơn so với `next-intl` hay `next-i18next`. Ở phiên bản `3.1.2`, static rendering không hoạt động: Next.js chuyển về dynamic rendering.

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

Đây là giải pháp của chính tôi, nên tôi sẽ không đánh giá.

</Tab>
</Tabs>

### Ghi chú cá nhân

Ghi chú này mang tính cá nhân và không ảnh hưởng đến kết quả benchmark. Hầu hết thư viện i18n đều theo mẫu `const t = useTranslation('xx')` và `<>{t('xx.xx')}</>`.

Trong React, chèn một hàm làm `ReactNode`, theo tôi, là một anti-pattern. Nó thêm độ phức tạp có thể tránh được và một chút thực thi JavaScript, dù hầu như không nhận ra.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Thư viện i18n nào tốt nhất cho Next.js App Router?">

Tùy vào tiêu chí bạn muốn tối ưu. Trong báo cáo tháng 12 năm 2026, `next-intlayer` và `next-translate` tạo ra các trang nhẹ nhất, chỉ thêm 1 đến 2 KB so với cùng ứng dụng không có i18n. `next-translate` là lựa chọn tốt nếu bạn muốn API kiểu `t()`. `next-intl` và `next-i18next` phổ biến, nhưng thư viện của chúng nặng gấp khoảng 2,6 và 4,1 lần `next-intlayer`. Lưu ý rằng tôi là tác giả của Intlayer.

</Question>

<Question title="next-intl và next-i18next khác nhau thế nào?">

Cả hai đều cung cấp hàm `t()` và dựa trên các namespace mà bạn khai báo cho từng trang để hạn chế nội dung không dùng. Khác biệt chính là định dạng message và dung lượng: `next-intl` dùng ICU MessageFormat, còn `next-i18next` dùng định dạng i18next. Provider và hook của chúng nặng 13,2 KB với `next-intl` và 21,3 KB với `next-i18next` trong benchmark này.

</Question>

<Question title="Tại sao trang Next.js của tôi tải bản dịch của mọi ngôn ngữ?">

Next.js không coi `locale` là hằng số lúc build, kể cả với `[locale]/page.tsx` và `generateStaticParams`, nên Webpack hoặc Turbopack có thể đóng gói mọi ngôn ngữ vào mọi trang. Hãy tải message bằng dynamic import của locale hiện tại, đổi lại là thêm một request. Với Intlayer, đặt `dictionary.importMode` thành `'dynamic'` và cài `@intlayer/swc`. Xem [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md).

</Question>

</FAQ>
