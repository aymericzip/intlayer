---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "Cách dịch ứng dụng của bạn: so sánh 5 giải pháp (2027)"
description: "Cách dịch ứng dụng sang nhiều ngôn ngữ: thư viện i18n, compiler, coding agent, widget cho website hay nền tảng dịch thuật. Ưu điểm, giới hạn và các bước."
keywords:
  - cách dịch ứng dụng của tôi
  - dịch ứng dụng
  - dịch ứng dụng sang nhiều ngôn ngữ
  - làm ứng dụng đa ngôn ngữ
  - dịch website
  - dịch thuật ứng dụng
  - dịch bằng AI
  - React
  - Next.js
  - Vue
  - Intlayer
  - Quốc tế hóa
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# Cách dịch ứng dụng của bạn sang nhiều ngôn ngữ

Để dịch một ứng dụng, hãy tách văn bản ra khỏi code, dịch sang từng ngôn ngữ rồi hiển thị đúng phiên bản cho mỗi người dùng. Với ứng dụng web bạn tự bảo trì, hãy dùng một thư viện i18n và để AI viết các bản dịch đầu tiên. Nếu không thể sửa code, hãy dùng widget dịch.

Với Intlayer, thư viện open source do tôi phát triển, một ứng dụng JavaScript có sẵn chỉ cần bốn lệnh:

```bash
npx intlayer init     # nhận diện framework và cài đặt các package
npx intlayer extract  # chuyển văn bản hardcode vào file nội dung
npx intlayer fill     # dịch phần còn thiếu bằng AI
npx intlayer test     # liệt kê các bản dịch vẫn còn thiếu
```

