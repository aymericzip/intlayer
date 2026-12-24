---
createdAt: 2025-06-18
updatedAt: 2026-12-23
priority: 9
title: "Nuxt i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn"
description: "Thiết lập Intlayer trong Nuxt: nội dung có kiểu theo component, định tuyến và nhận diện locale, thẻ meta SEO bản địa hóa và sitemap đa ngôn ngữ."
keywords:
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - environment
  - nuxt-and-vue
applicationTemplate: https://github.com/aymericzip/intlayer-nuxt-4-template
applicationShowcase: https://nuxt-4.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=nhUcUAVQ6eQ
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Dùng content rules thay vì `contentDir` và `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Dùng `localize` cho link và điều hướng đã bản địa hóa"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Cập nhật cách sử dụng API useIntlayer của Solid sang truy cập thuộc tính trực tiếp"
  - version: 7.3.11
    date: 2025-12-07
    changes: "Cập nhật LocaleSwitcher, SEO, metadata"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Dịch trang web Nuxt và Vue của bạn bằng Intlayer

## Mục lục

<TOC/>

## Tại sao Intlayer thay thế các lựa chọn thay thế?

Intlayer khác `@nuxtjs/i18n` và `i18next` ở điểm nào:

<AccordionGroup>
<Accordion header="Bảo hiểm đầy đủ của Nuxt">

Intlayer đáp ứng những gì một ứng dụng Nuxt đa ngôn ngữ cần để mở rộng: **định tuyến đa ngôn ngữ**, **middleware phát hiện locale** và **sitemap**.

</Accordion>
<Accordion header="Kích thước bundle">

Một trang chỉ tải nội dung mà các component của nó dùng, không tải cả tệp JSON. Kích thước thư viện (gzip): 5,3 KiB cho `vue-intlayer`, 27,3 KiB cho `vue-i18n`. Đo trên bản build tĩnh Vite + Vue ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md)).

![Kích thước thư viện (gzip): 5,3 KiB cho vue-intlayer, 27,3 KiB cho vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

</Accordion>
<Accordion header="Khả năng bảo trì">

Mỗi tính năng giữ nội dung trong thư mục riêng. Nhân bản hoặc xóa thư mục, bản dịch cũng đi theo. Nội dung có kiểu: khóa sai sẽ hiện thành lỗi kiểu.

</Accordion>
<Accordion header="Đại lý AI">

Agent tìm thấy component và văn bản của nó cạnh nhau, nên cần ít ngữ cảnh hơn. CLI kiểm tra các bản dịch còn thiếu, và các công cụ này cung cấp cho agent tài liệu cùng các lệnh:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)

</Accordion>
<Accordion header="Tự động hóa">

`intlayer fill` dịch nội dung còn thiếu, kể cả trong CI/CD, bằng LLM bạn chọn: bạn chỉ trả tiền cho nhà cung cấp AI của mình. Trình biên dịch trích xuất văn bản của các component, và Intlayer Studio dịch ở chế độ nền:

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Các tệp JSON lớn gắn với component có thể làm chậm việc tải và re-render. Intlayer chuẩn bị nội dung lúc build.

</Accordion>
<Accordion header="Cộng tác với người không phải lập trình viên">

Dịch giả, người viết nội dung và các thành viên khác trong nhóm chỉnh sửa nội dung đa ngôn ngữ theo **thời gian thực**, trong **visual editor tự lưu trữ** hoặc trong **Intlayer Studio**. Nội dung có thể lưu cục bộ, từ xa hoặc cả hai.

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Hướng dẫn từng bước để thiết lập Intlayer trong ứng dụng Nuxt

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="Cách dịch ứng dụng Nuxt và Vue của bạn bằng Intlayer? Khám phá Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/nhUcUAVQ6eQ?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Mã nguồn" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-nuxt-4-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cách quốc tế hóa ứng dụng của bạn bằng Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Bản demo" value="demo">

<iframe
  src="https://nuxt-4.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Bản demo - intlayer-nuxt-4-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Xem [Application Template](https://github.com/aymericzip/intlayer-nuxt-4-template) trên GitHub.

<Steps>
<Step number={1} title="Thiết lập nhanh với `intlayer init`">

Chạy lệnh `init` tại thư mục gốc của dự án:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Lệnh này phát hiện framework và trình quản lý gói của bạn, sau đó:

- cài đặt các gói Intlayer phù hợp với stack của bạn
- tạo tệp cấu hình `intlayer.config.ts`
- thêm các kiểu của Intlayer vào `tsconfig.json` và `.intlayer` vào `.gitignore`
- thêm module `nuxt-intlayer` vào `nuxt.config.ts`
- đăng ký các plugin lint và Prettier của Intlayer nếu dự án của bạn dùng ESLint, oxlint hoặc Prettier

Với `--interactive`, lệnh còn hỏi locale xuất hiện thế nào trong URL và bạn khai báo nội dung ra sao, sau đó cho phép bạn thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo và thêm các locale của bạn vào `intlayer.config.ts`, sau đó tiếp tục với bước 5.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói bằng trình quản lý gói của bạn:

```bash packageManager="npm"
npm install intlayer vue-intlayer
npm install --save-dev nuxt-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer
pnpm add --save-dev nuxt-intlayer
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer
yarn add --save-dev nuxt-intlayer
```

```bash packageManager="bun"
bun add intlayer vue-intlayer
bun add --dev nuxt-intlayer
```

- **intlayer**

  Gói cốt lõi cung cấp các công cụ quốc tế hóa cho quản lý cấu hình, dịch thuật, [khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md), biên dịch lại, và các [lệnh CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md).

- **vue-intlayer**
  Gói tích hợp Intlayer với ứng dụng Vue. Nó cung cấp các composables cho các component Vue.

- **nuxt-intlayer**
  Mô-đun Nuxt tích hợp Intlayer với các ứng dụng Nuxt. Nó cung cấp thiết lập tự động, middleware để phát hiện locale, quản lý cookie, và chuyển hướng URL.

</Step>
<Step number={3} title="Cấu hình dự án của bạn">

### Kiến trúc

Trong kiến trúc này, các tuyến đường trang trong `pages/` được mô-đun `nuxt-intlayer` tự động bản địa hóa. Các trang, bố cục và thành phần sử dụng các khai báo nội dung được bản địa hóa được định nghĩa trong thư mục `content/`.

```bash
.
├── app.vue                           # Root component
├── components
│   ├── LocaleSwitcher.vue
│   └── LocalizedLink.ts
├── composables
│   └── useLocalizedNavigate.ts
├── content
│   ├── about-page.content.ts
│   └── home-page.content.ts
├── layouts
│   └── default.vue
├── pages
│   ├── about.vue
│   └── index.vue
├── intlayer.config.ts
├── nuxt.config.ts
├── package.json
└── tsconfig.json
```

### Cấu hình

Tạo một file cấu hình để cấu hình các ngôn ngữ của ứng dụng của bạn:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Các locale khác của bạn
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Thông qua tệp cấu hình này, bạn có thể thiết lập các URL địa phương hóa, chuyển hướng middleware, tên cookie, vị trí và phần mở rộng của các khai báo nội dung của bạn, tắt các log của Intlayer trên console, và nhiều hơn nữa. Để xem danh sách đầy đủ các tham số có sẵn, hãy tham khảo [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Step>
<Step number={4} title="Tích hợp Intlayer vào cấu hình Nuxt của bạn">

Thêm module intlayer vào cấu hình Nuxt của bạn:

```typescript fileName="nuxt.config.ts"
import { defineNuxtConfig } from "nuxt/config";

