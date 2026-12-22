---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Thư viện Vue i18n và Nuxt i18n tốt nhất năm 2027"
description: "So sánh vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide và Intlayer cho Vue 3 và Nuxt: kích thước bundle, kiểu key và SSR, kèm dữ liệu benchmark."
keywords:
  - thư viện i18n tốt nhất cho vue
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - quốc tế hóa vue
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - so sánh thư viện i18n vue
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# Thư viện Vue i18n và Nuxt i18n tốt nhất: cách chọn năm 2027

"Vue i18n" vừa là một thuật ngữ chung vừa là tên của thư viện mà gần như ai cũng cài đặt. `vue-i18n` là một lựa chọn mặc định tốt, nhưng không phải lựa chọn duy nhất, và những câu hỏi nên định hướng quyết định (có SSR hay không, bao nhiêu trang, ai viết bản dịch) hiếm khi được đặt ra trước khi chạy `npm install`.

Hướng dẫn này dành cho Vite + Vue 3 và Nuxt. Số liệu đến từ [benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md) chạy ngày 5 tháng 12 năm 2026: cùng một ứng dụng Vite + Vue 10 trang được build với từng thư viện.

- [Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md)

## Câu trả lời ngắn

Những lựa chọn mặc định sau phù hợp với hầu hết các dự án Vue và Nuxt.

- **Ứng dụng Vite + Vue 3 với vài locale**: `vue-i18n` ở chế độ Composition API, cùng `@intlify/unplugin-vue-i18n` cho bản build runtime-only. Nó có hệ sinh thái lớn nhất, và lazy-loading từng locale bằng `import()` là đủ ở quy mô này.
- **Ứng dụng Nuxt cần route đã bản địa hóa, `hreflang` và thẻ SEO**: `@nuxtjs/i18n`. Nó bọc `vue-i18n` và xử lý routing, phát hiện ngôn ngữ và thẻ head mà không cần viết code.
- **Bản dịch của bạn đến dưới dạng ICU từ một TMS hoặc agency**: Tolgee đọc ICU một cách native. `vue-i18n` dùng cú pháp số nhiều riêng và cần một message compiler tùy chỉnh để đọc ICU.
- **Bạn muốn key có kiểu mà không phải bảo trì schema**: Paraglide hoặc Intlayer. Cả hai đều generate kiểu từ nội dung.
- **Nội dung của bạn vượt ra ngoài nhãn UI (markdown, link giữa câu) hoặc được dịch bằng AI**: Intlayer. Các content node của nó chấp nhận markdown và HTML, và `intlayer fill` dịch các locale còn thiếu bằng API key của riêng bạn.

## Mục lục

<TOC/>

## Sáu câu hỏi cần trả lời trước khi so sánh các thư viện

1. **SPA Vite + Vue 3 hay Nuxt?** Trong một SPA, chi phí của catalog là vấn đề về bundle JS. Trong Nuxt, đó còn là vấn đề về payload HTML, vì các message được serialize vào SSR state rồi hydrate. Phần lớn các báo cáo "vue-i18n chậm" đến từ các ứng dụng Nuxt vì lý do này.
2. **Ai viết bản dịch?** Developer, một TMS, một agency giao strings ICU, hay một pipeline AI. `vue-i18n` dùng cú pháp số nhiều riêng, phân tách bằng dấu gạch đứng, không phải ICU. Điều đó quan trọng nếu strings đến từ bên ngoài.
3. **Có bao nhiêu locale và trang?** Hai locale và năm trang thì có thể gửi đi tất cả. Mười locale và bốn mươi route thì không, và chiến lược tải trở thành chi phí chính.
4. **Bạn có cần kiểu cho key không?** `t("cart.totl")` vẫn compile được trong `vue-i18n` trừ khi bạn truyền một generic schema cho message, và schema đó lại xung đột với các catalog được lazy load.
5. **Nội dung chứa những gì?** Chỉ nhãn UI, hay cả markdown, link giữa câu và các khối theo từng locale. Nội dung phong phú là chỗ mà một `t()` trả về string trở nên vụng về.
6. **CSP có phải là ràng buộc không?** Bản build mặc định của `vue-i18n` compile message trong trình duyệt bằng `new Function`. Các bản build runtime-only cần `@intlify/unplugin-vue-i18n` để precompile lúc build.

