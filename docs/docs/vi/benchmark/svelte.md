---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: Giải pháp i18n tốt nhất cho Svelte năm 2027 - Báo cáo Benchmark
description: So sánh các thư viện quốc tế hóa (i18n) Svelte như svelte-i18n, Paraglide, Tolgee và Intlayer. Báo cáo hiệu suất chi tiết về kích thước bundle, rò rỉ và tính phản ứng.
keywords:
  - benchmark
  - i18n
  - intl
  - svelte
  - hiệu suất
  - intlayer
slugs:
  - doc
  - benchmark
  - svelte
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-svelte-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Cập nhật kết quả benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Update benchmark results"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Cập nhật kết quả benchmark"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Thêm so sánh sao GitHub"
  - version: 8.7.12
    date: 2026-01-06
    changes: "Khởi tạo benchmark"
---

# Thư viện i18n cho Svelte - Báo cáo Benchmark 2027

Tôi đã xây dựng cùng một ứng dụng Svelte (10 trang, 10 ngôn ngữ) với từng thư viện i18n, rồi đo những gì trình duyệt tải xuống.

## Mục lục

<Toc/>

## Benchmark tương tác

<I18nBenchmark framework="vite-svelte" vertical/>

## Tham chiếu kết quả:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_svelte.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Xem dữ liệu benchmark đầy đủ](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_svelte.md)
- [Xem kho lưu trữ benchmark đầy đủ](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Giới thiệu

Các giải pháp quốc tế hóa là một trong những phụ thuộc nặng nhất trong một ứng dụng Svelte. Rủi ro chính là việc gửi nội dung không cần thiết: bản dịch cho các trang khác và các ngôn ngữ khác trong bundle của một route duy nhất.

Khi ứng dụng của bạn phát triển, vấn đề đó có thể nhanh chóng làm bùng nổ lượng JavaScript gửi đến client và làm chậm quá trình điều hướng.

Trong thực tế, đối với các triển khai ít được tối ưu hóa nhất, một trang quốc tế hóa có thể nặng hơn gấp nhiều lần so với phiên bản không có i18n.

Tác động khác là đối với trải nghiệm nhà phát triển (DX): cách bạn khai báo nội dung, kiểu (types), tổ chức namespace, tải động và tính phản ứng khi thay đổi ngôn ngữ.

> Để hiểu các thư viện này đến từ đâu, hãy đọc lịch sử i18n trong JavaScript.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## TL;DR

- **Intlayer**: Lựa chọn hiệu quả nhất về hiệu suất (v9.5.10) với trang nhẹ nhất: 42.7 KB khi tải động.
- **Paraglide**: Đối thủ nặng ký cho tree-shaking nhưng có trải nghiệm nhà phát triển phức tạp hơn và overhead về tính phản ứng.
- **Tolgee**: Nền tảng dịch thuật giàu tính năng với khả năng chỉnh sửa in-context, nhưng khá nặng (~13.0kb, gấp khoảng 3.4 lần Intlayer), và trong cấu hình tĩnh gây rò rỉ bản dịch đáng kể giữa các trang (90% rò rỉ trang).
- **svelte-i18n**: Toàn diện và tiêu chuẩn cho Svelte, nhưng mang trọng lượng bundle lớn hơn nhiều (~4.4 lần Intlayer).

![JavaScript tải về trên mỗi trang với 4 thư viện i18n cho Svelte, static và scoped dynamic: từ 42.7 KB với svelte-intlayer đến 106.3 KB với svelte-i18n, so với 31.5 KB khi không có i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_svelte.svg?raw=true)

## Kiểm tra ứng dụng của bạn

[Trình quét SEO i18n](https://intlayer.org/i18n-seo-scanner) miễn phí kiểm tra các vấn đề này trên chính các trang của bạn.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Vấn đề

Hai đòn bẩy là thiết yếu để hạn chế chi phí của một ứng dụng đa ngôn ngữ:

- Chia nhỏ nội dung theo trang / namespace để bạn không tải toàn bộ từ điển khi không cần thiết.
- Tải ngôn ngữ chính xác một cách linh hoạt, chỉ khi cần thiết.

Hiểu các hạn chế kỹ thuật của các phương pháp này:

**Tải động (Dynamic loading)**

Nếu không có tải động, hầu hết các giải pháp giữ tin nhắn trong bộ nhớ từ lần render đầu tiên, điều này làm tăng đáng kể overhead cho các ứng dụng có nhiều route và ngôn ngữ.

Với tải động, bạn chấp nhận một sự đánh đổi: ít JS ban đầu hơn, nhưng đôi khi có thêm một request khi chuyển đổi ngôn ngữ.

**Chia tách nội dung (Splitting)**

Các cú pháp được xây dựng xung quanh `t('a.b.c')` rất tiện lợi nhưng thường khuyến khích giữ các đối tượng JSON lớn khi runtime. Mô hình đó làm cho tree-shaking trở nên khó khăn trừ khi thư viện cung cấp một chiến lược chia tách thực sự theo từng trang.

## Phương pháp nghiên cứu

Đối với benchmark này, chúng tôi đã so sánh các thư viện sau:

- `Base App` (Không có thư viện i18n)
- [`svelte-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/svelte-intlayer/exports.md) (v9.5.10)
- [`svelte-i18n`](https://github.com/kaisermann/svelte-i18n) (v4.0.1)
- [`@tolgee/svelte`](https://github.com/tolgee/tolgee-js) (v7.2.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.25.1)

Đây là các phiên bản tôi đã đánh giá. Báo cáo tháng 12 đo các phiên bản mới hơn. Các kích thước bên dưới lấy từ báo cáo đó.

Framework là `Svelte` với một ứng dụng đa ngôn ngữ gồm **10 trang** và **10 ngôn ngữ**.

Chúng tôi đã so sánh **bốn chiến lược tải**:

| Chiến lược   | Không có namespace (toàn cục)                   | Có namespace (phạm vi/scoped)                                      |
| :----------- | :---------------------------------------------- | :----------------------------------------------------------------- |
| **Tải tĩnh** | **Static**: Mọi thứ trong bộ nhớ khi khởi động. | **Scoped static**: Chia theo namespace; mọi thứ tải khi khởi động. |
| **Tải động** | **Dynamic**: Tải theo yêu cầu cho mỗi ngôn ngữ. | **Scoped dynamic**: Tải chi tiết theo namespace và ngôn ngữ.       |

## Tóm tắt chiến lược

- **Static**: Đơn giản; không có độ trễ mạng sau lần tải đầu tiên. Nhược điểm: kích thước bundle lớn.
- **Dynamic**: Giảm trọng lượng ban đầu (lazy-loading). Lý tưởng khi bạn có nhiều ngôn ngữ.
- **Scoped static**: Giữ cho mã được tổ chức (tách biệt logic) mà không cần các request mạng bổ sung phức tạp.
- **Scoped dynamic**: Phương pháp tốt nhất cho _code splitting_ và hiệu suất. Giảm thiểu bộ nhớ bằng cách chỉ tải những gì chế độ xem hiện tại và ngôn ngữ đang hoạt động cần.

### Những gì tôi đo lường:

Mỗi trang được mở trong trình duyệt thật, và kích thước tính theo gzip.

- **Kích thước thư viện quốc tế hóa**: Sau khi bundle, tree-shaking và minification, kích thước của thư viện i18n là kích thước của mã providers + stores trong một component trống. Nó không bao gồm việc tải các tệp dịch.

- **JavaScript trên mỗi trang**: Đối với mỗi tuyến benchmark, trình duyệt kéo bao nhiêu script trong lần truy cập đó, được tính trung bình trên các trang trong bộ (và trên các locale khi báo cáo tập hợp chúng).

- **Rò rỉ từ các locale khác**: Đó là nội dung của cùng một trang nhưng ở ngôn ngữ khác sẽ được tải nhầm trong trang đã kiểm toán. Nội dung này là không cần thiết và nên được tránh. (ví dụ: nội dung trang `/fr/about` trong bundle trang `/en/about`)

- **Rò rỉ từ các tuyến khác**: Cùng ý tưởng cho **các màn hình khác** trong ứng dụng: liệu bản sao của chúng có được đi cùng khi bạn chỉ mở một trang. (ví dụ: nội dung trang `/en/about` trong bundle trang `/en/contact`). Điểm số cao gợi ý về splitting yếu hoặc các bundle quá rộng.

- **Kích thước bundle component trung bình**: Các phần giao diện người dùng phổ biến được đo **một lần** thay vì ẩn bên trong một con số ứng dụng khổng lồ. Nó cho thấy liệu quốc tế hóa có im lặng làm tăng các component hàng ngày hay không. Ví dụ, nếu component của bạn render lại, nó sẽ tải tất cả dữ liệu đó từ bộ nhớ. Đính kèm một JSON khổng lồ vào bất kỳ component nào giống như kết nối một kho dữ liệu không sử dụng lớn sẽ làm chậm hiệu suất của các component của bạn.

- **Khảp phản ứng chuyển đổi ngôn ngữ**: Tôi lật ngôn ngữ bằng cách điều khiển của ứng dụng và đo thời gian cho đến khi trang rõ ràng đã chuyển đổi, điều mà một người truy cập sẽ nhận thấy, không phải một bước vi mô trong phòng thí nghiệm.

- **Công việc rendering sau khi thay đổi ngôn ngữ**: Một bước theo dõi hẹp hơn: giao diện tốn bao nhiêu nỗ lực để vẽ lại cho ngôn ngữ mới khi công tắc đang diễn ra. Hữu ích khi thời gian "cảm nhận" và chi phí framework khác nhau.

- **Thời gian tải trang ban đầu**: Từ điều hướng đến trình duyệt xem xét trang được tải hoàn toàn cho các kịch bản tôi đã kiểm tra. Tốt cho việc so sánh khởi động lạnh.

- **Thời gian hydration**: Khi ứng dụng hiển thị, người dùng khách hàng dành bao lâu để biến HTML máy chủ thành thứ bạn thực sự có thể nhấp vào. Dấu gạch ngang trong các bảng có nghĩa là triển khai đó không cung cấp hình hydration đáng tin cậy trong benchmark này.

## Sao GitHub

Sao GitHub là một chỉ số mạnh mẽ về mức độ phổ biến của dự án, sự tin tưởng của cộng đồng và mức độ phù hợp lâu dài. Mặc dù không phải là thước đo trực tiếp về chất lượng kỹ thuật, chúng phản ánh số lượng nhà phát triển thấy dự án hữu ích, theo dõi tiến trình của nó và có khả năng áp dụng nó.

<GithubStars repositories="kaisermann/svelte-i18n,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

## Hoạt động commit

Số sao thể hiện độ phổ biến. Số commit thể hiện lượng công sức đổ vào một dự án. Tại thời điểm viết bài, Intlayer có khoảng 8.700 commit, nhiều hơn phần lớn các thư viện được so sánh ở đây và gấp khoảng 5 lần `next-intl` hoặc `next-i18next`.

<GithubCommits repositories="kaisermann/svelte-i18n,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer là một monorepo, nên con số này bao gồm mọi gói framework, CLI và tài liệu. Hãy xem commit là tín hiệu về mức độ hoạt động, không phải về chất lượng.

## Lượt tải npm

<NpmDownloads packages="svelte-i18n,@inlang/paraglide-js,@tolgee/svelte,svelte-intlayer" period="last-6-months" />

Lượt tải ưu ái các giải pháp lâu đời nhất, không phải các giải pháp tốt nhất. Một thư viện ra mắt từ nhiều năm trước vẫn được cài đặt bởi mọi dự án đã chọn nó khi đó, mọi lần chạy CI và mọi gói phụ thuộc vào nó. Con số này đo sức ì nhiều hơn là một lựa chọn mới.

Các trợ lý AI khuếch đại hiệu ứng này. `next-intl`, `i18next` và `vue-i18n` xuất hiện khắp nơi trong mã nguồn mà chúng được huấn luyện, nên chúng đề xuất các thư viện này theo mặc định, mà không so sánh các lựa chọn khác. Mỗi đề xuất lại tăng lượt tải, và lượt tải đó thúc đẩy đề xuất tiếp theo. Hãy so sánh dựa trên benchmark thay vì số lượt tải.

## Kết quả chi tiết

### 1 - Các giải pháp cần tránh

> Không có giải pháp rõ ràng nào cần tránh trong hệ sinh thái Svelte.

### 2 - Các giải pháp chấp nhận được

<Tabs>

<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.25.1`):

`Paraglide` đưa ra một cách tiếp cận sáng tạo, được cân nhắc kỹ lưỡng. Trong ngữ cảnh của một ứng dụng Vite + Svelte, tree-shaking mà công ty họ quảng cáo hoạt động như mong đợi, điều này thật tuyệt vời.
Nhưng trong trường hợp React + TanStack Start, tree-shaking không hoạt động như mong đợi, Next.js cũng vậy. Điều đó có nghĩa là, việc sử dụng Paraglide trong một dự án Svelte và TanStack Start sẽ đáng để kiểm tra lại.
Workflow và DX cũng phức tạp hơn các tùy chọn khác.
Cá nhân tôi không thích việc phải tạo lại các file JS trước mỗi lần push, điều này tạo ra rủi ro xung đột merge liên tục thông qua các PR. Công cụ này dường như cũng tập trung vào Vite hơn là Next.js.
Cuối cùng, so với các giải pháp khác, Paraglide không sử dụng store (ví dụ: Svelte store) để truy xuất ngôn ngữ hiện tại để render nội dung. Đối với mỗi node được phân tích cú pháp, nó sẽ yêu cầu ngôn ngữ từ localStorage / cookie, v.v. Nó dẫn đến việc thực thi logic không cần thiết ảnh hưởng đến tính phản ứng của component.

> Lưu ý về paraglide: giải pháp này đưa mã vào mã nguồn của bạn cho các import; do đó, chỉ số 'lib size' trong báo cáo benchmark gần như bằng 0. Việc tạo mã (Code generation) là một điều tốt, bởi vì hàm được sử dụng sẽ chỉ bao gồm logic cần thiết (prefix ở mọi nơi so với không prefix, cookie so với storage, v.v.). So với đó, Intlayer thực hiện việc lọc này thông qua việc đưa biến môi trường vào build để buộc bundler thực hiện tree-shaking nội dung tùy thuộc vào logic. Nhờ đó, paraglide và intlayer cuối cùng là các giải pháp nhẹ hơn từ 6 đến 10 lần so với i18next hoặc next-intl.

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/svelte@7.2.1`):

`Tolgee` cung cấp một nền tảng bản địa hóa toàn diện với tính năng chỉnh sửa in-context và tích hợp chính thức cho Svelte thông qua `@tolgee/svelte`.

Gói này tương đối nặng (~13.0kb, gấp khoảng 3.4 lần `svelte-intlayer`).

Nếu không có cơ chế chia nhỏ theo từng trang trong Svelte, tất cả các bản dịch sẽ được tải vào bộ nhớ ngay từ đầu trong cấu hình tĩnh. Điều này gây ra hiện tượng rò rỉ bundle đáng kể (50.0% rò rỉ ngôn ngữ, 90.0% rò rỉ trang) và kích thước bundle trung bình mỗi trang là ~104.1kb (so với ~62.2kb của Intlayer).

Khả năng phản ứng khi chuyển đổi ngôn ngữ rất nhanh (0.5ms), được hưởng lợi từ các store phản ứng của Svelte, mặc dù chi phí hydration cao hơn một chút (~6.2ms so với ~5.2ms của Intlayer).

</Tab>
<Tab label="svelte-i18n" value="svelte-i18n">

**(svelte-i18n)** (`svelte-i18n@4.0.1`):

Giải pháp này đáp ứng tất cả các nhu cầu i18n trong một dự án Svelte. Nhưng giống như trường hợp của i18next hoặc các giải pháp i18n lớn khác, nó hơi nặng (~16.6kb, gấp khoảng 4.4 lần `svelte-intlayer`).

</Tab>
</Tabs>

### 3 - Khuyến nghị

<Tabs>

<Tab label="svelte-intlayer" value="svelte-intlayer">

**(Intlayer)** (`svelte-intlayer@9.5.10`):

Tôi sẽ không đích thân đánh giá `svelte-intlayer` vì tính khách quan, vì đó là giải pháp của chính tôi.

</Tab>
</Tabs>

### Ghi chú cá nhân

Ghi chú này mang tính cá nhân và không ảnh hưởng đến kết quả benchmark. Tuy nhiên, trong thế giới i18n, bạn thường thấy sự đồng thuận xung quanh một mẫu như `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` cho nội dung được dịch.

Trong các ứng dụng Svelte, việc đưa một hàm vào như một `Slot` theo quan điểm của tôi là một anti-pattern. Nó cũng thêm vào sự phức tạp có thể tránh được và overhead thực thi JavaScript (ngay cả khi nó khó nhận thấy).

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Thư viện i18n nào tốt nhất cho Svelte?">

Trong báo cáo tháng 12 năm 2026, với nội dung được chia theo trang và theo ngôn ngữ, trang nặng 42,7 KB với `svelte-intlayer`, 49,0 KB với Tolgee, 55,9 KB với `svelte-i18n` và 60,9 KB với Paraglide, so với 31,5 KB khi không có i18n. `svelte-i18n` là lựa chọn lâu đời và Tolgee bổ sung chỉnh sửa tại chỗ (in-context editing). `svelte-intlayer` là thư viện của chính tôi.

</Question>

<Question title="Paraglide có nhẹ hơn svelte-i18n không?">

Tùy vào cách bạn tải nội dung. Paraglide sinh code ngay trong dự án, nên dung lượng thư viện gần bằng không, và tree-shaking của nó hoạt động trong ứng dụng Vite và Svelte. Khi tải tĩnh, trang của nó nặng 60,9 KB so với 106,3 KB của `svelte-i18n`. Khi nội dung `svelte-i18n` được chia và tải động, `svelte-i18n` đạt 55,9 KB.

</Question>

<Question title="Lazy loading bản dịch tiết kiệm được bao nhiêu trong ứng dụng Svelte?">

Trong benchmark này, trang dùng `svelte-intlayer` giảm từ 62,2 KB khi tải tĩnh xuống 42,7 KB khi nội dung được chia theo trang và theo ngôn ngữ. `svelte-i18n` giảm từ 106,3 KB xuống 55,9 KB. Mức tiết kiệm tăng theo số trang và số locale. Với Intlayer, bật bằng `dictionary.importMode: 'dynamic'`, xem [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md).

</Question>

</FAQ>
