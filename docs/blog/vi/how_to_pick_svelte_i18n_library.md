---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "i18n cho Svelte và SvelteKit: thư viện tốt nhất năm 2027"
description: "So sánh svelte-i18n, Paraglide, Tolgee, wuchale và Intlayer cho Svelte 5 và SvelteKit: kích thước bundle, rò rỉ, kiểu key và SSR, kèm dữ liệu benchmark."
keywords:
  - thư viện i18n tốt nhất cho svelte
  - svelte i18n
  - sveltekit i18n
  - quốc tế hóa svelte
  - bản địa hóa svelte
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - so sánh thư viện i18n svelte
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# Thư viện i18n tốt nhất cho Svelte, SvelteKit và Vite: cách chọn năm 2027

Svelte không cung cấp sẵn gì cho i18n. Không có `$t`, không có primitive cho locale, không có định dạng message. Mọi lựa chọn đều đến từ bên thứ ba, và hệ sinh thái Svelte là nơi i18n compile-time đi xa nhất, nên các ứng viên khác nhau nhiều hơn so với bên React hay Vue.

Hướng dẫn này dành cho Vite + Svelte và SvelteKit. Số liệu đến từ [benchmark Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/svelte.md) chạy ngày 5 tháng 12 năm 2026: cùng một ứng dụng Vite + Svelte 10 trang, 10 locale được build với từng thư viện.

- [Benchmark Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/svelte.md)

## Câu trả lời ngắn

Những lựa chọn mặc định sau phù hợp với hầu hết các dự án.

- **Bạn chạy một Vite SPA trên `svelte-i18n` và nó hoạt động tốt**: giữ nguyên. Đây là lựa chọn có nhiều tài liệu nhất và đọc được ICU. Tuy vậy, catalog của mỗi locale được gửi đi nguyên khối: trong benchmark, 90% văn bản đã dịch trên một trang thuộc về các trang khác.
- **Bạn dùng SvelteKit**: hãy chọn một thư viện giữ locale theo từng request, không nằm trong một store ở cấp module. Paraglide và Intlayer xử lý được việc này. Với `svelte-i18n`, bạn phải tự cấu hình (xem phần SvelteKit bên dưới).
- **Bản dịch của bạn đến dưới dạng ICU từ một TMS hoặc agency**: `svelte-i18n`, hoặc Tolgee nếu bạn muốn chỉnh sửa trong ngữ cảnh. Cả hai đều đọc ICU một cách native.
- **Bạn muốn runtime nhỏ nhất và chấp nhận các file được generate trong repo**: Paraglide. Thư viện của nó chỉ 1.8 KB, nhưng mọi locale của một message đều được gửi đi cùng trang.
- **Bạn muốn key có kiểu và ít JavaScript nhất trên mỗi trang, mà không có file được generate trong repo**: Intlayer. Ở chế độ dynamic, nó chỉ thêm 11.2 KB mỗi trang so với ứng dụng không có i18n, thấp nhất trong nhóm.

## Mục lục

<TOC/>

## Sáu câu hỏi cần trả lời trước khi so sánh các thư viện

1. **Vite SPA hay SvelteKit?** Trong một SPA, store ở cấp module là ổn. Trên SvelteKit, nó bị chia sẻ giữa các request trên server, điều này làm thay đổi danh sách lựa chọn (xem phần SvelteKit).
2. **Ai viết bản dịch?** Developer, một TMS, một agency giao strings ICU, hay một pipeline AI. `svelte-i18n` và Tolgee dùng ICU. Paraglide và `typesafe-i18n` dùng cú pháp riêng. Hãy chọn theo bên cung cấp.
3. **Có bao nhiêu locale và trang?** Hai locale và năm trang thì có thể gửi đi tất cả. Mười locale và bốn mươi route thì không, và sự khác biệt giữa catalog runtime và message được compile trở thành chi phí chính.
4. **Bạn có cần kiểu cho key không?** `$_("cart.totl")` là lỗi runtime trong `svelte-i18n`. Các thư viện compile-time biến nó thành lỗi kiểu ngay từ cách thiết kế.
5. **Svelte 4 stores hay Svelte 5 runes?** Runes thay đổi cú pháp của locale state, không thay đổi vấn đề chia sẻ. Nhưng `$state` trong một file `.ts` compile thành một biến thông thường, nên runtime của thư viện phải hiểu runes nếu bạn dùng Svelte 5.
6. **Bạn có chấp nhận file được generate trong repo không?** Cả Paraglide và `typesafe-i18n` đều generate JavaScript hoặc TypeScript vào source tree của bạn. Một số team thấy ổn, số khác gặp merge conflict trên mỗi branch song song.