Hãy ghi lại các câu trả lời. Mọi nội dung bên dưới đều tham chiếu đến chúng.

## Toàn cảnh trong một bức tranh

Hệ sinh thái Vue có ít thư viện i18n hơn React, và chúng đến từ các làn sóng kiến trúc khác nhau.

![Lịch sử các thư viện i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Dictionary runtime (2015 đến 2019): vue-i18n, @nuxt/i18n">

`vue-i18n` xuất hiện năm 2015 và là lựa chọn mặc định từ đó đến nay. `@nuxt/i18n` bọc nó với routing theo locale, thẻ SEO và lazy loading theo locale. Message được compile thành các render function, lúc build nếu bạn thêm unplugin, còn không thì trong trình duyệt.

</Accordion>
<Accordion header="Định dạng thay thế (2020): fluent-vue">

Các file `.ftl` của Mozilla Fluent mang đến cú pháp message thân thiện hơn với các biến thể theo ngữ pháp. Không có kiểu cho key, và plugin Vite tải mọi locale vào mọi trang.

</Accordion>
<Accordion header="Compiler và nội dung đặt cạnh component (2024 đến 2026): Paraglide, Intlayer">

Paraglide generate một hàm cho mỗi message và để bundler tree-shake phần còn lại. Intlayer khai báo nội dung theo từng component trong các file `.content.ts` và generate kiểu từ đó.

</Accordion>
</AccordionGroup>

[Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md) trình bày chi tiết từng làn sóng.

- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)

## Quyết định quan trọng nhất: nội dung nằm ở đâu và được tải khi nào

Hai lựa chọn về cấu trúc giải thích phần lớn sự khác biệt về bundle giữa các cấu hình:

- **Nội dung tập trung hay theo phạm vi.** Một `locales/en.json` cho cả ứng dụng, hay một khai báo cho mỗi component.
- **Import tĩnh hay động.** Tải mọi thứ lúc khởi động, hay chỉ tải locale đang hoạt động (và lý tưởng là route đang hoạt động) khi cần.

Biểu đồ ước tính payload cho một ứng dụng lý thuyết từ 1 đến 10 trang, được dịch sang 1 đến 10 locale, với khoảng 30 KB văn bản mỗi trang.