export default defineNuxtConfig({
  // ... Cấu hình Nuxt hiện có của bạn
  modules: ["nuxt-intlayer"],
});
```

> Module `nuxt-intlayer` tự động xử lý việc tích hợp Intlayer với Nuxt. Nó thiết lập việc xây dựng khai báo nội dung, giám sát các tệp trong chế độ phát triển, cung cấp middleware để phát hiện locale, và quản lý định tuyến theo locale.

</Step>
<Step number={5} title="Khai báo Nội dung của Bạn">

Tạo và quản lý các khai báo nội dung để lưu trữ bản dịch:

```tsx fileName="content/home-page.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { type Dictionary, t } from "intlayer";

const content = {
  key: "home-page",
  content: {
    title: t({
      en: "Hello world",
      fr: "Bonjour le monde",
      es: "Hola mundo",
    }),
    metaTitle: t({
      en: "Welcome | My Application",
      fr: "Bienvenue | Mon Application",
      es: "Bienvenido | Mi Aplicación",
    }),
    metaDescription: t({
      en: "Discover your multilingual Nuxt app homepage powered by Intlayer.",
      fr: "Découvrez la page d'accueil multilingue de votre application Nuxt propulsée par Intlayer.",
      es: "Descubre la página de inicio multilingüe de tu aplicación Nuxt impulsada por Intlayer.",
    }),
  },
} satisfies Dictionary;