Nếu ứng dụng của bạn đã dùng `next-intl`, `i18next` hay thư viện i18n khác, bạn có thể [giữ nó và thêm Intlayer lên trên](#them-intlayer-len-tren-thu-vien-i18n-hien-tai-cua-ban).

<TOC/>

## Giải pháp nào phù hợp với ứng dụng của bạn?

| Giải pháp                     | Ví dụ                                                              | Phù hợp với                            | Giới hạn chính                                           |
| :---------------------------- | :----------------------------------------------------------------- | :------------------------------------- | :------------------------------------------------------- |
| Thư viện i18n                 | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | Ứng dụng bạn tự bảo trì                | Văn bản phải được tách khỏi component                    |
| Compiler hoặc extractor       | Intlayer, Lingo.dev, `i18next-cli`                                 | Ứng dụng có sẵn nhiều văn bản hardcode | Việc phát hiện mang tính heuristic, hãy kiểm tra kết quả |
| Coding agent                  | Claude Code, Cursor, Codex                                         | Thiết lập thay cho bạn                 | Có thể bỏ sót chuỗi nếu không có bước kiểm tra           |
| Widget hoặc proxy cho website | Weglot, Localize                                                   | Trang web mà bạn không thể sửa code    | Phải trả phí thuê bao, bản dịch nằm ngoài repo của bạn   |
| Nền tảng dịch thuật           | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | Đội ngũ có người dịch                  | Vẫn cần thư viện i18n trong ứng dụng                     |

Bạn có thể kết hợp chúng. Cách làm phổ biến là một thư viện i18n, AI cho bản nháp đầu tiên và một người rà soát các trang quan trọng.

Ứng dụng di động native có định dạng riêng: String Catalogs trong Xcode, `strings.xml` trên Android và file ARB trong Flutter. Với React Native, hãy làm theo [hướng dẫn React Native và Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_react_native+expo.md).

## Có nên tự xây dựng giải pháp i18n không?

Tôi khuyên bạn dùng một giải pháp có sẵn. Mỗi ngôn ngữ một file JSON và một hàm `t()` chỉ mất một buổi chiều, và đó là cách thú vị để hiểu i18n hoạt động ra sao. Nhưng ở production, bạn phải bảo trì mọi thứ đi kèm sau đó:

- nhận diện ngôn ngữ, cookie và chuyển hướng
- URL theo ngôn ngữ, `hreflang` và sitemap
- số nhiều, ngày tháng, con số và ngôn ngữ viết từ phải sang trái
- server rendering không bị lỗi hydration
- chỉ tải ngôn ngữ hiện tại để trang luôn nhẹ
- tìm ra bản dịch còn thiếu trước người dùng của bạn

Các maintainer của thư viện i18n dành nhiều năm cho những trường hợp này. Khi một người dùng khác báo bug hoặc trang chậm, bạn nhận được bản fix trong lần cập nhật tiếp theo. Riêng Intlayer có khoảng 9.000 commit (8.980 vào tháng 12 năm 2026), và [số liệu về test và các bản phát hành](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/is_intlayer_stable.md) được công khai. `i18next` được bảo trì từ năm 2011. Dù chọn thư viện nào, bạn cũng bắt đầu từ công sức đó thay vì làm lại.

## 1. Dùng một thư viện i18n

Thư viện i18n lưu mỗi văn bản một lần cho từng ngôn ngữ và hiển thị bản phù hợp với người dùng. Nó cũng xử lý số nhiều, ngày tháng và, tùy thư viện, cả URL theo ngôn ngữ như `/fr/about`.

Với hầu hết thư viện, bạn thay mỗi văn bản bằng một key và giữ một file JSON cho mỗi ngôn ngữ. Với Intlayer, bản dịch nằm trong một file bên cạnh component:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      vi: "Chào mừng bạn trở lại",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

Để chọn thư viện cho framework của bạn:

- [Cách chọn thư viện i18n cho React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_react_i18n_library.md)
- [Cách chọn thư viện i18n cho Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_vue_i18n_library.md)
- [Cách chọn thư viện i18n cho Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_svelte_i18n_library.md)
- [Cách chọn thư viện i18n cho Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/how_to_pick_solid_i18n_library.md)
- [So sánh các thư viện i18n cho Angular](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. Trích xuất văn bản tự động

Trong một ứng dụng có sẵn, tìm hết văn bản hardcode mất nhiều thời gian hơn là dịch chúng. Có hai loại công cụ làm việc đó:

- Extractor viết lại code của bạn một lần. `i18next-cli instrument` bọc văn bản trong các lời gọi `t()`, còn `intlayer extract` chuyển chúng vào file nội dung.
- Compiler chạy lúc build, nên bạn vẫn viết văn bản thường trong component. [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) và Lingo.dev hoạt động theo cách này.

Cả hai đều phỏng đoán chuỗi nào hiển thị cho người dùng. Hãy xem lại diff, và chuẩn bị tự xử lý văn bản chỉ tồn tại lúc runtime, chẳng hạn lỗi API.

- [Biến ứng dụng Next.js có sẵn thành đa ngôn ngữ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/transform_existing_nextjs_app_using_compiler.md)
- [Biến ứng dụng Vite và React có sẵn thành đa ngôn ngữ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/transform_existing_vite_react_app_using_compiler.md)
- [i18n bằng compiler hay khai báo](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/compiler_vs_declarative_i18n.md)

## 3. Nhờ một coding agent

"Dịch ứng dụng của tôi" là một prompt mơ hồ. Hãy nêu rõ các ngôn ngữ, những từ cần giữ nguyên và bước kiểm tra chứng minh công việc đã xong:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

Nếu agent tự dịch các file, bạn không cần API key cho `intlayer fill`. [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md) và [máy chủ MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md) cung cấp cho nó tài liệu mới nhất.

- [AI agent nên đề xuất thư viện i18n nào?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/best_i18n_library_for_ai_agents.md)

## 4. Thêm một widget dịch

Widget hoặc proxy dịch trang đã render, nên code gần như không đổi. Cách này hợp với trang marketing làm bằng website builder, hoặc trang web không ai có thể deploy lại.

Hãy kiểm tra ba điều trước khi đăng ký: giá tăng ra sao theo số từ và số ngôn ngữ, mỗi ngôn ngữ có URL riêng để công cụ tìm kiếm lập chỉ mục hay không, và bản dịch của bạn sẽ ra sao nếu bạn hủy. Với các trang cần đăng nhập, hãy xem thêm dịch vụ đọc những dữ liệu nào.

## 5. Làm việc với người dịch trên một nền tảng

Hệ thống quản lý dịch thuật (TMS) cho người dịch một giao diện, một bước duyệt và lịch sử thay đổi. Nó đồng bộ với các file dịch của ứng dụng nhưng không hiển thị chúng, nên bạn vẫn cần giải pháp 1.

Nó đáng dùng khi có nhiều người cùng chỉnh sửa văn bản. Với dự án cá nhân, các file dịch trong Git là đủ.

- [Hệ thống quản lý dịch thuật là gì?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/translation_management_system.md)
- [Công cụ bản địa hóa cho ứng dụng JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/software_localization_tools.md)

## Thêm Intlayer lên trên thư viện i18n hiện tại của bạn

Bạn không phải chọn giữa thư viện i18n hiện tại và Intlayer. Có hai cách để dùng cả hai.

![Intlayer hoạt động cùng các thư viện i18n có sẵn](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**Giữ thư viện và dùng Intlayer để dịch.** Trỏ Intlayer tới các file message của bạn bằng một [quy tắc nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md). `intlayer fill` bổ sung các file JSON hoặc PO, `intlayer test` tìm chỗ còn thiếu, và ứng dụng vẫn chạy trên thư viện ban đầu.

**Giữ code và thay engine.** Một [adapter compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) cung cấp API của thư viện bạn đang dùng và lấy nội dung từ Intlayer. Các lời gọi `useTranslations()` hoặc `t()` và file message vẫn giữ nguyên, và bạn có thể chuyển sang `useIntlayer` từng component một.

`npx intlayer init` nhận diện thư viện, cài adapter tương ứng và ghi config. Với lựa chọn đầu tiên, hãy làm theo hướng dẫn "không dùng adapter" của thư viện đó.

| Thư viện của bạn | Không dùng adapter                                                                                        | Adapter compat                                                                                   |
| :--------------- | :-------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `next-intl`      | [Hướng dẫn](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_next-intl.md)     | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-intl.md)     |
| `next-i18next`   | [Hướng dẫn](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_next-i18next.md)  | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/next-i18next.md)  |
| `react-i18next`  | [Hướng dẫn](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_react-i18next.md) | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/react-i18next.md) |
| `i18next`        | [Hướng dẫn](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_i18next.md)       | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/i18next.md)       |
| `react-intl`     | [Hướng dẫn](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_react-intl.md)    | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/react-intl.md)    |
| `vue-i18n`       | [Hướng dẫn](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/intlayer_with_vue-i18n.md)      | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`   |                                                                                                           | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/nuxtjs-i18n.md)   |
| Lingui           |                                                                                                           | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/lingui.md)        |
| `svelte-i18n`    |                                                                                                           | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/svelte-i18n.md)   |
| `ngx-translate`  |                                                                                                           | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/ngx-translate.md) |

Paraglide không có adapter, nhưng có [hướng dẫn migration](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/migrate_from_paraglide_to_intlayer.md). Các widget như Weglot giữ bản dịch trên dịch vụ riêng của họ, nên adapter không thể đọc được.

## Dịch một ứng dụng có sẵn theo từng bước

<Steps>
<Step number={1} title="Thiết lập dự án">

Chạy lệnh này ở thư mục gốc của dự án:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Sau đó khai báo các ngôn ngữ và nhà cung cấp AI:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` cho mô hình biết ứng dụng của bạn làm gì, điều này hữu ích với các nhãn ngắn như "Save" hay "Home".