![Rò rỉ nội dung lý thuyết theo kiến trúc](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`vue-i18n` hỗ trợ trục dynamic: `setLocaleMessage` sau một `import()` nghĩa là bạn không còn gửi đi chín locale mà không ai đọc. Điều nó không mang lại là trục trang. Catalog của một locale là một object duy nhất, và tải nó nghĩa là tải nội dung của mọi trang. Trong một SPA, không ai để ý. Trong Nuxt, với `@nuxtjs/i18n` và hơn mười trang, mỗi route mang theo strings của mọi route khác, hai lần: trong chunk JS và trong SSR payload.

[Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md) đo điều này dưới tên "rò rỉ từ các route khác" và "rò rỉ từ các locale khác". Nếu câu trả lời của bạn cho câu hỏi 3 là "nhiều trang", phần này nặng ký hơn mọi sở thích về API. Bài [i18n theo component vs tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md) đề cập đến khía cạnh bảo trì của cùng sự đánh đổi này.

- [Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md)
- [i18n theo component vs tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md)

## Các ứng viên

![Hệ sinh thái thư viện i18n cho Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Thư viện       | Mô hình nội dung                                          | Kiểu của key                | Định dạng message                       | Kích thước thư viện (gzip) |
| :------------- | :-------------------------------------------------------- | :-------------------------- | :-------------------------------------- | :------------------------- |
| Paraglide      | Các hàm message được generate                             | Được generate               | Riêng                                   | 59.2 KB                    |
| `fluent-vue`   | File `.ftl` (Mozilla Fluent)                              | Không                       | Fluent                                  | 29.5 KB                    |
| `vue-i18n`     | Catalog tập trung theo locale, khối SFC `<i18n>` tùy chọn | Tùy chọn (generic schema)   | Riêng (số nhiều bằng dấu gạch đứng)     | 27.3 KB                    |
| `@nuxtjs/i18n` | Giống `vue-i18n`, cộng thêm routing và thẻ SEO            | Giống `vue-i18n`            | Giống `vue-i18n`                        | `vue-i18n` cộng với module |
| `@tolgee/vue`  | Tập trung, chỉnh sửa trong ngữ cảnh                       | Không                       | ICU                                     | 13.7 KB                    |
| `vue-intlayer` | `.content.ts` theo từng component                         | Được generate, bật mặc định | Intlayer (+ ICU, vue-i18n qua `format`) | 5.3 KB                     |

Kích thước thư viện là plugin cộng với composable trong một component rỗng, sau khi bundle và minify. Hãy đọc con số của Paraglide một cách thận trọng: code của nó được generate vào repo của bạn, nên ranh giới giữa thư viện và nội dung không giống như ở các thư viện khác.

Phiên bản: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. `@nuxtjs/i18n` không có trong benchmark.

### Một trang thực sự gửi đi những gì

Riêng kích thước thư viện không nói lên nhiều. Thứ người dùng tải về là thư viện cộng với nội dung của trang. Trong cùng lần chạy, ứng dụng không có i18n tải 43.4 KB JavaScript mỗi trang (gzip).

- **`vue-i18n`**: 65.3 KB mỗi trang với namespace theo route và dynamic loading, và 0% nội dung từ các trang hay locale khác. Không có namespace, 90% nội dung đã dịch trong bundle của một trang thuộc về các trang khác.
- **`@tolgee/vue`**: 60.8 KB với dynamic loading. Các locale khác giảm xuống 0%, các trang khác vẫn ở mức 90%.
- **`fluent-vue`**: 174.0 KB với cấu hình mặc định, mọi locale và mọi trang trong mỗi bundle, trang nặng nhất trong lần chạy.
- **Intlayer**: bản build dynamic cho kết quả giống hệt bản static, 141.4 KB với mọi trang và mọi locale được bundle, ở cả bốn phiên bản được thử nghiệm từ tháng 9. Benchmark chưa xác nhận việc tách theo route trên Vue, nên hãy tự đo trên ứng dụng của bạn.
- **Paraglide**: lần chạy chưa hoàn tất, không có số liệu theo trang.

Một số ứng dụng Vue chỉ chạy được một phần, điều này được [kết quả thô](https://github.com/intlayer-org/benchmark-i18n/tree/main) đánh dấu theo từng chỉ số.

- [Kết quả thô](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Hoạt động commit

Commit cho thấy lượng công sức được đầu tư vào mỗi dự án. Các monorepo tính cả mọi package mà chúng phát hành, nên hãy xem con số này là tín hiệu về mức độ hoạt động, không phải về chất lượng.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## Lượt tải npm

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

Lượt tải ưu ái các giải pháp lâu đời nhất, không phải các giải pháp tốt nhất. Một thư viện ra mắt từ nhiều năm trước vẫn được cài đặt bởi mọi dự án đã chọn nó khi đó, bởi mỗi lần chạy CI và bởi mọi package phụ thuộc vào nó. Con số này đo quán tính nhiều hơn là một lựa chọn mới. Các trợ lý AI cũng góp phần: chúng mặc định gợi ý `vue-i18n` vì nó chiếm phần lớn code mà chúng được huấn luyện.

## Đối chiếu câu trả lời của bạn với một thư viện

<AccordionGroup>
<Accordion header="Vite SPA, team nhỏ, ít locale">

`vue-i18n` ở chế độ Composition (`legacy: false`), với `@intlify/unplugin-vue-i18n` cho bản build runtime-only và các locale được lazy-load bằng `import()`. Các khối SFC `<i18n>` đặt message cạnh component, nhưng tooling trích xuất và TMS xung quanh chúng mỏng hơn so với catalog JSON, nên hãy sớm quyết định team sẽ dùng cách nào.

</Accordion>
<Accordion header="Bản dịch đến từ TMS hoặc agency giao ICU">

Cú pháp số nhiều của `vue-i18n` (`"no item | one item | {count} items"`) không phải ICU và không di động được. Một bản export từ TMS sẽ không tạo ra nó, và người dịch cần được báo trước. `vue-i18n` có thể đọc ICU qua một message compiler tùy chỉnh, Tolgee đọc nó một cách native, và Intlayer đọc strings ICU hoặc `vue-i18n` qua tùy chọn `format`. Hãy thống nhất định dạng trước khi catalog đầu tiên ra đời.

</Accordion>
<Accordion header="Ứng dụng lớn, nhiều route, ngân sách cho bundle hoặc SSR payload">

Hãy lên kế hoạch cho nội dung theo phạm vi và dynamic loading ngay từ đầu. `vue-i18n` đạt 0% rò rỉ trong benchmark, nhưng chỉ khi có namespace theo route mà bạn tự cấu hình bằng tay, và không có gì bắt buộc chúng: một component dùng chung import một namespace toàn cục sẽ lặng lẽ phá vỡ việc tách. Intlayer khai báo nội dung theo từng component để một route chỉ import các dictionary mà nó dùng, dù benchmark Vue chưa xác nhận điều đó. Paraglide dựa vào tree-shaking các hàm được generate và không có tải theo locale.

</Accordion>
<Accordion header="Type safety là yêu cầu bắt buộc">

`vue-i18n` có thể được định kiểu bằng cách truyền một generic schema vào `createI18n`. Cách này hoạt động, và hỏng ngay khi các catalog được lazy load, vì schema mô tả những message có thể chưa có mặt. Nếu bạn không muốn bảo trì điều đó, hãy chọn một thư viện có kiểu được generate từ nội dung: Paraglide hoặc Intlayer. Bài [phát hiện bản dịch bị thiếu](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/detecting_missing_translations.md) so sánh những gì mỗi thư viện phát hiện được lúc build.

- [Phát hiện bản dịch bị thiếu](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/detecting_missing_translations.md)

</Accordion>
<Accordion header="Nội dung không chỉ là nhãn UI">

Các trang markdown, câu có một `<RouterLink>` ở giữa, component theo từng locale. `vue-i18n` có `<i18n-t>` cho interpolation component, hoạt động được nhưng dài dòng. Các content node của Intlayer chấp nhận trực tiếp markdown, HTML và object lồng nhau, phù hợp hơn khi ứng dụng có nhiều nội dung.

</Accordion>
<Accordion header="Bản dịch sẽ do AI tạo ra">

Khi đó, JSON tập trung không còn bên sử dụng nào để biện minh cho nó. Nội dung đặt cạnh component cùng một CLI điền các locale còn thiếu là con đường ngắn hơn. Lệnh `fill` của Intlayer chạy với API key của riêng bạn (OpenAI, Anthropic, Mistral, Gemini) và chỉ dịch lại những gì đã thay đổi.

</Accordion>
</AccordionGroup>

## Nuxt i18n: @nuxtjs/i18n bổ sung những gì

`@nuxtjs/i18n` là `vue-i18n` cộng với những gì một site Nuxt cần xung quanh nó:

- Route đã bản địa hóa: một chiến lược routing (`prefix`, `prefix_except_default`, `prefix_and_default` hoặc `no_prefix`) và các helper như `useLocalePath`, `useSwitchLocalePath` và `<NuxtLinkLocale>`.
- Phát hiện ngôn ngữ từ trình duyệt, lưu vào cookie.
- Thẻ SEO: `useLocaleHead` xuất ra các link `hreflang`, `og:locale` và `<html lang>`.
- File locale được tải theo từng locale thay vì tải tất cả lúc khởi động.

Chỉ riêng điều đó đã đủ để dùng module này cho một site nội dung có vài trang. Nó có chung giới hạn với `vue-i18n`: một catalog bao trùm cả một locale, nên khi vượt quá khoảng mười trang, SSR payload mang theo nội dung của mọi route. Tách nó ra nghĩa là tự cấu hình message theo từng route bằng tay, hoặc chuyển sang nội dung theo phạm vi.

Để giữ API của `@nuxtjs/i18n` trong khi Intlayer cung cấp nội dung, [compat adapter `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/nuxtjs-i18n.md) mô phỏng các composable routing của nó. [Hướng dẫn Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nuxt.md) trình bày cách cài đặt từ đầu.

- [Compat adapter `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/nuxtjs-i18n.md)
- [Hướng dẫn Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nuxt.md)

## Hạn chế của từng thư viện

- **`vue-i18n`**: runtime nặng, định dạng số nhiều riêng, kiểu là tùy chọn và dễ vỡ khi lazy loading, mặc định không giới hạn phạm vi theo route, các key chết tích tụ âm thầm. Để `legacy: true` trong một ứng dụng Vue 3 sẽ giữ lại lớp tương thích Vue 2 và mất kiểu của `useI18n()`.
- **`fluent-vue`**: cú pháp message dễ chịu, không có kiểu cho key, và cấu hình Vite mặc định bundle mọi ngôn ngữ vào mọi trang.
- **`@tolgee/vue`**: không có kiểu cho key, và chỉnh sửa trong ngữ cảnh là lý do chính để chọn nó.
- **Paraglide**: file được generate được commit vào repo, regenerate trước mỗi lần push, và locale được phân giải ở mỗi lần gọi message thay vì đọc từ một reactive store. Dự án gia nhập General Translation vào tháng 11 năm 2026.
- **Intlayer**: bắt buộc có build plugin, hệ sinh thái nhỏ hơn, cú pháp native không phải ICU (ICU đi qua tùy chọn `format` hoặc các compat adapter), việc tách theo route chưa được benchmark Vue xác nhận, và nội dung được phân tán khắp codebase theo thiết kế, nên việc export một JSON duy nhất cho người dịch cần thêm tooling.

## Code của từng lựa chọn trông như thế nào

Cùng một component, phần tóm tắt giỏ hàng với một tiêu đề và một số nhiều, được viết bằng từng ứng viên. Phần đáng chú ý không phải là template, mà là nội dung nằm ở đâu và `vue-tsc` biết gì về nó.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Tiếng Anh">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="Tiếng Pháp">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="Tiếng Tây Ban Nha">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

Số nhiều phân tách bằng dấu gạch đứng là định dạng riêng của vue-i18n, không phải ICU, và `{count}` là một named interpolation. Template cũng có thể gọi `$t` toàn cục. `t` chấp nhận mọi string trừ khi bạn truyền một generic schema cho message vào `createI18n`.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="Tiếng Anh">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="Tiếng Pháp">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="Tiếng Tây Ban Nha">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

Cú pháp của Fluent xử lý tốt số nhiều và các biến thể ngữ pháp. Id của message là các string không có kiểu, và plugin Vite bundle mọi locale vào mọi trang.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Tiếng Anh">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Tiếng Pháp">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="Tiếng Tây Ban Nha">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

Mỗi message là một hàm có kiểu được generate, nên một key bị thiếu là một lỗi import. Thư mục `paraglide/` được generate vào repo của bạn và được regenerate ở mỗi thay đổi.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      vi: "Giỏ hàng của bạn",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      vi: plural({ one: "{{count}} sản phẩm", other: "{{count}} sản phẩm" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

Mọi locale nằm trong một file cạnh component. Kiểu được generate lúc build, nên `title` có autocomplete và một lỗi gõ sai sẽ làm `vue-tsc` báo lỗi. `<title />` render một node mà visual editor có thể nhắm tới; `{{ items(props.count) }}` cho ra string thuần.

  </Tab>
</Tabs>

Đã dùng `vue-i18n`? [Compat adapter `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/vue-i18n.md) tạo alias cho package ở cấp bundler, nên `useI18n()`, `$t`, số nhiều bằng dấu gạch đứng và `v-t` vẫn hoạt động trong khi Intlayer cung cấp nội dung. [Hướng dẫn migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_vue-i18n_to_intlayer.md) trình bày cách rời bỏ adapter về sau, và có một [hướng dẫn riêng cho Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_nuxtjs_i18n_to_intlayer.md).

- [Compat adapter `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/vue-i18n.md)
- [Hướng dẫn migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_vue-i18n_to_intlayer.md)
- [Hướng dẫn riêng cho Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_nuxtjs_i18n_to_intlayer.md)

## Trước khi bạn quyết định

Một bảng tính năng cho bạn biết thư viện làm được gì hôm nay. Những điểm sau cho bạn biết sống chung với nó sẽ như thế nào.

**Kiểm tra mức độ hoạt động của repository.**

Số commit, thời gian phản hồi issue, và bản minor gần nhất có được phát hành trong năm nay hay không. Một thiết kế tốt mà không có maintainer là một cuộc migration đang chờ sẵn.

![Bảng xếp hạng các thư viện i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Hỏi xem ai trả tiền cho maintainer, và họ bán gì.**

Một số thư viện i18n cho Vue gắn với một công ty bán dịch vụ quản lý bản dịch:

- `vue-i18n`: Crowdin là nhà tài trợ GitHub cho maintainer của nó.
- `@tolgee/vue`: thư viện là cửa ngõ vào nền tảng riêng của Tolgee.
- Paraglide: gia nhập General Translation ngày 16 tháng 11 năm 2026, và README của nó giờ khuyến nghị GT để dịch các file message.

Maintainer cần nguồn tài chính, và tài trợ là cách hầu hết các dự án open source tồn tại. Dù vậy, nó vẫn định hình roadmap: một công ty tính phí theo từng từ được host hay được xử lý có ít lý do để biến việc dịch thành miễn phí bên trong toolchain của bạn. Intlayer không tính phí theo từ. `intlayer fill` gọi model bằng key của riêng bạn, và [CMS tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md) không giới hạn số chỗ ngồi, số từ hay số dự án.

- [CMS tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

**Thư viện đã sẵn sàng cho AI agent chưa?**

Agent vẫn gặp khó khăn với i18n: chúng quên locale, tự bịa key và trộn lẫn các cú pháp message. Thư viện có cung cấp [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md) hoặc một [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md) để agent có thể liệt kê, điền và kiểm tra nội dung không? Và việc tải nội dung có được tối ưu mặc định không, hay ai đó phải rà soát namespace và lazy import mỗi quý?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)

**Phát hiện nội dung không dùng đến.**

Catalog chỉ phình ra. Bước build của Intlayer loại bỏ các field không dùng đến và ghi log chúng (`build.purge`). Paraglide đạt được điều đó nhờ kiến trúc, vì một hàm message không được gọi sẽ bị tree-shake. Mọi thư viện khác để việc dọn dẹp cho bạn.

**Trải nghiệm developer.**

Hãy tìm một [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md) hoặc [extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md) hiển thị bản dịch khi hover, một [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md) để điền và kiểm tra nội dung, một [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) trích xuất các strings viết cứng, và một cách để người không phải developer chỉnh sửa nội dung ([visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) hoặc [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)) mà không cần pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)
- [Visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

## Câu hỏi thường gặp

<FAQ>

<Question title="vue-i18n có còn là lựa chọn mặc định đúng đắn vào năm 2027 không?">

Với hầu hết các ứng dụng Vue, có. Hệ sinh thái lớn nhất, tài liệu đầy đủ, và các chi phí đều dự đoán được: runtime nặng, định dạng số nhiều riêng, và việc giới hạn phạm vi theo route mà bạn phải tự xây dựng và duy trì.

</Question>

<Question title="Phiên bản vue-i18n nào hoạt động với Vue 3?">

Phiên bản 9 trở lên nhắm đến Vue 3, phiên bản 8 dành cho Vue 2. Trên Vue 3, hãy dùng Composition API (`legacy: false`) và `useI18n()` trong `<script setup>`.

</Question>

<Question title="Nên dùng @nuxtjs/i18n hay tự cấu hình vue-i18n trong Nuxt?">

Hãy dùng module, trừ khi routing của bạn khác thường hoặc ứng dụng có ít trang. Tự cấu hình nghĩa là tự xây dựng lại route theo locale, middleware, `hreflang` và sitemap, và những thứ này rắc rối hơn vẻ ngoài.

</Question>

<Question title="Tôi có cần một thư viện dựa trên compiler không?">

Chỉ khi kích thước bundle, SSR payload, kiểu được generate hoặc kiểm tra key bị thiếu lúc build là yêu cầu thực sự. Bài [compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md) giải thích compiler mang lại gì và có thể sai ở đâu.

- [Compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Lựa chọn thư viện có ảnh hưởng đến SEO không?">

Gián tiếp. Crawler quan tâm đến routing, `hreflang`, `<html lang>` và việc văn bản có nằm trong HTML được render ở server hay không. Xem [hướng dẫn hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/hreflang_guide_multilingual_seo.md).

- [Hướng dẫn hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Tìm hiểu thêm

- [Benchmark i18n cho Vue: kích thước bundle, rò rỉ và thời gian chuyển locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md)
- [vue-i18n vs Intlayer, từng tính năng một](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/vue-i18n_vs_intlayer.md)
- [vue-i18n đã lỗi thời chưa?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/is_vue-i18n_outdated.md)
- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)
- [Compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md)
- [i18n theo component vs tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md)
- [Cài đặt i18n trong ứng dụng Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+vue.md)
- [Ứng dụng Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nuxt.md)

Hướng dẫn tương tự cho

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_solid_i18n_library.md)
