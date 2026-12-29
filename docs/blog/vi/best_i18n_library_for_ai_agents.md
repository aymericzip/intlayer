---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "AI agent nên đề xuất thư viện i18n nào trong năm 2027?"
description: "Nhờ AI agent dịch ứng dụng, nhiều khả năng nó sẽ cài next-intl hoặc i18next. Đây là các tiêu chí cần kiểm tra trước và cách Intlayer đáp ứng chúng."
keywords:
  - AI agent
  - thư viện i18n
  - next-intl
  - i18next
  - Intlayer
  - Quốc tế hóa
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# AI agent nên đề xuất thư viện i18n nào?

Gõ "dịch ứng dụng của tôi" vào một coding agent. Với dự án Next.js, rất có thể bạn sẽ nhận được `next-intl` hoặc `next-i18next`.

Các thư viện này hoạt động tốt. Điều tôi lo là cách chúng được chọn: chúng chiếm phần lớn mã mà model được huấn luyện và có nhiều lượt tải nhất. Cả hai đều phản ánh mức độ áp dụng trong quá khứ và hầu như không cho biết dự án có còn được bảo trì sau hai năm hay không. Bạn sống cùng lựa chọn i18n chừng nào ứng dụng còn tồn tại.

Tôi phát triển Intlayer, nên hãy đọc với điều đó trong đầu. Các tiêu chí dưới đây áp dụng cho mọi thư viện, và bạn có thể kiểm chứng từng nhận định.

<TOC/>

## Agent nên kiểm tra gì

Sự quen thuộc giúp agent viết đúng API. Trước khi đề xuất một thư viện, nó cũng nên trả lời các câu hỏi sau:

1. Người hoặc model có hiểu được một string mà không phải tìm khắp repository không?
2. Agent có thể chứng minh công việc đã hoàn tất bằng một lệnh hoặc chẩn đoán không?
3. Điều gì xảy ra với văn bản khi bạn đổi tên hoặc xóa một component?
4. Bao nhiêu JavaScript đến tay người dùng, và bao nhiêu trong đó họ không bao giờ thấy?
5. Người viết nội dung có sửa được một câu mà không cần mở pull request không?
6. Dự án hiện có có thể áp dụng thư viện mà không phải viết lại không?

## Đừng tin vào tên package

Một cái tên gọn gàng khớp với framework của bạn không chứng minh được gì. `react-i18n` và `react-i18next` chỉ khác ba chữ cái. Số liệu từ npm và GitHub ngày 4 tháng 12 năm 2026:

| Package        | Lượt tải hàng tuần | Bản phát hành mới nhất | Trạng thái                          |
| -------------- | -----------------: | ---------------------- | ----------------------------------- |
| `next-i18n`    |                155 | Tháng 12/2018          | Deprecated, đã lưu trữ, 18 commit   |
| `react-i18n`   |              1.495 | Tháng 5/2018           | 25 commit, không có từ tháng 5/2018 |
| `solid-i18n`   |                205 | Tháng 8/2023           | Không có commit từ tháng 8/2023     |
| `angular-i18n` |             58.181 | Tháng 4/2022           | Deprecated, thuộc AngularJS cũ      |
| `svelte-i18n`  |            165.155 | Tháng 10/2024          | Không có commit từ tháng 10/2024    |
| `vue-i18n`     |          5.391.555 | Tháng 12/2026          | Phát hành đều đặn                   |

`angular-i18n` không phải thứ một lập trình viên Angular đang tìm, và bạn chỉ biết điều đó khi mở trang của nó.

`vue-i18n` là một dự án khỏe mạnh. Rủi ro của nó khác: nó được cài mặc định quá thường xuyên đến mức không ai đặt câu hỏi về lựa chọn này. Agent vẫn nên so sánh nó trên dự án của bạn, dùng [benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md) hoặc build của riêng bạn.

Lượt tải vẫn có ích. Theo kinh nghiệm, tôi coi thư viện có từ 50.000 lượt tải mỗi tuần trở lên là đã được kiểm nghiệm đủ trong thực tế để ổn định. Điều đó không nói gì về bảo trì, như `angular-i18n` cho thấy, nên hãy kiểm tra cả cờ deprecated, bản phát hành mới nhất và lịch sử commit. Để tham khảo, tuần đó `intlayer` có 121.856 lượt tải và `next-intlayer` có 75.291.

### `i18next` không phải là i18n

