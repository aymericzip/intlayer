---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "i18n của T3 Code: 370 KB trước pixel đầu tiên"
description: "T3 Code nói hiệu năng là thứ họ không bao giờ đánh đổi. Rồi họ tung ra bản dịch. Tôi đã mổ xẻ các bundle production: 370 KB i18n trước khi hiển thị pixel đầu tiên cho người dùng tiếng Pháp, 63% catalog dành cho các màn hình họ chưa mở, mọi string đều được gửi hai lần, 18.000 lệnh gọi vào thư viện, và một mối liên hệ nhà đầu tư không ai nhắc tới."
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - Quốc tế hóa
  - i18n
  - Kích thước bundle
  - Blog
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# Chúng tôi đã dịch ngược i18n của T3 Code: Chất lượng không còn là một lời hứa

Chưa đầy một tuần trước, ai cũng đang nhìn vào telemetry của T3 Code ([bản tóm tắt hay ở đây](https://news.sulat.com/2026/11/25/t3-code-telemetry/)). T3 Code là ứng dụng mã nguồn mở dành cho coding agent của Theo Browne. Vấn đề telemetry là về dữ liệu rời khỏi máy của bạn. Vì vậy tôi cũng đào sâu vào mã nguồn. Bài viết này nói về dữ liệu đi vào.

Ngày 12 tháng 11, T3 Code đã merge [#31313](https://github.com/pingdotgg/t3code/pull/31313) và [#33169](https://github.com/pingdotgg/t3code/pull/33169) và trở thành đa ngôn ngữ: web, desktop và mobile. Hai tuần sau: 10 ngôn ngữ và 10.298 string. Tôi đã build các bundle production và tháo rời chúng ra.

<iframe title="Chúng tôi đã dịch ngược i18n của T3 Code: Chất lượng không còn là một lời hứa" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Những gì một người dùng tiếng Pháp nhận được:

- **370 KB** i18n (gzip) trước khi pixel đầu tiên xuất hiện: runtime 39 KB cộng catalog 331 KB.
- **Hơn một nửa** trong đó dành cho các màn hình họ chưa mở.
- **Mỗi string hai lần**: một lần bằng tiếng Anh, một lần bằng tiếng Pháp.
- Một runtime i18n **38 KB**, gấp đôi react-i18next, kể cả với người dùng tiếng Anh.
- Một component `<T>` duyệt, tuần tự hóa, hash và dựng lại JSX của nó mỗi khi render: **chi phí gấp khoảng 29 lần** so với JSX thuần. Cộng thêm **ba patch viết tay** vào mã đã biên dịch của thư viện, trong hai tuần, để ngăn các lệnh gọi khác hash lại và phân tích lại string ở mỗi lần render.
- **18.000 lệnh gọi** vào thư viện trên toàn codebase, được định danh bằng một hash sẽ hỏng khi ai đó sửa lỗi chính tả.
- Trên mobile, **cả chín ngôn ngữ** có mặt trong mọi bản cài đặt (3,6 MB bytecode). Ít kịch tính hơn, nhưng vẫn là trọng lượng thừa.

Theo cũng là một trong những nhà đầu tư của công ty đứng sau thư viện đó. Tôi sẽ nói tới phần đó.

> "Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code."
>
> `AGENTS.md` của T3 Code, mục "Performance without compromise"

[![AGENTS.md của T3 Code, được đánh dấu: "the things we can never compromise on", "2. Performance without compromise", "We have not, and we're proud of the performance of T3 Code", "Make sure all changes are considerate of performance impact"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

Đó là một câu khá táo bạo để viết trong repo của bạn. Hiệu năng nằm trong danh sách những thứ T3 Code "can never compromise on". Vì vậy tôi đã tin lời họ.

Theo cũng để lại một quy tắc trong chính tệp đó:

[![Ghi chú của Theo trong AGENTS.md của T3 Code, được đánh dấu: Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

Đo hai lần, cắt một lần. Vậy hãy đo.

> **Công khai lợi ích:** Tôi đã xây dựng [Intlayer](https://intlayer.org), một thư viện i18n cạnh tranh. Hãy đọc bài viết này như một ghi chú cạnh tranh, KHÔNG phải một bài đánh giá trung lập.

<TOC/>

## Thư viện T3 Code đã chọn: GT

T3 Code chọn [General Translation](https://github.com/generaltranslation/gt) (GT): `gt-react` trên web và desktop, `gt-react-native` trên mobile.

GT là một công ty hơn là một thư viện. Các SDK có giấy phép MIT và miễn phí. Tiền nằm ở bản dịch bằng AI: `gt translate` gửi các string của bạn tới máy chủ của GT và phục vụ lại từ CDN của GT. SDK là cánh cửa dẫn vào.

Lời chào hàng là "không cần key": chính văn bản tiếng Anh _là_ key. Bạn wrap JSX trong `<T>`, string trong `gt()`, hằng số trong `msg()`:

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

Sau đó `gt generate` hash mọi string tiếng Anh và ghi ra một catalog lớn cho mỗi ngôn ngữ, được định danh bằng hash đó:

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code hoàn toàn không dùng dịch vụ dịch thuật của GT. _"There is no GT cloud"_, như hướng dẫn i18n của chính họ nói. Nhóm ghi bản dịch thẳng vào JSON. Hãy nhớ điều này cho phần nói về việc bị khóa chặt.

## #1 Runtime: 38 KB, ai cũng phải trả

Runtime được gửi tới mọi người dùng, ở mọi lần tải trang. Một thư viện i18n phát hiện ngôn ngữ, tải bản dịch phù hợp, dự phòng khi thiếu một bản dịch, và định dạng số nhiều, ngày tháng và con số. Các thư viện phổ biến làm được tất cả những việc đó trong **5 đến 20 KB gzip**.

GT đặt bảy package vào đường khởi động của T3 Code: **117 KB minified, khoảng 39 KB gzip**. Kể cả với người dùng tiếng Anh.

| Package                          | Minified |
| -------------------------------- | -------: |
| `@generaltranslation/react-core` |  23.4 KB |
| `gt-i18n`                        |  23.4 KB |
| `@generaltranslation/icu`        |  20.1 KB |
| `generaltranslation`             |  16.2 KB |
| `@generaltranslation/format`     |  15.9 KB |
| `@generaltranslation/api`        |  12.4 KB |
| `gt-react`                       |   5.7 KB |

`@generaltranslation/api` là client cho cloud của GT, kèm cả các endpoint. T3 Code không dùng cloud đó, nhưng client vẫn được gửi lúc khởi động.

Đây là runtime nặng nhất trong benchmark: gấp đôi react-i18next, hơn mười lần Lingui.

[![Chi phí runtime của riêng thư viện i18n (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### Văn bản nặng hơn thư viện

Thư viện lớn hơn chưa chắc đã đầy đủ hơn. Và thư viện hiếm khi là phần nặng.

Lấy một ứng dụng bất kỳ. Một thư viện i18n điển hình nặng khoảng 20 KB. Văn bản hiển thị trên một trang, khoảng 30 KB. Giờ hãy xếp chồng cùng văn bản đó cho mọi ngôn ngữ: 30 cho tiếng Anh, 30 cho tiếng Pháp, 30 cho tiếng Tây Ban Nha, và cứ thế. Chính chồng văn bản này tạo ra trọng lượng.

Ở T3 Code, khoảng cách còn lớn hơn: 39 KB thư viện so với 331 KB văn bản tiếng Pháp. Hãy nhớ điều này cho phần tiếp theo.

### Nhóm đã biết

Nhóm đã biết. PR gốc đưa ra con số:

[![PR #31313 của T3 Code: "gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

Họ đã đo và chấp nhận. Được thôi. Còn các catalog là chuyện khác.

## #2 Catalog: 331 KB trước pixel đầu tiên

Chính PR đó cũng đã đo các catalog: _"loaded with a lazy `import()` per locale (3.6 kB each)"_. Đúng vào thời điểm đó, khi mới chỉ có trang cài đặt được dịch.

Hai tuần và 10.000 string sau, mỗi locale là một chunk **705 KB đến 1,16 MB**. Tiếng Pháp là **842 KB thô, 331 KB gzip**. Bạn không thể bỏ sót chúng trong bundle analyzer: mười khối khổng lồ (viền đỏ) không phải là tính năng, mà là các ngôn ngữ.

![Treemap của bản build web T3 Code, với mười catalog ngôn ngữ được viền nổi bật](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

Và ứng dụng sẽ không render bất cứ thứ gì cho tới khi catalog được tải xong:

```ts fileName="apps/web/src/main.tsx"
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

Ý định thì tốt: không ai muốn thấy một khoảnh khắc nhấp nháy tiếng Anh. Nhưng trước khung hình đầu tiên, người dùng tiếng Anh tải 39 KB i18n. Người dùng tiếng Pháp: **370 KB**.

![JavaScript i18n tải xuống trước lần paint đầu tiên, ứng dụng web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

Đó là **thêm 18% JavaScript gzip trước khung hình đầu tiên** cho người dùng tiếng Pháp.

Trên desktop, Electron đọc từ đĩa nên không ai nhận ra. Trên web thì ai cũng nhận ra: app.t3.codes, cộng với mọi trình duyệt kết nối tới một máy chủ T3 qua Tailscale hoặc một tunnel T3 Connect, thứ mà dự án gọi là "core to the product". Thường là từ điện thoại, qua mạng.

### 63% dành cho các màn hình khác

Vậy 331 KB đó chứa gì? Tôi đối chiếu từng mục trong số 10.298 mục tiếng Pháp với các chunk JavaScript chứa nguồn tiếng Anh của nó:

![Ai cần 10.298 string trong catalog tiếng Pháp của T3 Code?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**Chỉ 35% được dùng lúc khởi động. 63% dành cho các màn hình bạn chưa mở**: giao diện thread (1.014 string), các điều khiển bố cục panel (630), cài đặt kết nối (510), hộp thoại "add provider" (392)… Và 177 string hoàn toàn không được client sử dụng.

Công bằng mà nói, nhiều framework ứng dụng tải trước một trang ngay khi bạn rê chuột lên liên kết của nó. Router của T3 Code (TanStack Router, với `defaultPreload: "intent"`) làm điều đó cho các chunk route, và thanh bên cài đặt cũng tải trước các mục của nó theo cách tương tự. Vì vậy ngay cả với văn bản theo từng trang, bạn vẫn sẽ tải một phần trong số đó, nhưng ở chế độ nền, sau khung hình đầu tiên, và chỉ cho những trang bạn trỏ tới. Ở đây, tất cả đều chặn lần paint đầu tiên.

Đó là cái bẫy của việc dùng một catalog cho mỗi ngôn ngữ. Nó là một kho toàn cục khổng lồ, cắm vào mọi component. Mọi `<T>` và `gt()` đều đọc từ cùng một đối tượng, nên không trang nào có thể chỉ tải văn bản của riêng nó. Để hiển thị một trang, bạn tải tất cả.

### Họ đã được cảnh báo từ tháng 1

Hồi tháng 1, Theo đã tweet rằng General Translation khiến quốc tế hóa đi từ "f\*\*\* this" thành "trivial". Chúng tôi trả lời rằng phép màu có cái giá của nó: một tệp JSON khổng lồ, được tải ở mọi trang.

[![Chuỗi tweet tháng 1 năm 2026 của Theo khen General Translation, câu trả lời của chúng tôi về JSON được tải ở mọi trang, và phản hồi của GT](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

Câu trả lời của GT: _"Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too!"_

Không tải JSON nào trên các trang tiếng Anh. Đúng. Rất nhiều công sức tối ưu các trang đã dịch? Mười tháng sau, một người dùng tiếng Pháp vẫn tải 331 KB trước pixel đầu tiên.

### Mỗi string, hai lần

GT tìm bản dịch bằng cách hash văn bản tiếng Anh, ngay lúc runtime. Vì vậy tiếng Anh cũng phải được gửi đi:

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

Một người dùng tiếng Pháp tải mỗi string hai lần: bằng tiếng Anh bên trong các component, bằng tiếng Pháp trong catalog.

![Nội dung so với thư viện so với parser ICU, khởi động web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

**39 KB tiếng Anh** cho mọi người lúc khởi động (162 KB thô). **331 KB tiếng Pháp** cộng thêm. So với đó, toàn bộ phần còn lại của thư viện chỉ là 32 KB. Trọng lượng nằm ở nội dung.

## #3 Vá ở mỗi lần render

Kích thước không phải là chi phí duy nhất. Mười hai ngày sau khi áp dụng GT, một PR về hiệu năng ([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f), "thread switches paint the timeline in their first frame") đã phải vá các tệp `dist/` đã biên dịch của GT. Các comment trong patch giải thích lý do.

Trong `patches/gt-i18n@1.0.40.patch`:

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

Trong `patches/@generaltranslation__format@0.1.9.patch`:

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

Cho tới khi T3 Code patch, GT hash, phân tích và kiểm tra hợp lệ ở mỗi lần render. (Bản vá thứ tư, từ [#38982](https://github.com/pingdotgg/t3code/pull/38982), sửa setter locale của `gt-react-native` trên Android.)

Các patch được ghim vào phiên bản chính xác, và GT phát hành rất nhanh: **694 phiên bản `gt-react` kể từ tháng 7 năm 2024**, 20 phiên bản trong tháng vừa qua, v12 đã ở giai đoạn pre-release. Mỗi lần nâng cấp, ai đó lại phải làm lại chúng bằng tay.

### Điều `<T>` làm khi render

Khi `<T>Clone <Var>{repo}</Var> and bring the local files.</T>` render, component phải:

<Steps spacing="xs">
<Step number={1} title="Duyệt">

Duyệt cây JSX bạn đưa cho nó.

</Step>
<Step number={2} title="Tuần tự hóa">

Tuần tự hóa nó thành JSON (`["Clone ", { k: "repo" }, …]`).

</Step>
<Step number={3} title="Băm">

Băm JSON đó (trừ khi một `$_hash` đã tính trước được truyền vào).

</Step>
<Step number={4} title="Tra cứu">

Tra cứu hash trong catalog.

</Step>
<Step number={5} title="Dựng lại">

Dựng lại một bản sao đã dịch của các element của bạn bằng `cloneElement`.

</Step>
</Steps>

Mỗi lần children của nó thay đổi.

Tôi đã benchmark nó: 2.000 đoạn văn được render bằng `react-dom/server`, cùng đầu ra tiếng Pháp theo cả hai cách.

![Render 2.000 đoạn văn đã dịch: JSX thuần 1,1 ms so với component T 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

Khoảng **16 µs cho mỗi `<T>`, gần gấp 30 lần JSX thuần.** Không đến mức thảm họa: `<T>` memoize theo locale, tham số và children, T3 Code build với React Compiler vốn bỏ qua một phần việc này, và ứng dụng vẫn dùng được. Đây là một cận trên: lần render đầu tiên, hoặc một lần re-render mà children đã thay đổi.

Intlayer, Paraglide và i18next bỏ qua công việc này. Bạn khai báo nội dung từ trước, và component đọc nó mà không duyệt cây hay hash gì cả.

### ICU: một tiêu chuẩn, nhưng nặng

Tại sao cần parser? Catalog chỉ là JSON: văn bản, không có logic. Phải có thứ gì đó biến một dạng số nhiều được viết như `{count, plural, one {# file} other {# files}}` thành thứ mà SDK có thể thực thi, để `t.myKey({ count: 2 })` trả về "2 files". Đó là vai trò của parser: cầu nối giữa định dạng thông điệp và logic của SDK.

Parser đứng sau những thông điệp đó là ICU MessageFormat. Đúng, ICU đã trở thành một tiêu chuẩn. Nhưng nó nặng: `@generaltranslation/icu` khoảng **7 KB gzip** (20 KB minified) trong bản build của T3 Code. Và nó được thiết kế cho Java và C (ICU4J, ICU4C), không phải cho các ứng dụng JavaScript gửi mã của chúng qua mạng khắp thế giới. Nặng, và chưa chắc đã hiệu quả: vì thế nhiều thư viện khác (i18next, vue-i18n, Paraglide, Intlayer) đã chọn định dạng thông điệp riêng. Tôi đã viết thêm về điều này:

- [ICU không phù hợp với JavaScript phía client](https://intlayer.org/blog/why-icu-is-not-made-for-js)

Khi một nhóm cần ba patch trong hai tuần để ngăn thư viện i18n của mình ngốn CPU, vấn đề nằm ở thiết kế của thư viện.

## Mobile: chín ngôn ngữ trong túi bạn (và phần lớn thì ổn)

Trên mobile, các catalog được "required on demand":

```ts fileName="apps/mobile/src/i18n/I18nProvider.tsx"
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

`require()` lười trì hoãn thời điểm chúng _chạy_, nhưng chúng vẫn được _gửi đi_: Metro không chia tách mã, nên cả chín catalog đều nằm trong ứng dụng.

![Các catalog bản dịch bên trong bundle iOS của T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **21,7% bundle JavaScript** (4,86 MB trên 22,4 MB) là bản dịch.
- Ở dạng bytecode Hermes, **thêm 3,61 MB** (28,53 → 32,14 MB). Tôi đã build có và không có để kiểm tra.
- Một người dùng tiếng Anh không đọc gì trong đó. Mọi người khác đọc một phần chín.

Trên mobile, đây là vấn đề nhỏ. Ứng dụng được cài một lần và mọi thứ đã nằm sẵn trên thiết bị, nên không có gì chặn khung hình đầu tiên, và đổi ngôn ngữ là tức thì. Tải lười theo từng trang cũng sẽ không thay đổi nhiều, vì dù sao Metro cũng chỉ gửi một bundle.

Chi phí thực sự duy nhất là kích thước: thêm 3,6 MB ở mỗi bản cài đặt, và ở mỗi bản cập nhật over-the-air (`expo-updates`, `frequentUpdates: true`). Phiền, nhưng không phải bê bối. Nhiều ứng dụng di động đa ngôn ngữ cũng gặp vấn đề này.

Một giải pháp: **cho người dùng tải ngôn ngữ của mình trong ứng dụng và lưu cục bộ**.

Rồi còn Hermes, vốn thiếu `Intl.Locale`, `Intl.DisplayNames` và `Intl.PluralRules`. GT cần chúng, nên các polyfill FormatJS được đưa vào. Runtime cộng polyfill: **609 KB minified, 178 KB gzip**. Riêng `@formatjs/intl-getcanonicallocales` đã là 162 KB.

## #4 Bị khóa chặt: 18.000 lệnh gọi

### "Không key" không có nghĩa là không tốn công

`<T>` chỉ dịch [văn bản được viết trực tiếp giữa các thẻ của nó](https://github.com/generaltranslation/gt). Mọi placeholder, nhãn, toast và thông báo lỗi đều cần một lệnh gọi hàm riêng:

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

Tôi đã đếm: **18.087 lệnh gọi GT trong 1.279 tệp**, trên web (11.576), mobile (4.934) và các package dùng chung cộng desktop (1.577). Đó là **8.954 `gt()`, 6.888 `msg()` và 2.245 `<T>`**, cộng thêm một quy tắc lint tùy chỉnh để bắt những chỗ người ta quên.

### Sửa một lỗi chính tả, mất chín bản dịch

Rồi đến bảo trì. Hướng dẫn i18n của chính T3 Code có những lời cảnh báo:

> "The English text in the source must not change by one character: the hash is the key, and tests assert on it."

> "A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys."

Tiếng Anh chính là key. Sửa "recieve", và hash thay đổi. Bản dịch tiếng Pháp biến mất, cùng với tám bản khác. Không có lỗi hay cảnh báo nào: ứng dụng quay về tiếng Anh.

### Key chết

Dù sao key chết cũng tích tụ. CLI quét cả thư mục, thay vì theo dõi những gì ứng dụng import. Sau hai tuần, **177 mục (1,7%)** thuộc về mã mà ứng dụng web không bao giờ gửi đi, như "Enter a project path." Mọi người đều tải chúng, ở mọi ngôn ngữ. Tôi sẽ kiểm tra lại sau sáu tháng. Tôi dám cá là từ 5 đến 10% nội dung được tải sẽ trở thành nội dung mồ côi.

### Khó rời đi

Hãy nhớ: T3 Code không dùng cloud của GT. Họ bỏ qua thứ duy nhất GT bán. Những gì còn lại là phần họ cần ít nhất: runtime nặng nhất trong cuộc so sánh, wrap quanh **18.000 điểm gọi**.

Và rời đi sẽ không rẻ. Các catalog được định danh bằng hàm hash riêng của GT, và mã nguồn đầy rẫy `<T>`, `gt()` và `msg()`.

## Lần theo dòng tiền

Vậy tại sao lại là GT?

Hồi tháng 2, General Translation đã [tài trợ một video](https://www.youtube.com/watch?v=RYWrK2hsIB8) trên kênh của Theo ("Never mind (OpenAI won again)", ngày 6 tháng 2 năm 2026: _"Thank you General Translation for sponsoring!"_).

[![Trang web của General Translation trong đoạn được tài trợ của video của Theo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

Ngày 10 tháng 11, GT [công bố huy động 27 triệu USD](https://slator.com/general-translation-raises-27-million/) (vòng Seed và Series A, trong đó Series A do a16z dẫn dắt). Sáu ngày sau, họ thông báo trên blog rằng Paraglide JS "is now part of General Translation". Người dùng Paraglide cũng đang được dẫn về cùng hướng đó: GT hứa hẹn "new, optional paths to GT inference", và paraglidejs.com giờ đề xuất GT để dịch các thông điệp.

`gt-react` đã đi từ 3.300 lượt tải mỗi tuần một năm trước lên **443.000** tuần trước:

[![Lượt tải npm hàng tuần của gt-react](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

Mô hình kinh doanh? Bán bản dịch AI. Và CLI của họ chỉ nhận key GT (`GT_API_KEY`). Không thể mang theo key OpenAI hay Anthropic của riêng bạn.

Nhưng hãy nhìn rộng ra. Trong mười hai tháng qua, react-i18next được tải xuống gần **700 triệu** lần. `gt-react`: **3,4 triệu**. Ít hơn hai trăm lần.

![Lượt tải npm trong 12 tháng qua](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

Khoản vốn đầu tư là một canh bạc vào dịch vụ dịch thuật. Còn việc SDK có trụ vững hay không lại là câu hỏi khác. T3 Code là câu trả lời công khai lớn nhất cho đến nay.

Giờ là phần tôi đã úp mở. Chính thông báo huy động vốn đó cảm ơn các nhà đầu tư thiên thần của GT, và **Theo Browne** nằm trong danh sách. Theo không viết các PR đưa GT vào T3 Code, một thành viên trong nhóm đã làm, và bài đăng không nói ông đầu tư khi nào. Nhưng đó là ứng dụng của ông, quy tắc của ông ("measure twice"), và tiền của ông trong GT.

Vậy, có ai đo ở quy mô đầy đủ trước khi phát hành nó không?

## Bạn có nên tránh General Translation?

Có lẽ. Bỏ qua việc đặt tên key thật hấp dẫn, nhưng trong T3 Code cái giá bao gồm:

<AccordionGroup>
<Accordion header="Runtime nặng nhất">

Runtime nặng nhất tôi từng đo: 38 KB gzip, kèm một client cloud mà ứng dụng không dùng.

</Accordion>
<Accordion header="Xử lý ở mỗi lần render">

Băm và phân tích ở mỗi lần render, được vá bằng tay trong vòng hai tuần.

</Accordion>
<Accordion header="Catalog chặn lần vẽ đầu tiên">

Một catalog 331 KB chặn lần paint đầu tiên, phần lớn dành cho các màn hình bạn chưa mở.

</Accordion>
<Accordion header="Chuỗi được gửi hai lần">

Mỗi string được gửi hai lần cho người dùng không dùng tiếng Anh.

</Accordion>
<Accordion header="18.000 lệnh gọi thủ công">

18.000 lệnh gọi thủ công.

</Accordion>
<Accordion header="Bản dịch mất vì lỗi gõ">

Bản dịch biến mất vì một lỗi chính tả.

</Accordion>
<Accordion header="Khó rời bỏ">

Một codebase khó rời bỏ, gắn chặt với hash của GT.

</Accordion>
<Accordion header="Chi phí trên mobile">

Trên mobile, chi phí nhỏ hơn: thêm 3,6 MB bytecode cho các ngôn ngữ bạn không đọc, cộng với các polyfill Intl.

</Accordion>
</AccordionGroup>

GT không vô dụng. Bỏ qua việc đặt tên key tiết kiệm thời gian, ICU là một tiêu chuẩn thực sự, và dịch thuật được lưu trữ sẵn rất tiện nếu bạn mua nó. Nhưng GT bỏ key mà vẫn giữ lại công việc thủ công. Một compiler có thể trích xuất văn bản đó ở thời điểm build, và gửi cho mỗi trang chỉ nội dung của riêng nó, bằng ngôn ngữ của riêng nó. Điều đó tốn thời gian build, đúng vậy. Tôi thà trả giá trên máy build còn hơn trên trình duyệt của mọi người dùng.

Nhân tiện, dùng văn bản nguồn làm key không phải điều mới. Lingui cũng làm vậy, nhưng hash và biên dịch ở thời điểm build, với runtime 3,4 KB. GT làm việc đó trong trình duyệt, lúc render.

Ba hướng tiếp cận đặt cạnh nhau:

|                        | i18next (+ react-i18next)                      | GT (gt-react)                                     | Intlayer (react-intlayer)                                                                                      |
| ---------------------- | ---------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Đánh dấu string        | Thay từng string bằng `t("key")`, tự viết JSON | Wrap từng string trong `<T>`, `gt()` hoặc `msg()` | Không cần gì với compiler, nó trích xuất văn bản JSX thuần ở thời điểm build. Hoặc `useIntlayer("key")`        |
| Key                    | Một tên bạn chọn: `t("thread.scrollHint")`     | Mã hash của văn bản tiếng Anh                     | Compiler tạo một key từ những từ đầu tiên, có thể chỉnh sửa khi compiler ghi nó vào mã nguồn                   |
| Cách tổ chức catalog   | Namespace, có thể tải theo từng route          | Một tệp cho mỗi locale, do CLI tạo ra             | Một dictionary cho mỗi component, mỗi locale; các dictionary dùng chung được nhóm theo các trang sử dụng chúng |
| Định dạng thông điệp   | Cú pháp `{{var}}` riêng, ICU qua plugin        | ICU MessageFormat, phân tích lúc runtime          | Các hàm nội dung có kiểu (`insert`, `enu`, `cond`…), ICU là tùy chọn                                           |
| Chi phí runtime (gzip) | 18.3 KB                                        | 38.0 KB                                           | 4.8 KB                                                                                                         |
| Công việc khi render   | Đọc một key                                    | Duyệt, tuần tự hóa và hash JSX                    | Đọc một key                                                                                                    |
| Dịch tự động           | Không có sẵn: dùng bất kỳ công cụ hoặc TMS nào | Dịch vụ của GT                                    | CLI dùng key provider AI của chính bạn. Chạy cục bộ hoặc trong CI                                              |
| Độ trưởng thành        | Từ năm 2012                                    | Còn non trẻ, được một vendor dịch thuật hậu thuẫn | Từ năm 2024                                                                                                    |
| Commit (30/11/2026)    | 2.804 + 2.085 (hai repo)                       | 4.053 (monorepo `generaltranslation/gt`)          | 8.040 (monorepo `aymericzip/intlayer`)                                                                         |

T3 Code đã đo GT. Một lần, trên một trang cài đặt, với catalog 3,6 kB. Không ai đo lại khi cả ứng dụng đã được dịch. Lần đo thứ hai đó chính là phần "measure twice".

## Giờ ai đang viết code?

Hướng dẫn của chính T3 Code nói rằng hầu hết các đóng góp giờ đến từ chính T3 Code:

> "Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely."
>
> `AGENTS.md` của T3 Code, "A note from Theo"

Tức là coding agent. Nhóm có còn cẩn thận với mã của mình như trước không, hay mã do AI tạo ra và tiền của VC đang làm phần mềm tệ đi?

Năm 2026, bạn có muốn một công ty được VC hậu thuẫn nắm quyền kiểm soát các bản dịch của bạn không?

## Cùng ứng dụng đó, trên Intlayer (kết quả đầu tiên)

Vì vậy tôi đã chuyển ứng dụng web của T3 Code sang Intlayer, trên cùng commit đó: [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3).

Đo bằng Intlayer 9.9.4, bằng tiếng Anh (các locale khác chưa được điền). Tóm lại:

<AccordionGroup>
<Accordion header="Kích thước runtime">

Runtime nhẹ hơn 6 lần với Intlayer.

</Accordion>
<Accordion header="i18n trước khung hình đầu tiên">

Trước khung hình đầu tiên, người dùng tiếng Anh tải 44 KB i18n với Intlayer, so với 78 KB với GT. Người dùng tiếng Pháp: vẫn 44 KB, so với 409 KB.

</Accordion>
<Accordion header="Dung lượng trang và thời gian render">

Mọi trang đều tải ít JavaScript hơn (2,0 đến 2,1 MB, so với 2,2 MB). Nhưng với tiếng Anh, GT vẫn render trước: màn hình chính sẵn sàng sau 578 ms so với 948 ms, các trang cài đặt sớm hơn 4 đến 17%. Phỏng đoán của tôi: từ điển Intlayer tải lúc khởi động là 19 file riêng biệt, còn tiếng Anh của GT nằm sẵn trong các component.

</Accordion>
<Accordion header="Thời gian build">

Bản build mất 33 giây với compiler của Intlayer, so với 19 giây với GT. Đó là bước phát sinh thêm: ở mỗi lần build, compiler phân tích từng component, trích xuất văn bản của nó và chèn các lệnh gọi `useIntlayer()` trong bộ nhớ. (Tùy chọn `compiler.saveComponents` sẽ ghi phép biến đổi đó ngược vào các file nguồn. Chạy nó một lần, hoặc thỉnh thoảng khi có văn bản mới: các component được biến đổi vĩnh viễn, và bước phát sinh thêm biến mất.)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![Số byte i18n trước lần paint đầu tiên, ứng dụng web (gzip): General Translation so với Intlayer, người dùng tiếng Anh và tiếng Pháp](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Số byte i18n trước lần paint đầu tiên, ứng dụng web (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![Treemap của bản build web T3 Code trên Intlayer, với các chunk dictionary được tải lúc khởi động được viền nổi bật](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer: các chunk dictionary được tải lúc khởi động_

  </Column>
</Columns>

> **Lưu ý:** Các con số tiếng Pháp của Intlayer dùng lại phép đo tiếng Anh. Trong Intlayer, tiếng Anh là một dictionary như các dictionary khác, không có lớp dịch nào chồng lên, nên người dùng tiếng Pháp tải các dictionary tiếng Pháp đúng theo cách người dùng tiếng Anh tải các dictionary tiếng Anh.

## Kết luận

Intlayer cũng không hoàn hảo. Sau nhiều năm vật lộn kỹ thuật với vấn đề này, tôi tin chắc rằng tính đến tháng 12/2026, không có cách hoàn hảo nào để làm i18n trên web. Bạn luôn phải trả giá ở đâu đó: bằng request và xử lý thêm lúc runtime, hoặc bằng thời gian build thêm để hậu xử lý mọi thứ. Intlayer chủ yếu trả giá trên máy build.

Nhưng GT là một trong những cách triển khai tệ nhất mà tôi từng thấy. Nó làm tôi nhớ đến [Lingo.dev](https://github.com/lingodotdev/lingo.dev), một vendor dịch thuật khác lấy một SDK do AI tạo ra làm cửa ngõ. Lingo.dev vẫn phát hành bản sửa lỗi, nhưng có vẻ đang thoái trào: package `lingo.dev` giờ cảnh báo ở mỗi lần chạy rằng nó đang bị thay thế, và việc hỗ trợ sẽ kết thúc vào cuối năm 2026.

Công bằng mà nói, GT còn non trẻ. Với số tiền mới, và với những gì AI đang thay đổi, SDK có thể tốt lên. Về mặt kinh doanh, 27 triệu USD là con số ấn tượng, một trong những vòng gọi vốn lớn nhất trong mảng công cụ bản địa hóa:

![Các vòng gọi vốn trong mảng công cụ bản địa hóa: Smartling 160 triệu USD, Lokalise 50 triệu USD, Weglot 45 triệu EUR, Smartcat 43 triệu USD, General Translation 27 triệu USD, Lingo.dev 4,2 triệu USD](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

Tôi nghĩ GT đã đặt tiền lên trước SDK. Và bán dịch thuật là một mô hình kinh doanh kỳ lạ ở thời điểm này, khi bất kỳ mô hình AI nào cũng có thể dịch các string của bạn (nhắc lại, CLI của Intlayer chạy bằng API key provider AI của chính bạn).

Đúng vậy, một phần bài viết này là tiếng nói của một đối thủ cạnh tranh bực bội, chỉ trích một thư viện đã hiểu sai bài toán.

Phần còn lại nhắm vào Theo, và phần này khó viết hơn. Anh ấy từng là hình mẫu của tôi trong nhiều năm. Giờ đây chúng tôi quan tâm đến những điều khác nhau: anh ấy ra ngày càng nhiều video, chạy theo ngày càng nhiều lượt xem và doanh thu và ít chú ý hơn đến chất lượng của những gì mình phát hành. i18n của T3 Code là trường hợp rõ ràng nhất mà tôi tìm thấy.

**Disclaimer:** tôi chưa bao giờ dùng ứng dụng web của GT để quản lý bản dịch. Nhìn từ bên ngoài, nó có vẻ được làm tốt.

## Nguồn

- Các PR của T3 Code: [#31313](https://github.com/pingdotgg/t3code/pull/31313) (i18n web), [#33169](https://github.com/pingdotgg/t3code/pull/33169) (i18n mobile), [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (các patch GT)
- Tài liệu T3 Code: [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md), `docs/internals/14_i18n.md`, `docs/user/telemetry.md`
- Telemetry: [Bản tóm tắt của Sulat](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [Mã nguồn SDK General Translation](https://github.com/generaltranslation/gt)
- Chuỗi tweet của Theo về GT và các phản hồi, 5–7 tháng 1 năm 2026 (X)
- Video được tài trợ: ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100), Theo - t3.gg, 2026-02-06
- Vốn đầu tư của GT: blog GT, "Raising $27m to localize the world's best companies" (2026-11-10), [Slator](https://slator.com/general-translation-raises-27-million/)
- Lượt tải npm: [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react), [gt-react trên npm](https://www.npmjs.com/package/gt-react)
- Lingo.dev: thông báo thay thế trong [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272)
- [Benchmark thư viện i18n](https://github.com/intlayer-org/benchmark-i18n)
- [Phép đo Intlayer trên T3 Code](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