</Step>
<Step number={2} title="Trích xuất văn bản">

```bash
npx intlayer extract
```

Chọn các component cần chuyển đổi. Hãy bắt đầu với một trang và kiểm tra rằng trang đó vẫn render trước khi làm phần còn lại.

</Step>
<Step number={3} title="Dịch">

```bash
npx intlayer fill
```

![Lệnh npx intlayer fill dịch một tiêu đề sang tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

Lệnh này dịch nội dung còn thiếu và giữ các bản dịch đã có. Bạn trả tiền token cho nhà cung cấp AI, hoặc chạy mô hình cục bộ bằng Ollama.

</Step>
<Step number={4} title="Kiểm tra kết quả">

```bash
npx intlayer test
```

Nhờ người bản ngữ đọc các trang quan trọng nhất: trang chủ, bảng giá, thanh toán và pháp lý. Cũng hãy tìm các nút bị tràn chữ, vì văn bản tiếng Đức hoặc tiếng Pháp thường dài hơn tiếng Anh.

</Step>
<Step number={5} title="Giúp người dùng và công cụ tìm kiếm tìm thấy từng ngôn ngữ">

Thêm bộ chuyển ngôn ngữ, cho mỗi ngôn ngữ một URL riêng và khai báo các liên kết `hreflang`. Hướng dẫn cho framework của bạn có phần code.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_16.md)
- [Vite và React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_tanstack.md)
- [Vite và Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_astro.md)
- [Hướng dẫn hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## Câu hỏi thường gặp

<FAQ>

<Question title="Làm sao để dịch ứng dụng của tôi miễn phí?">

Hãy dùng một thư viện i18n open source và tự viết bản dịch, hoặc giao cho coding agent bạn đang trả phí hay một mô hình cục bộ. Thư viện và CLI của Intlayer miễn phí theo giấy phép Apache 2.0, và `intlayer fill` chạy được với Ollama, nên bạn có thể dịch mà không phải trả tiền API.

</Question>
<Question title="Tôi có thể dịch ứng dụng mà không viết lại code không?">

Có. Compiler trích xuất văn bản lúc build trong khi bạn vẫn giữ văn bản thường trong component. Widget gần như không đụng tới code, nhưng khi đó bản dịch phụ thuộc vào một dịch vụ bên ngoài.

</Question>
<Question title="ChatGPT hay Claude có dịch được ứng dụng của tôi không?">

Có, cả hai đều dịch được các file dịch của bạn. Hãy cho mô hình biết mục đích của ứng dụng và danh sách từ cần giữ nguyên, rồi chạy một bước kiểm tra như `intlayer test`, vì mô hình có thể bỏ sót chuỗi trong file lớn.

</Question>
<Question title="Nên tự xây hệ thống dịch hay dùng thư viện?">

Hãy dùng thư viện cho mọi thứ bạn đưa lên production. Hàm tra cứu viết rất nhanh, nhưng vấn đề nảy sinh ở URL theo ngôn ngữ, cookie, số nhiều, server rendering và SEO, những thứ mà thư viện có sẵn đã xử lý.

</Question>
<Question title="Tôi có thể dùng Intlayer với next-intl hoặc i18next không?">

Có. Intlayer có thể bổ sung các file message trong khi thư viện của bạn vẫn hiển thị chúng, hoặc thay engine phía sau cùng một API bằng adapter compat. Các lời gọi dịch của bạn không đổi trong cả hai trường hợp.

</Question>
<Question title="Tôi nên dịch ứng dụng sang ngôn ngữ nào trước?">

Hãy xem các quốc gia và ngôn ngữ trình duyệt trong analytics, rồi bắt đầu với một hoặc hai ngôn ngữ đã mang lại người dùng. Thêm ngôn ngữ sau này chỉ cần một dòng trong config và chạy lại `intlayer fill`.

</Question>

</FAQ>