export default content;
```

> Khai báo nội dung có thể được định nghĩa ở bất kỳ đâu trong ứng dụng: tất cả file `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` của dự án đều được đọc. Để giới hạn nơi tìm kiếm, hãy dùng [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/content_rules.md).

> Để biết thêm chi tiết, hãy tham khảo [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

- [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

</Step>
<Step number={6} title="Sử dụng Intlayer trong Mã của Bạn">

Truy cập các từ điển nội dung của bạn trong toàn bộ ứng dụng Nuxt bằng cách sử dụng composable `useIntlayer`:

```vue fileName="components/HelloWorld.vue"
<script setup lang="ts">
import { ref } from "vue";
import { useIntlayer } from "vue-intlayer";

defineProps({
  msg: String,
});

const {
  count,
  edit,
  checkOut,
  nuxtIntlayer,
  learnMore,
  nuxtDocs,
  readTheDocs,
} = useIntlayer("helloworld");
const countRef = ref(0);
</script>

<template>
  <h1>{{ msg }}</h1>

  <div class="card">
    <button type="button" @click="countRef++">
      <count />
      {{ countRef }}
    </button>
    <p v-html="edit"></p>
  </div>

  <p>
    <checkOut />
    <a href="https://nuxt.com/docs/getting-started/introduction" target="_blank"
      >Nuxt</a
    >, <nuxtIntlayer />
  </p>
  <p>
    <learnMore />
    <a href="https://nuxt.com" target="_blank"><nuxtDocs /></a>.
  </p>
  <p class="read-the-docs"><readTheDocs /></p>
  <p class="read-the-docs">{{ readTheDocs }}</p>
</template>
```

#### Truy cập nội dung trong Intlayer

Intlayer cung cấp các API khác nhau để truy cập nội dung của bạn:

- **Cú pháp dựa trên component** (khuyến nghị):
  Sử dụng cú pháp `<myContent />`, hoặc `<Component :is="myContent" />` để hiển thị nội dung dưới dạng một Intlayer Node. Điều này tích hợp liền mạch với [Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) và [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md).

- **Cú pháp dựa trên chuỗi**:
  Sử dụng `{{ myContent }}` để hiển thị nội dung dưới dạng văn bản thuần, không hỗ trợ Visual Editor.

- **Cú pháp HTML thô**:
  Sử dụng `<div v-html="myContent" />` để hiển thị nội dung dưới dạng HTML thô, không hỗ trợ Visual Editor.

- **Cú pháp phân rã (Destructuration)**:
  Composable `useIntlayer` trả về một Proxy chứa nội dung. Proxy này có thể được phân rã để truy cập nội dung trong khi vẫn giữ được tính phản ứng.
  - Sử dụng `const content = useIntlayer("myContent");` và `{{ content.myContent }}` / `<content.myContent />`.
  - Hoặc sử dụng `const { myContent } = useIntlayer("myContent");` và `{{ myContent}}` / `<myContent/>` để phân rã nội dung.

</Step>
<Step number={7} title="Thay đổi ngôn ngữ của nội dung" isOptional={true}>

Hàm `setLocale` của composable `useLocale` đổi ngôn ngữ của ứng dụng và cập nhật nội dung.

Tạo một component để chuyển đổi giữa các ngôn ngữ sử dụng `NuxtLink`. **Sử dụng các liên kết thay vì nút bấm để chuyển đổi locale là một thực hành tốt cho SEO và khả năng khám phá trang**, vì nó cho phép các công cụ tìm kiếm thu thập dữ liệu và lập chỉ mục tất cả các phiên bản địa phương hóa của trang của bạn:

```vue fileName="components/LocaleSwitcher.vue"
<script setup lang="ts">
import { getLocaleName, getLocalizedUrl } from "intlayer";
import { useLocale } from "vue-intlayer";