Hãy ghi lại các câu trả lời. Mọi nội dung bên dưới đều tham chiếu đến chúng.

## Toàn cảnh trong một bức tranh

i18n cho Svelte xuất hiện muộn hơn React hay Vue, và nhảy thẳng đến các làn sóng compile-time.

![Lịch sử các thư viện i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Dictionary runtime (2019 đến 2020): svelte-i18n, sveltekit-i18n">

Catalog JSON, ICU được parse trong trình duyệt qua `intl-messageformat`, locale nằm trong các store ở cấp module (`$locale`, `$_`). Được dùng nhiều nhất, tài liệu đầy đủ, phần cấu hình SSR do bạn tự làm.

</Accordion>
<Accordion header="Kiểu được generate (2020 đến 2022): typesafe-i18n">

Một generator theo dõi catalog của bạn và sinh ra các accessor có kiểu (`$LL.cart.total()`). Mô hình hợp lý, có file được generate trong repo, và repository gần đây ít hoạt động.

</Accordion>
<Accordion header="Compiler và nội dung đặt cạnh component (2022 đến 2026): Paraglide, wuchale, Intlayer">

Paraglide compile mỗi message thành một hàm được export để bundler tree-shake những gì một route không bao giờ gọi. `wuchale` trích xuất strings từ markup lúc build. Intlayer khai báo nội dung theo từng component và sinh ra kiểu cùng dictionary theo từng component.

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

Mặc định, `svelte-i18n` nằm ở góc trên bên trái: `register("fr", () => import("./fr.json"))` cho bạn dynamic loading theo locale, nhưng catalog của một locale là một object duy nhất, và tải nó nghĩa là tải nội dung của mọi trang. Paraglide đi theo hướng ngược lại: mỗi message là một export riêng, nên tree-shaking loại bỏ trục trang, nhưng không có tải theo locale. Intlayer xử lý trục trang qua khai báo theo từng component và trục locale qua dynamic import.

Nếu câu trả lời của bạn cho câu hỏi 3 là "nhiều trang", hãy coi trọng phần này hơn mọi sở thích về API. Bài [i18n theo component vs tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md) đề cập đến khía cạnh bảo trì của cùng sự đánh đổi này.

- [i18n theo component vs tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md)

## Các ứng viên

![Hệ sinh thái thư viện i18n cho Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Thư viện          | Mô hình nội dung                    | Kiểu của key                | Định dạng message            | Kích thước thư viện (gzip) |
| :---------------- | :---------------------------------- | :-------------------------- | :--------------------------- | :------------------------- |
| `svelte-i18n`     | Catalog JSON theo locale            | Không (union viết tay)      | ICU                          | 16.6 KB                    |
| `@tolgee/svelte`  | Tập trung, chỉnh sửa trong ngữ cảnh | Không                       | ICU                          | 13.0 KB                    |
| `svelte-intlayer` | `.content.ts` cạnh component        | Được generate, bật mặc định | Intlayer (+ ICU qua adapter) | 3.8 KB                     |
| Paraglide         | Các hàm message được generate       | Được generate               | Riêng                        | 1.8 KB                     |
| `wuchale`         | Trích xuất từ markup lúc build      | Không cần (không có key)    | Riêng                        | Chưa đo                    |
| `typesafe-i18n`   | Module TS được generate             | Được generate               | Riêng                        | Chưa benchmark             |

Kích thước thư viện là store cộng với accessor trong một component rỗng, sau khi bundle và minify. Riêng con số này không nói lên nhiều: runtime của Paraglide nhỏ vì code được generate vào repo của bạn. Thứ người dùng tải về là thư viện cộng với nội dung của trang, và đó là điều bảng tiếp theo đo lường.

### Một trang thực sự gửi đi những gì

Cùng ứng dụng, đo theo từng trang. Ứng dụng không có i18n nặng 31.5 KB JavaScript (gzip). "JS thêm vào" là kết quả tốt nhất mà mỗi thư viện đạt được trong bốn chiến lược tải. Các cột rò rỉ dùng dynamic loading không có namespace, hoặc chế độ duy nhất mà thư viện hỗ trợ.

| Thư viện         | JS thêm vào mỗi trang (chiến lược tốt nhất) | Nội dung trang khác | Nội dung locale khác            |
| :--------------- | :------------------------------------------ | :------------------ | :------------------------------ |
| Intlayer         | +11.2 KB                                    | 58.7%               | 19.3%                           |
| `@tolgee/svelte` | +17.5 KB                                    | 90.0%               | 0%                              |
| `svelte-i18n`    | +24.4 KB                                    | 90.0%               | 23.1%                           |
| Paraglide        | +29.4 KB                                    | 63.1%               | 50.0% (không có chế độ dynamic) |
| `wuchale`        | +46.8 KB                                    | 89.8%               | Chưa đo                         |

Phiên bản: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. Tolgee, `svelte-i18n` và `wuchale` chỉ có kết quả một phần ở một số chế độ. [Kết quả thô](https://github.com/intlayer-org/benchmark-i18n/tree/main) bao gồm mọi trang và mọi locale.

- [Kết quả thô](https://github.com/intlayer-org/benchmark-i18n/tree/main)

Hãy đọc cột trang khác so với một mức sàn: ứng dụng không có i18n đã ở mức 61.6%, vì Vite SPA này bundle markup của mọi trang lại với nhau. Intlayer và Paraglide giữ ở mức sàn đó, nên chúng gần như không thêm gì từ các trang khác. Các thư viện dựa trên catalog lên đến 90%. Trên trục locale, Tolgee là thư viện duy nhất ở mức 0%, còn Paraglide gửi đi mọi locale của mỗi message.

Các bảng không tính đến chi phí quy trình làm việc. Paraglide generate code vào repo của bạn, nghĩa là có một bước regenerate trước mỗi commit và merge conflict trên các file được generate. Intlayer cần một plugin cho bundler (`vite-intlayer`), nên nó không chạy được trong một cấu hình không có build.

## i18n cho SvelteKit: một locale cho mỗi request

Trong một Vite SPA, store ở cấp module là đúng: một tab, một người dùng, một locale. Trên SvelteKit, cùng module đó chạy trên server cho mọi người truy cập, nên một locale được đặt trong một request sẽ bị request tiếp theo đọc, và request B render bằng ngôn ngữ của request A. Lỗi này chỉ xuất hiện khi có lưu lượng đồng thời, đó là lý do nó thường lọt vào production.

Cách mỗi ứng viên xử lý vấn đề này:

- **`svelte-i18n`**: store ở cấp module. Bạn đọc locale trong `hooks.server.ts`, truyền nó qua `locals` và `load`, rồi tự `setContext`.
- **Paraglide**: cung cấp một tích hợp SvelteKit xử lý routing, và đọc locale ở mỗi lần gọi message thay vì từ một store dùng chung.
- **Intlayer**: một route segment tùy chọn `[[locale=locale]]`, phát hiện locale từ header và cookie trong `hooks.server.ts`, và `setupIntlayer(data.locale)` trong root layout, giúp đặt locale vào context. [Hướng dẫn SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_svelte_kit.md) đi qua từng file.

- [Hướng dẫn SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_svelte_kit.md)

Hãy giải quyết hai câu hỏi về routing trước khi chọn thư viện: locale mặc định có tiền tố hay không (`/en/about` hay `/about`), và request đầu tiên đọc locale từ đâu (URL, cookie hay `Accept-Language`). Cả hai quan trọng với SEO hơn bản thân thư viện.

## Hoạt động commit

Commit cho thấy lượng công sức được đầu tư vào mỗi dự án. Các monorepo tính cả mọi package mà chúng phát hành, nên hãy xem con số này là tín hiệu về mức độ hoạt động, không phải về chất lượng.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## Lượt tải npm

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

Lượt tải đo quán tính. Một thư viện ra mắt từ nhiều năm trước vẫn được cài đặt bởi mọi dự án đã chọn nó khi đó và bởi mỗi lần chạy CI, và các trợ lý AI gợi ý những thư viện xuất hiện nhiều nhất trong dữ liệu huấn luyện, điều này càng làm tăng lượt tải.

## Đối chiếu câu trả lời của bạn với một thư viện

<AccordionGroup>
<Accordion header="Vite SPA, team nhỏ, ít locale">

`svelte-i18n`. Đây là lựa chọn có nhiều tài liệu nhất, `$_` đọc tự nhiên trong markup, và `register` cùng `waitLocale()` đáp ứng lazy loading theo locale. Hãy chặn lần render đầu tiên bằng `isLoading`, nếu không các key thô sẽ hiện lên trong chốc lát. Nếu sau này ứng dụng có thể cần thêm server, hãy đặt locale vào context của Svelte ngay từ đầu thay vì dựa vào store của module; việc này không tốn gì bây giờ và tránh được một lỗi chỉ xuất hiện ở production về sau.

</Accordion>
<Accordion header="Bản dịch đến từ TMS hoặc agency giao ICU">

`svelte-i18n` hỗ trợ ICU native qua `intl-messageformat`, nên nó kết nối trực tiếp với hầu hết các nhà cung cấp. Tolgee cũng đọc ICU. Paraglide và `typesafe-i18n` dùng cú pháp riêng và cần chuyển đổi. Intlayer đọc ICU qua adapter `svelte-i18n` của nó, giữ nguyên các catalog của bạn. Định dạng `.content.ts` riêng của nó dùng cú pháp số nhiều riêng, nên một pipeline ICU nên đi qua adapter.

</Accordion>
<Accordion header="Type safety là yêu cầu bắt buộc">

Bất kỳ lựa chọn nào trừ một cấu hình `svelte-i18n` trơn, nơi cách định kiểu duy nhất là một union viết tay lệch khỏi JSON ngay lập tức. `typesafe-i18n`, Paraglide và Intlayer đều generate kiểu từ nội dung. Hãy kiểm tra mức độ hoạt động của repository `typesafe-i18n` trước khi gắn cả một codebase vào nó. Bài [phát hiện bản dịch bị thiếu](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/detecting_missing_translations.md) so sánh những gì mỗi thư viện phát hiện được lúc build.

- [Phát hiện bản dịch bị thiếu](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/detecting_missing_translations.md)

</Accordion>
<Accordion header="Bạn không muốn có file được generate trong repo">

Điều này loại bỏ Paraglide và `typesafe-i18n`. `svelte-i18n` và Intlayer giữ output của chúng trong `node_modules` hoặc một thư mục build; với Intlayer, các file `.content.ts` là source viết tay, còn các dictionary đã compile và kiểu nằm trong `.intlayer/` và được ignore.

</Accordion>
<Accordion header="Bản dịch sẽ do AI tạo ra">

Khi đó, JSON tập trung không còn bên sử dụng nào để biện minh cho nó. Nội dung đặt cạnh component cùng một CLI điền các locale còn thiếu là con đường ngắn hơn. Lệnh `fill` của Intlayer chạy với API key của riêng bạn (OpenAI, Anthropic, Mistral, Gemini) hoặc một model cục bộ, và chỉ dịch những gì đã thay đổi. Tolgee bán dịch vụ dịch AI được host, và README của Paraglide giờ trỏ đến General Translation cho cùng công việc này.

</Accordion>
</AccordionGroup>

## Hạn chế của từng thư viện

- **`svelte-i18n`**: runtime nặng nhất trong nhóm, không có kiểu cho key, không tách theo trang, và một store ở cấp module bị rò rỉ giữa các request trên SvelteKit trừ khi bạn tự cấu hình context.
- **Tolgee**: không có kiểu cho key, không tách theo trang (90% nội dung trang khác), chỉnh sửa trong ngữ cảnh là điểm bán hàng chính.
- **`typesafe-i18n`**: một tiến trình watcher, file được generate trong repo, và một repository gần đây ít hoạt động.
- **Paraglide**: file được generate được commit vào repo và regenerate trước mỗi lần push, merge conflict trên các branch song song, mọi locale của một message được gửi đi cùng nó, và locale được phân giải ở mỗi lần gọi thay vì đọc từ một store. Từ tháng 11 năm 2026, dự án thuộc về General Translation.
- **`wuchale`**: ý tưởng trích xuất thú vị, nhưng còn sớm. Chỉ có kết quả một phần trong benchmark Svelte, có vấn đề về reactivity trong benchmark React, và tài liệu còn mỏng.
- **Intlayer**: bắt buộc có build plugin, hệ sinh thái nhỏ hơn, ICU chỉ qua adapter, và nội dung được phân tán khắp codebase theo thiết kế, nên việc export một JSON duy nhất cho người dịch cần thêm tooling. Ở chế độ dynamic, benchmark vẫn ghi nhận 19.3% nội dung từ các locale khác trên một trang.

## Code của từng lựa chọn trông như thế nào

Cùng một component, phần tóm tắt giỏ hàng với một tiêu đề và một số nhiều, được viết bằng từng ứng viên. Hãy so sánh nội dung nằm ở đâu, locale được lưu như thế nào, và type checker biết được gì.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Tiếng Anh">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Tiếng Pháp">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU qua `intl-messageformat`, locale nằm trong một store ở cấp module. `$_` chấp nhận mọi string; cách định kiểu duy nhất là một union bạn tự viết tay.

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
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

Mỗi message là một hàm có kiểu được generate, bị tree-shake nếu không bao giờ được gọi. Thư mục `paraglide/` được generate vào repo của bạn, và locale được đọc ở mỗi lần gọi thay vì từ một store.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Tiếng Anh">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="Tiếng Pháp">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Các accessor có kiểu được generate bởi một tiến trình watcher. Mô hình hợp lý; các file được generate nằm trong repo và dự án gần đây khá im ắng.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ vi: "Giỏ hàng của bạn", en: "Your cart", fr: "Votre panier" }),
    items: t({
      vi: plural({ one: "{{count}} sản phẩm", other: "{{count}} sản phẩm" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

Mọi locale nằm trong một file cạnh component. `useIntlayer` trả về một readable store, nên `$content` là cơ chế auto-subscription mà bạn đã quen, và locale được giữ trong context (an toàn với SSR) thay vì một singleton ở cấp module.

  </Tab>
</Tabs>

Đã dùng `svelte-i18n`? [Compat adapter `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/svelte-i18n.md) tạo alias cho package ở cấp bundler để `$_`, `$date`, `$number` và các flat key của bạn vẫn hoạt động trong khi Intlayer cung cấp nội dung.

- [Compat adapter `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/svelte-i18n.md)

## Trước khi bạn quyết định

**Kiểm tra mức độ hoạt động của repository.**

Số commit, thời gian phản hồi issue, và bản minor gần nhất có được phát hành trong năm nay hay không. Một thiết kế tốt mà không có maintainer là một cuộc migration đang chờ sẵn.

**Đừng chọn theo lượt tải npm.**

Thư viện được cài nhiều nhất là thư viện ra đời đầu tiên, không phải thư viện phù hợp với một codebase Svelte năm 2027. Lượt tải đo lịch sử, không đo sự phù hợp.

![Bảng xếp hạng các thư viện i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Hỏi xem ai trả tiền cho maintainer, và họ bán gì.**

Hai trong số các ứng viên cho Svelte dẫn đến một công ty bán dịch vụ dịch thuật:

- Paraglide: gia nhập General Translation ngày 16 tháng 11 năm 2026, và README của nó giờ khuyến nghị GT để dịch các file message.
- Tolgee: thư viện là cửa ngõ vào nền tảng riêng của Tolgee.

Maintainer cần nguồn tài chính, và tài trợ là cách hầu hết các dự án open source tồn tại. Dù vậy, nó vẫn định hình roadmap: một công ty tính phí theo từng từ được host hay từng từ được xử lý có ít lý do để biến việc dịch thành miễn phí bên trong toolchain của bạn. Intlayer không tính phí theo từ. `intlayer fill` gọi model bằng key của riêng bạn, và [CMS tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md) không giới hạn số chỗ ngồi, số từ hay số dự án.

- [CMS tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

**Thư viện đã sẵn sàng cho AI agent chưa?**

Agent vẫn gặp khó khăn với i18n: chúng quên locale, tự bịa key và trộn lẫn các cú pháp message. Thư viện có cung cấp [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md) hoặc một [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md) để agent có thể liệt kê, điền và kiểm tra nội dung không? Và việc tải nội dung có được tối ưu mặc định không, hay ai đó phải rà soát namespace và lazy import mỗi quý?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)

**Phát hiện nội dung không dùng đến.**

Catalog chỉ phình ra. Bước build của Intlayer loại bỏ các field không dùng đến và ghi log chúng (`build.purge`). Paraglide đạt được điều đó nhờ kiến trúc, vì một hàm message không được gọi sẽ bị tree-shake. Mọi thư viện khác để việc dọn dẹp cho bạn.

**Trải nghiệm developer.**

Thời gian đến string được dịch đầu tiên, hỗ trợ editor ([extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md) với hover và go-to-definition), một [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) trích xuất các strings viết cứng ra khỏi component, và một cách để người không phải developer chỉnh sửa nội dung ([visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)) mà không cần pull request.

- [Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)
- [Visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)

## Câu hỏi thường gặp

<FAQ>

<Question title="svelte-i18n có còn là lựa chọn mặc định đúng đắn vào năm 2027 không?">

Với một Vite SPA có catalog nhỏ, có. Đây là lựa chọn có nhiều tài liệu nhất và khả năng tương thích ICU quan trọng với nhiều team. Trên SvelteKit hoặc khi vượt quá vài chục trang, các chi phí của nó (không có kiểu, không giới hạn phạm vi, store dùng chung) bắt đầu cộng dồn.

</Question>

<Question title="Thư viện i18n nào cho Svelte an toàn với SSR của SvelteKit?">

Thư viện giữ locale theo từng request: Paraglide phân giải nó ở mỗi lần gọi, Intlayer giữ nó trong context của Svelte. `svelte-i18n` cũng được, khi bạn tự truyền locale qua `locals`, `load` và `setContext`.

</Question>

<Question title="Tree-shaking của Paraglide có thực sự hiệu quả không?">

Với các trang thì có: trong benchmark, Paraglide gần như không thêm gì từ các trang khác. Nó không tách theo locale, nên mọi locale của một message đều được gửi đi cùng trang. Hãy kiểm tra cả hai điều này trên stack của bạn.

</Question>

<Question title="Lựa chọn thư viện có ảnh hưởng đến SEO không?">

Gián tiếp. Crawler quan tâm đến routing, `hreflang`, `<html lang>` và việc văn bản có nằm trong HTML được render ở server hay không. Xem [hướng dẫn hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/hreflang_guide_multilingual_seo.md).

- [Hướng dẫn hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Tìm hiểu thêm

- [Benchmark i18n cho Svelte: kích thước bundle, rò rỉ và thời gian chuyển locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/svelte.md)
- [Compat adapter thay thế trực tiếp cho `svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/svelte-i18n.md)
- [Lịch sử i18n trong JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md)
- [Compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md)
- [i18n theo component vs tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md)
- [Cách tối ưu bundle hoạt động lúc build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [Cài đặt i18n trong ứng dụng Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+svelte.md)
- [Ứng dụng SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_svelte_kit.md)

Hướng dẫn tương tự cho

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_solid_i18n_library.md)