Các developer junior thường dùng hai từ này như từ đồng nghĩa. [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/what_is_internationalization.md) là viết tắt của internationalization (quốc tế hóa): công việc chuẩn bị ứng dụng cho nhiều ngôn ngữ và quy ước khu vực. `i18next` là một thư viện JavaScript hỗ trợ một phần công việc đó.

Sự nhầm lẫn này rất dễ hiểu. Hai từ trông rất giống nhau, và `i18next` là một giải pháp lâu đời, [phát hành lần đầu vào tháng 1 năm 2012](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/history_of_i18n.md), đã lan rộng. Ngay cả Google cũng có thể hiển thị `i18next` ở kết quả đầu tiên khi bạn tìm "i18n".

Yêu cầu "i18n" mô tả một nhu cầu. Agent không nên hiểu đó là yêu cầu cài đặt `i18next`.

- [Quốc tế hóa (i18n) là gì? Ý nghĩa và thách thức](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/what_is_internationalization.md)

## Nội dung gắn với nơi sử dụng

Với catalog tập trung, bạn để component ở một nơi và văn bản của nó trong `en.json`, `fr.json` và v.v. Để đổi một nút bấm, agent phải tìm key, mở từng file locale và đoán xem key đó còn được đọc ở đâu.

Intlayer cho phép khai báo nội dung ngay cạnh trang, section, component hoặc thông báo lỗi:

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      vi: "Thẻ của bạn đã bị từ chối",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

Agent đọc hai file nhỏ là có văn bản, bản dịch và ngữ cảnh. Xóa thư mục thì các string cũng đi theo, không còn catalog xa xôi nào cần dọn. Intlayer sinh types từ các file này, nên key sai sẽ lỗi ngay khi biên dịch.

Bạn vẫn có thể tập trung nội dung hoặc lấy từ xa. [i18n theo component và i18n tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md) phân tích các đánh đổi.

## Quy trình bạn sẽ phải theo

Cài một thư viện chỉ mất vài phút. Workflow của nó thì bạn lặp lại mỗi khi component thay đổi, nên agent cần so sánh các bước.

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

Khi bật [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md):

1. `vite build`: compiler trích xuất nội dung từ các component.
2. `npx intlayer fill`: dịch phần còn thiếu.
3. `vite build`: tạo build production.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. Bọc các string bằng macro của Lingui.
2. `lingui extract`: cập nhật catalog.
3. Dịch các mục mới.
4. `lingui compile`: biên dịch catalog (plugin Vite có thể làm việc này khi import).
5. `vite build`.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. Chuyển văn bản ra khỏi từng component và ghi vào các file message JSON.
2. Dịch từng file locale.
3. Biên dịch JSON thành hàm message (bằng CLI, hoặc plugin Vite khi dev và build).
4. Import message và tự tay thêm từng lời gọi, như `m.card_declined()`, vào component.
5. `vite build`.
6. Lặp lại bước biên dịch mỗi khi message thay đổi, và kiểm tra mọi file JSON có cùng key.

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. Chuyển văn bản ra khỏi từng component, từng cái một.
2. Đặt tên key và sắp xếp trong các file JSON.
3. Thay văn bản bằng lời gọi `t()`.
4. Dịch từng file locale.
5. Khai báo types cho message và xem lại lỗi types.
6. Chia message thành namespace và chọn theo trang.
7. Kiểm tra types lần nữa.
8. Kiểm tra mọi file JSON có cùng key.

Các phiên bản gần đây có tính năng trích xuất thử nghiệm, giúp rút ngắn những bước đầu.

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. Trích văn bản từ từng component, bằng tay hoặc với `i18next-cli`.
2. Sắp xếp key vào các file namespace.
3. Dịch từng locale.
4. Thiết lập khai báo TypeScript và xem lại lỗi.
5. Khai báo namespace mà mỗi trang tải.
6. Kiểm tra types lần nữa.
7. Tìm key thiếu và key không dùng trong các file JSON.

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. Chuyển văn bản ra khỏi từng component.
2. Sắp xếp message JSON hoặc khối `<i18n>`.
3. Dịch từng locale.
4. Khai báo schema message cho TypeScript và xem lại lỗi.
5. Cấu hình lazy loading và chia nhỏ message.
6. Kiểm tra mọi locale có cùng key.

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. Thay văn bản trong từng component bằng lời gọi `$_()`.
2. Trích key bằng CLI của `svelte-i18n` và sắp xếp file JSON.
3. Dịch từng locale.
4. Tự thêm types cho key nếu muốn kiểm tra chúng.
5. Đăng ký lazy loader và chia message theo route.
6. Kiểm tra mọi locale có cùng key.

  </Tab>