// Nuxt tự động import useRoute
const route = useRoute();
const { locale, availableLocales, setLocale } = useLocale();
</script>

<template>
  <nav class="locale-switcher">
    <NuxtLink
      v-for="localeEl in availableLocales"
      :key="localeEl"
      :to="getLocalizedUrl(route.fullPath, localeEl)"
      class="locale-link"
      :class="{ 'active-locale': localeEl === locale }"
      @click="setLocale(localeEl)"
    >
      {{ getLocaleName(localeEl) }}
    </NuxtLink>
  </nav>
</template>
```

> `getLocalizedUrl` cho mỗi `NuxtLink` một `href` thật, nhờ đó công cụ tìm kiếm tìm thấy mọi phiên bản ngôn ngữ của trang. Crawler có thể không theo được việc chuyển ngôn ngữ chỉ bằng JavaScript.

Sau đó, thiết lập `app.vue` của bạn để sử dụng layouts:

```vue fileName="app.vue"
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
```

</Step>
<Step number={8} title="Thêm định tuyến địa phương hóa vào ứng dụng của bạn" isOptional={true}>

Module `nuxt-intlayer` tạo các route đã bản địa hóa cho mọi ngôn ngữ từ thư mục `pages/` của bạn.

Ví dụ:

```plaintext
pages/
├── index.vue          → /, /fr, /es
├── about.vue          → /about, /fr/about, /es/about
└── contact/
    └── index.vue      → /contact, /fr/contact, /es/contact
```

Để tạo các trang được địa phương hóa, chỉ cần tạo các file Vue của bạn trong thư mục `pages/`. Dưới đây là hai ví dụ về các trang:

**Trang chủ (`pages/index.vue`):**

```vue fileName="pages/index.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("home-page");

useHead({
  title: content.metaTitle.raw,
  meta: [
    {
      name: "description",
      content: content.metaDescription.raw,
    },
  ],
});
</script>

<template>
  <h1><content.title /></h1>
</template>
```

**Trang Giới thiệu (`pages/about.vue`):**

```vue fileName="pages/about.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("about-page");

useHead({
  title: content.metaTitle.raw, // Sử dụng .raw để truy cập chuỗi nguyên thủy
  meta: [
    {
      name: "description",
      content: content.metaDescription.raw, // Sử dụng .raw để truy cập chuỗi nguyên thủy
    },
  ],
});
</script>

<template>
  <h1><content.title /></h1>
</template>
```

> Lưu ý: `useHead` được tự động import trong Nuxt. Bạn có thể truy cập giá trị nội dung bằng cách sử dụng `.value` (phản ứng) hoặc `.raw` (chuỗi nguyên thủy) tùy theo nhu cầu của bạn.

Module `nuxt-intlayer` sẽ tự động:

- Phát hiện ngôn ngữ ưu tiên của người dùng
- Xử lý chuyển đổi ngôn ngữ qua URL
- Thiết lập thuộc tính `<html lang="">` phù hợp
- Quản lý cookie ngôn ngữ
- Chuyển hướng người dùng đến URL địa phương hóa phù hợp

</Step>
<Step number={9} title="Tạo một Component Liên kết Địa phương hóa" isOptional={true}>

<Tabs group="localized-link">
  <Tab label="Component" value="component">

Một component bản địa hóa đích đến bằng `localizeHref`:

```ts fileName="components/LocalizedLink.ts"
import { NuxtLink } from "#components";
import { localizeHref } from "intlayer";
import { useLocale } from "vue-intlayer";

export default defineComponent({
  props: { to: { type: String, required: true } },
  setup: (props, { slots }) => {
    const { locale } = useLocale();

    return () =>
      h(NuxtLink, { to: localizeHref(props.to, locale.value) }, slots);
  },
});
```

- Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.

Trong code, bản địa hóa đích đến theo cùng cách. Với hook bên dưới, `navigate("/about")` sẽ đi tới `/fr/about`:

```ts fileName="composables/useLocalizedNavigate.ts"
import { localizeHref } from "intlayer";
import { useLocale } from "vue-intlayer";