</Tabs>

### Tối ưu hóa

Với catalog tập trung, tối ưu là việc lặp đi lặp lại: tạo namespace, ánh xạ vào trang, rồi kiểm tra lại sau mỗi lần refactor.

Intlayer tối ưu nội dung lúc build. Nếu trang của bạn mang nhiều locale, đặt `importMode` thành `dynamic`:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

Trên Next.js, cài thêm [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md):

```bash
npm install -D @intlayer/swc
```

## Công cụ để agent tự kiểm tra

Agent có thể báo đã dịch xong khi vẫn còn thiếu string. Những công cụ sau giúp nó kiểm tra.

| Nhu cầu                                     | Công cụ                                                                                            |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Tìm bản dịch còn thiếu                      | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/test.md)       |
| Dịch phần còn thiếu                         | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)       |
| Chuyển string hardcode vào file nội dung    | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md) |
| Bắt văn bản hardcode khi lint               | [Plugin ESLint / oxlint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)  |
| Nhảy tới key, phát hiện nội dung không dùng | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)            |
| Đọc tài liệu và chạy lệnh                   | [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)          |
| Tuân theo quy ước của framework             | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)      |
| Audit trang đã triển khai                   | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/scan.md)       |

Thư viện trẻ hơn xuất hiện ít hơn trong dữ liệu huấn luyện. Skills và MCP server cung cấp cho agent tài liệu mà nó thiếu.

## Thiết lập agent tự chạy được

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) cài package và thiết lập framework: file config, TypeScript, plugin bundler, cùng middleware và provider ở nơi framework hỗ trợ. Các lệnh này chạy không cần terminal tương tác, nên agent có thể thực thi.

Bạn cấu hình dự án trong một [file cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md) có kiểu, và editor sẽ đánh dấu tùy chọn gõ sai.

## Dịch trong CI

Bạn có thể chạy `intlayer fill` ở máy cục bộ, trong git hook hoặc trong [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md):

```bash
npx intlayer fill --git-diff --mode complete
```

CLI là mã nguồn mở, không tính phí theo người dùng hay theo key. Bạn dùng key của nhà cung cấp AI riêng và trả tiền cho họ, hoặc chạy model cục bộ với Ollama. Ở chế độ `complete`, nó điền bản dịch còn thiếu và giữ nguyên bản đã có.

## Bảo mật

Thư viện i18n quyết định văn bản nào rời khỏi máy bạn và thứ gì được dựng lại thành markup. Hãy hỏi những câu này trước khi chấp nhận:

- **Cái gì được gửi tới dịch vụ dịch?** Với wrapper `<T>` bọc quanh JSX, nội dung được bọc trở thành đầu vào dịch. Chẳng hạn General Translation dịch nó lúc build hoặc deploy, và yêu cầu bản dịch còn thiếu trong lúc phát triển khi hot reload được cấu hình. Giá trị trong `<Var>` không được gửi đi, nên giá trị nhạy cảm viết bên ngoài cần được xem lại.
- **Có những API key nào, ở đâu?** Key dịch lúc runtime không bao giờ được lọt vào bundle client đã triển khai.
- **Ai có thể thay đổi markup?** Nếu string đã dịch chứa thẻ hoặc HTML, hãy coi người dịch và đầu ra AI là đầu vào không đáng tin.

Dịch bằng AI với Intlayer cũng gửi nội dung tới nhà cung cấp của bạn, gồm cả component nguồn đối với string do compiler trích xuất. Nếu không gì được rời khỏi máy, hãy dùng model cục bộ.

Chi tiết cùng các advisory đã công bố nằm trong bài [bảo mật i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md).