export const useLocalizedNavigate = () => {
  const { locale } = useLocale();

  return (to: string) => navigateTo(localizeHref(to, locale.value));
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Bọc `NuxtLink` bằng `localize`: props và kiểu dữ liệu được giữ nguyên, còn các URL nội bộ được bản địa hóa theo locale hiện tại. Người dùng nói tiếng Pháp nhấp vào `/about` sẽ đến `/fr/about`.

```ts fileName="components/LocalizedLink.ts"
import { NuxtLink } from "#components";
import { localize } from "vue-intlayer/navigation";

export default localize(NuxtLink);
```

- Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.
- Truyền `locale` để liên kết tới locale khác: `<LocalizedLink to="/about" locale="es">` trỏ tới `/es/about`.

Để điều hướng từ code, hãy bọc `navigateTo` của Nuxt bằng `localize`: `localizedNavigateTo("/about")` sẽ đi tới `/fr/about`.

```ts fileName="utils/localizedNavigateTo.ts"
import { navigateTo } from "#imports";
import { localize } from "vue-intlayer/navigation";

export const localizedNavigateTo = localize(navigateTo);
```

  </Tab>

</Tabs>

Sau đó sử dụng component này trong toàn bộ ứng dụng của bạn:

```vue fileName="layouts/default.vue"
<script setup lang="ts">
import LocalizedLink from "~/components/LocalizedLink";
import LocaleSwitcher from "~/components/LocaleSwitcher.vue";
</script>

<template>
  <div>
    <header>
      <LocaleSwitcher />
    </header>
    <main>
      <slot />
    </main>

    <LocalizedLink to="/">Trang chủ</LocalizedLink>
    <LocalizedLink to="/about">Giới thiệu</LocalizedLink>
  </div>
</template>
```

> Bằng cách sử dụng `NuxtLink` với các đường dẫn đã được địa phương hóa, bạn đảm bảo rằng:
>
> - Các công cụ tìm kiếm có thể thu thập dữ liệu và lập chỉ mục tất cả các phiên bản ngôn ngữ của trang của bạn
> - Người dùng có thể chia sẻ trực tiếp các URL đã được địa phương hóa
> - Lịch sử trình duyệt hoạt động chính xác với các URL có tiền tố ngôn ngữ

</Step>
<Step number={10} title="Xử lý Metadata và SEO" isOptional={true}>

Nuxt cung cấp khả năng SEO tuyệt vời thông qua composable `useHead` (tự động import). Bạn có thể sử dụng Intlayer để xử lý metadata đã được địa phương hóa bằng cách sử dụng accessor `.raw` hoặc `.value` để lấy giá trị chuỗi nguyên thủy:

```vue fileName="pages/about.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

// useHead được tự động import trong Nuxt
const content = useIntlayer("about-page");

useHead({
  title: content.metaTitle.raw, // Sử dụng .raw để truy cập giá trị chuỗi nguyên thủy
  meta: [
    {
      name: "description",
      content: content.metaDescription.raw, // Sử dụng .raw để truy cập chuỗi nguyên thủy
    },
  ],
});
</script>

<template>
  <h1><content.title /></h1>
</template>
```

> Ngoài ra, bạn có thể sử dụng hàm `import { getIntlayer } from "intlayer"` để lấy nội dung mà không cần phản ứng của Vue.

> **Truy cập giá trị nội dung:**
>
> - Sử dụng `.raw` để lấy giá trị chuỗi nguyên thủy (không phản ứng)
> - Sử dụng `.value` để lấy giá trị phản ứng
> - Sử dụng cú pháp component `<content.key />` để hỗ trợ Visual Editor

Tạo khai báo nội dung tương ứng:

```ts fileName="content/about-page.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const aboutPageContent = {
  key: "about-page",
  content: {
    metaTitle: t({
      en: "Về Chúng Tôi - Công Ty Tôi",
      fr: "À Propos - Ma Société",
      es: "Acerca de Nosotros - Mi Empresa",
    }),
    metaDescription: t({
      en: "Tìm hiểu thêm về công ty và sứ mệnh của chúng tôi",
      fr: "En savoir plus sur notre société et notre mission",
      es: "Conozca más sobre nuestra empresa y nuestra misión",
    }),
    title: t({
      en: "Về Chúng Tôi",
      fr: "À Propos",
      es: "Acerca de Nosotros",
    }),
  },
} satisfies Dictionary;

export default aboutPageContent;
```

```json fileName="content/about-page.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "about-page",
  "content": {
    "metaTitle": {
      "$t": {
        "en": "Về Chúng Tôi - Công Ty Tôi",
        "fr": "À Propos - Ma Société",
        "es": "Acerca de Nosotros - Mi Empresa"
      }
    },
    "metaDescription": {
      "$t": {
        "en": "Tìm hiểu thêm về công ty và sứ mệnh của chúng tôi",
        "fr": "En savoir plus sur notre société et notre mission",
        "es": "Conozca más sobre nuestra empresa y nuestra misión"
      }
    },
    "title": {
      "$t": {
        "en": "Về Chúng Tôi",
        "fr": "À Propos",
        "es": "Acerca de Nosotros"
      }
    }
  }
}
```

</Step>
<Step number="6b" title="Tạo một Layout với Navigation" isOptional={true}>

Nuxt layouts cho phép bạn xác định một cấu trúc chung cho các trang của mình. Tạo một layout mặc định bao gồm bộ chuyển đổi locale và điều hướng:

```vue fileName="layouts/default.vue"
<script setup lang="ts">
import LocalizedLink from "~/components/LocalizedLink";
import LocaleSwitcher from "~/components/LocaleSwitcher.vue";
</script>

<template>
  <div>
    <header>
      <LocaleSwitcher />
    </header>
    <main>
      <slot />
    </main>

    <LocalizedLink to="/">Trang chủ</LocalizedLink>
    <LocalizedLink to="/about">Giới thiệu</LocalizedLink>
  </div>
</template>
```

Component `LocalizedLink` (đã trình bày ở trên) bản địa hóa các liên kết điều hướng nội bộ.

</Step>

</Steps>

### Cấu hình Git

Khuyến nghị bỏ qua các tệp được tạo bởi Intlayer. Điều này giúp bạn tránh việc commit chúng vào kho Git của mình.

Để làm điều này, bạn có thể thêm các hướng dẫn sau vào tệp `.gitignore` của bạn:

```plaintext fileName=".gitignore"
# Bỏ qua các tệp được tạo bởi Intlayer
.intlayer
```

### Tiện ích mở rộng VS Code

Để cải thiện trải nghiệm phát triển của bạn với Intlayer, bạn có thể cài đặt **Tiện ích mở rộng Intlayer cho VS Code** chính thức.

- [Cài đặt từ VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Tiện ích mở rộng này cung cấp:

- **Tự động hoàn thành** cho các khóa dịch.
- **Phát hiện lỗi thời gian thực** cho các bản dịch bị thiếu.
- **Xem trước nội dung dịch ngay trong dòng**.
- **Hành động nhanh** để dễ dàng tạo và cập nhật các bản dịch.

![Nhấn F12 trên useIntlayer trong Home.tsx để mở tệp nội dung home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Để biết thêm chi tiết về cách sử dụng tiện ích mở rộng, hãy tham khảo [tài liệu Tiện ích mở rộng Intlayer cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md).

- [tài liệu Tiện ích mở rộng Intlayer cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

### Vue Devtools

`vue-intlayer` đăng ký sẵn một bảng **Intlayer** trong [Vue Devtools](https://devtools.vuejs.org/). Mở tab **Vue** trong công cụ phát triển của trình duyệt và chọn **Intlayer** ở thanh bên để xem các từ điển cùng bản dịch theo từng locale, hoặc để chuyển locale hiện tại của ứng dụng.

Khi đã thiết lập [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), các bản dịch văn bản thuần túy cũng có thể được chỉnh sửa trực tiếp từ bảng: thay đổi được ghi lại vào tệp khai báo nội dung của bạn và tải lại nóng ngay trong ứng dụng.

### Đi xa hơn

Để đi xa hơn, bạn có thể triển khai [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) hoặc tách nội dung của bạn ra bên ngoài bằng cách sử dụng [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md).

![Trình soạn thảo trực quan: một văn bản được chọn trong ứng dụng, với giá trị tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha ở bảng bên cạnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng Nuxt?">

Hai lựa chọn thực tế:

- **`@nuxtjs/i18n`**: module lâu đời xây trên `vue-i18n`, tệp locale được tải theo từng trang và có rất nhiều cấu hình. `vue-i18n` không có cách chia message theo namespace, nên mỗi trang đóng gói message của mọi trang khác, và bundle đó cứ lớn dần khi ứng dụng thêm trang.
- **`Intlayer`**: giải pháp tiên tiến nhất. Nội dung được khai báo ở bất kỳ đâu trong codebase ([cạnh từng component hoặc tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md)) và biên dịch lúc build, có kiểu đầy đủ, với định tuyến theo locale, dịch bằng AI, visual editor và Intlayer Studio.

Khác biệt nằm ở nơi đặt nội dung. `@nuxtjs/i18n` gom vào các tệp `locales/*.json`, còn Intlayer đặt nội dung cạnh component hiển thị nó, nên trang chỉ gửi những mục nó dùng và một thư mục tính năng có thể được di chuyển hoặc xóa trọn vẹn. Xem [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md) và [benchmark Vue i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md).

- [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md)
- [Giải pháp i18n tốt nhất cho Vue năm 2027 - Báo cáo Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md)

</Question>
<Question title="i18n làm tăng kích thước bundle Nuxt của tôi bao nhiêu?">

Ít hơn nhiều so với cách thiết lập theo namespace, vì trang không bao giờ tải catalog mà nó không hiển thị. Markup render trên server lấy nội dung ngay trên server, và compiler lúc build thay các lệnh gọi `useIntlayer` bằng đúng các mục từ điển mà component dùng, nên khóa và ngôn ngữ không dùng bị loại bỏ, còn [từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md) chia phần còn lại theo locale. Kích thước thư viện (gzip): 5,3 KiB cho `vue-intlayer`, 27,3 KiB cho `vue-i18n`. Đo trên bản build tĩnh Vite + Vue. Xem [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md).

- [từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [Giải pháp i18n tốt nhất cho Vue năm 2027 - Báo cáo Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/vue.md)

</Question>
<Question title="Tôi có thể di chuyển từ @nuxtjs/i18n hoặc vue-i18n mà không cần viết lại component không?">

Có, và có hai hướng. Bạn có thể di chuyển nội dung dần dần với [hướng dẫn di chuyển @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_nuxtjs_i18n_to_intlayer.md). Hoặc bạn có thể giữ nguyên hoàn toàn API hiện tại: [các adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) cung cấp chính xác cùng API với `vue-i18n`, nhưng được phục vụ bởi các từ điển Intlayer, vì vậy chỉ các import thay đổi còn code component thì không.

- [hướng dẫn di chuyển @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_nuxtjs_i18n_to_intlayer.md)
- [các adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) giữ cho các tệp `/messages/{locale}/{namespace}.json` của bạn là nguồn sự thật duy nhất và tạo các từ điển Intlayer từ chúng theo cả hai hướng. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md) làm điều tương tự cho các catalog gettext, và [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) cho phép bạn chia nội dung theo ngôn ngữ thay vì nhóm các locale trong một tệp.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. Chạy `npx intlayer extract` và Intlayer sẽ đọc các tệp của bạn, trích xuất các chuỗi dành cho người dùng và tạo tệp `.content` bên cạnh mỗi tệp, nhờ đó bạn xem lại diff thay vì sao chép chuỗi vào catalog thủ công. Xem [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md).

- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Để tự động hóa hoàn toàn, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) làm việc tương tự lúc build trên mã JSX, TSX, Vue và Svelte, tạo từ điển sau mỗi thay đổi nên không phải quản lý khóa thủ công. Nó hoạt động bằng phân tích tĩnh, nên các chuỗi chỉ tồn tại lúc runtime nằm ngoài tầm với, và cần vài chú thích để phân biệt văn bản người dùng nhìn thấy với logic ứng dụng.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

</Question>
<Question title="Có những công cụ editor và AI agent nào có sẵn?">

Năm công cụ, tất cả đều là tùy chọn:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)**: nhảy từ khóa `useIntlayer` đến tệp nội dung khai báo nó, trích xuất nội dung từ component, và chạy build, fill, test, push, pull từ command palette hoặc tab Intlayer riêng.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**: khả năng tương tự trong mọi trình soạn thảo hỗ trợ LSP, gồm go to definition, find all references, xem trước giá trị bản dịch khi hover, tự động hoàn thành khóa và trường, và cảnh báo khi một khóa chưa được khai báo ở đâu. Nó cũng nhận ra các lệnh gọi `i18next`, `react-i18next`, `next-intl` và `use-intl`, hữu ích khi bạn đang chuyển đổi.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)**: cung cấp tài liệu và CLI của Intlayer cho Cursor, VS Code, Claude Desktop, Claude Code và ChatGPT, để trợ lý trả lời theo tài liệu hiện hành thay vì đoán, và có thể tự chạy các lệnh như `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**: các skill chuyên biệt như `intlayer-config`, `intlayer-cli` và `intlayer-content`, cùng một skill cho mỗi framework, dạy agent cách thiết lập định tuyến của bạn và các loại node nội dung.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)**: `no-raw-text` đánh dấu chuỗi viết cứng, kèm các quy tắc khác cho khóa từ điển tĩnh và nội dung không dùng.

</Question>
<Question title="Intlayer có hoạt động với server side rendering và tạo tĩnh trong Nuxt không?">

Có. Nội dung được phân giải trong SSR và trong `nuxt generate`, nên các trang prerender chứa sẵn markup đã dịch thay vì tải catalog ở client. Module `nuxt-intlayer` tự nối provider và việc phát hiện locale cho bạn.

</Question>
<Question title="Tôi có bắt buộc phải đưa locale vào URL không?">

Không. `routing.mode` chấp nhận `"prefix-no-default"` (mặc định, `/about` và `/fr/about`), `"prefix-all"`, `"no-prefix"`, và `"search-params"`, và `routing.domains` ánh xạ mỗi locale tới domain riêng của nó. Xem [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Question>
<Question title="Làm cách nào để quản lý metadata SEO và thẻ hreflang trong Nuxt?">

Bước 10 của hướng dẫn này nói về metadata: các giá trị `useHead` đã bản địa hóa lấy từ từ điển của bạn. `getMultilingualUrls` tạo URL `hreflang` cho mọi locale đã khai báo, còn `generateSitemap` ghi sitemap đa ngôn ngữ, gồm cả `x-default`.

</Question>
<Question title="Làm cách nào để tạo bộ chuyển đổi ngôn ngữ giữ nguyên trang hiện tại?">

Dùng `useLocale` để lấy locale đang dùng và các locale có sẵn, cùng component liên kết bản địa hóa ở bước 9 để điều hướng giữ nguyên ngôn ngữ hiện tại. `getLocalizedUrl` viết lại đường dẫn hiện tại sang locale đích, nên khi đổi ngôn ngữ người đọc vẫn ở cùng route.

</Question>
<Question title="Làm cách nào để tự động dịch ứng dụng Nuxt bằng AI?">

Chạy `npx intlayer fill`. Các bản dịch còn thiếu được điền bằng LLM bạn chọn với nhà cung cấp và API key của bạn, và `--git-diff` giới hạn lần chạy ở nội dung thay đổi trên nhánh. Xem [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md) và [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md).

- [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)
- [Tích hợp CI/CD của Intlayer cho bản dịch](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md)

</Question>
<Question title="Intlayer có hỗ trợ dạng số nhiều, giới tính và rich text trong template Vue không?">

Có: [dạng số nhiều](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md), [nội dung theo giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md), điều kiện, [chèn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md) và [bộ định dạng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md) cho số, ngày tháng và tiền tệ.

- [dạng số nhiều](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md)
- [nội dung theo giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md)
- [chèn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md)
- [Formatter: số, ngày và tiền tệ theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md)

</Question>
<Question title="Làm thế nào người dịch có thể chỉnh sửa nội dung mà không cần chạm vào mã nguồn?">

Thông qua [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), cho phép bất kỳ ai chỉnh sửa văn bản trực tiếp trên ứng dụng đang chạy, hoặc qu[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md), giúp tách biệt nội dung để cập nhật mà không cần triển khai lại mã nguồn.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Question>
<Question title="Intlayer có phải là mã nguồn mở và miễn phí không?">

Có, theo giấy phép Apache 2.0, bao gồm cả mục đích thương mại. Studio lưu trữ trên đám mây là một dịch vụ trả phí tùy chọn và cũng có thể [tự lưu trữ (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [tự lưu trữ (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>

</FAQ>