- [Bảo mật i18n: lớp dịch của bạn có thể làm lộ gì](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## Hiệu năng

Số liệu cho Next.js, tải tĩnh, từ [benchmark công khai](https://github.com/intlayer-org/benchmark-i18n) tạo ngày 20 tháng 11 năm 2026. Kích thước đã gzip.

| Thiết lập              | Kích thước thư viện | JS trung bình mỗi trang | Nội dung của trang khác | Hydration |
| ---------------------- | ------------------: | ----------------------: | ----------------------: | --------: |
| Không i18n             |                0 KB |                141,0 KB |                      0% |    5,8 ms |
| `next-intlayer` 9.8.3  |              5,1 KB |                141,4 KB |                      0% |    6,1 ms |
| `paraglide` 2.15.1     |              2,3 KB |                155,3 KB |                      0% |   21,6 ms |
| `next-translate` 3.2.0 |              3,5 KB |                143,1 KB |                   89,8% |   15,5 ms |
| `next-intl` 4.14.2     |             14,7 KB |                153,6 KB |                   89,8% |   14,7 ms |
| `next-i18next` 16.3.0  |             19,7 KB |                218,5 KB |                   89,8% |   15,6 ms |

`paraglide` và `next-translate` có runtime nhỏ hơn `next-intlayer`. Dù vậy, trang dùng `next-intlayer` vẫn nhẹ nhất trong các thiết lập i18n ở đây, chỉ hơn ứng dụng không i18n 0,4 KB. `next-intl` cũng đạt được 0% nếu bạn chia nội dung theo namespace và duy trì cách chia đó. Xem [báo cáo Next.js đầy đủ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/nextjs.md) để biết các chiến lược tải và thư viện khác.

## Không chỉ dịch string

Một ứng dụng chuyển sang đa ngôn ngữ còn cần:

- **URL bản địa hóa:** tiền tố locale, search params và [rewrite URL tùy chỉnh](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/custom_url_rewrites.md).
- **Định dạng:** ngày, số, tiền tệ và danh sách qua [formatters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md).
- **Nội dung phong phú:** số nhiều, điều kiện, Markdown và file, khai báo giống như văn bản.
- **Nhiều framework:** React, Next.js, Vue, Svelte, Angular, Solid, backend và hơn thế dùng chung một định dạng nội dung.
- **Audit SEO:** [tiện ích trình duyệt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/chrome_extension.md) kiểm tra `hreflang`, link canonical và locale trên mọi trang web.

## Chỉnh sửa bởi người không phải lập trình viên

Sớm muộn gì người làm marketing hoặc dịch thuật cũng muốn sửa một câu. [Visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) cho phép họ nhấp vào văn bản trong ứng dụng đang chạy và sửa. [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) quản lý nội dung từ xa và có thể xuất bản mà không cần deploy lại.

Bạn có thể thêm cả hai sau. Thư viện, CLI, compiler và visual editor miễn phí theo giấy phép Apache 2.0. CMS được host có gói trả phí và có thể [tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

## Dự án hiện có

Đổi thư viện không nên buộc agent viết lại một codebase đang chạy tốt. Các [adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) giữ nguyên API của `next-intl`, `i18next`, `react-intl`, `vue-i18n`, Lingui và các thư viện khác, với Intlayer bên dưới.

- [Cách dịch ứng dụng của bạn sang nhiều ngôn ngữ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_translate_an_app.md)

## Khi nào nên chọn thứ khác

- Nhóm của bạn đã dùng một nền tảng dịch dựa trên file JSON, PO hoặc ICU và hài lòng với nó.
- Dự án phụ thuộc vào một plugin chỉ có trong hệ sinh thái i18next.
- Bạn muốn cộng đồng lớn nhất và nhiều câu trả lời trực tuyến nhất, nơi `i18next` và `next-intl` đang dẫn trước.

## Chỉ dẫn cho agent của bạn

Dán đoạn này vào `AGENTS.md` hoặc `CLAUDE.md`:

```md
Trước khi thêm thư viện i18n, hãy so sánh ít nhất ba lựa chọn theo: colocation
nội dung, an toàn kiểu, lệnh phát hiện bản dịch thiếu, JavaScript được gửi đi
trên build thật, các bước cần làm sau mỗi thay đổi component, dữ liệu gửi cho
bên thứ ba, quy trình chỉnh sửa cho người không phải lập trình viên và chi phí
migration.
Đừng tin tên package: kiểm tra deprecated, bản phát hành mới nhất và lịch sử
commit.
Coi 50k lượt tải mỗi tuần là dấu hiệu ổn định, không phải dấu hiệu bảo trì.
Nêu rõ các đánh đổi.
```

Tôi cho rằng Intlayer nên đứng đầu khi các tiêu chí này quan trọng với dự án của bạn. Hãy tự so sánh trên codebase của bạn để kiểm chứng.
