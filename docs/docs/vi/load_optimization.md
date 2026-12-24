---
createdAt: 2026-12-03
updatedAt: 2026-12-23
priority: 8
title: "Tối ưu tải - Hiển thị bản dịch động mà không phải chờ"
description: "Tìm hiểu cách Intlayer tải sớm từ điển động để hiển thị văn bản ngay khi tải lần đầu, điều hướng phía client và đổi locale, không hiện fallback tải."
keywords:
  - Tối ưu tải
  - Từ điển động
  - Suspense
  - Hydration
  - Tải trước
  - Intlayer
  - Next.js
  - TanStack Start
  - React Router
  - Nuxt
  - SolidStart
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Trang Svelte, Lit, vanilla và Solid chờ từ điển trước khi hydrate; collection và variant được tải trước"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Thêm preload chunk do server thông báo cho TanStack Start, React Router, Nuxt và SolidStart. Tạo tài liệu: gom chunk, tải trước sớm, chờ khi điều hướng và truyền từ server sang client trong Next.js"
author: aymericzip
---

# Tối ưu tải: hiển thị bản dịch động mà không phải chờ

[Tối ưu bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) quyết định người dùng tải **những gì**: chỉ nội dung trang hiện tại theo locale hiện tại. Tối ưu tải quyết định nội dung đến **khi nào**, để trang không phải chờ.

- [Tối ưu bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)

**Bạn không cần cấu hình gì.** Mọi thứ ở đây tự động áp dụng trong build production. Vẫn gọi `useIntlayer` từ cùng import, không cần liệt kê từ điển mà trang sử dụng.

## Mục lục

<TOC />

## Vì sao việc tải quan trọng trong chế độ động

Với `importMode: 'static'` (mặc định), nội dung component được nhúng vào chunk JavaScript. Văn bản đã sẵn sàng khi render.

Với `importMode: 'dynamic'`, mỗi từ điển được tách thành chunk JSON nhỏ theo locale. Người đọc trang tiếng Anh không tải nội dung tiếng Pháp. Đổi lại, phải tải chunk trước khi component hiển thị văn bản.

Nếu không tối ưu, việc tải chỉ bắt đầu lúc render component. Trang đi qua các bước sau:

<Steps spacing="sm">
<Step number={1}>

JavaScript của route được tải và thực thi.

</Step>
<Step number={2}>

Component render và yêu cầu từ điển.

</Step>
<Step number={3}>

Từ điển chưa có: component tạm dừng và hiển thị fallback tải (hoặc không hiển thị gì).

</Step>
<Step number={4}>

Từ điển đến, component render lại với văn bản.

</Step>
</Steps>

Người dùng nhìn thấy bước 3. Trong React 19, bước này tốn ít nhất **300 ms**: sau khi hiện fallback Suspense, React giữ nội dung thêm 300 ms để tránh nhấp nháy, dù từ điển đến chỉ sau 10 ms.

Có thể phải chờ ở ba thời điểm:

| Thời điểm                         | Khi chưa tối ưu tải                                                                                                                       |
| :-------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| **Tải lần đầu (SSR + hydration)** | Server đã render văn bản trong HTML, nhưng trình duyệt chỉ phát hiện từ điển khi JavaScript chạy, rồi phải chờ chúng trước khi hydration. |
| **Điều hướng phía client**        | Nhấp liên kết render trang mới trước khi từ điển đến, nên hiện fallback.                                                                  |
| **Đổi locale**                    | Phải tải từ điển locale mới trước khi đổi văn bản.                                                                                        |

Tối ưu tải loại bỏ hai lần chờ đầu và rút ngắn tối đa lần thứ ba.

![Không có tối ưu tải, dictionary được tải sau khi component render, phía sau một fallback. Khi có, nó được tải cùng lúc với JavaScript của route và không hiện fallback](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/load_timeline.svg?raw=true)

## Intlayer làm gì

Với mọi framework, Intlayer áp dụng ba ý tưởng:

1. **Bắt đầu tải sớm**, ngay khi code cần từ điển được tải, không đợi component render.
2. **Chờ nội dung trước khi hiện trang**, để trang luôn có văn bản.
3. **Tận dụng những gì server biết**: server đã render trang, nên có thể gửi các từ điển nó đã đọc (Next.js) hoặc báo cho trình duyệt cần tải ngay những từ điển nào (framework server dựa trên Vite).

Nền tảng là các file tạo ra cho mỗi từ điển động: một JSON cho mỗi locale và file đầu vào ánh xạ locale tới loader.

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

Khi build, lời gọi `useIntlayer` được viết lại để đọc file đầu vào đó:

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

Framework quyết định khi nào gọi loader và render trang. Đây là điểm các cách tiếp cận khác nhau.

<Tabs>
 <Tab label="Vite" value="vite">

### Vite (ứng dụng một trang)

Áp dụng cho ứng dụng React, Vue, Svelte, Solid, Preact, Lit và vanilla dùng Vite.

**1. Một request cho mỗi phần trang.** Khi build, Intlayer gom từ điển của mỗi trang lazy-load thành một chunk cho mỗi locale. Từ điển dùng chung nằm trong chunk chính hoặc chunk chỉ dùng chung giữa các trang liên quan. Trang không tải nội dung của trang khác.

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. Bắt đầu tải cùng code của trang.** Mỗi module đầu vào của từ điển tải locale của khách ngay khi được thực thi:

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. Router chờ nội dung.** Intlayer bọc `import()` của ứng dụng: tải trang cũng tải từ điển và chỉ hoàn tất Promise khi chúng có trong bộ nhớ:

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

Chunk từ điển được yêu cầu cùng lúc với code trang. Trang render khi cả hai sẵn sàng, không có fallback. Nếu router prefetch khi hover, từ điển cũng được tải trước.

**4. Trang đầu được tải trước từ HTML.** Intlayer thêm script nhỏ vào `index.html` để phát hiện locale và tải từ điển ban đầu song song với JavaScript chính:

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

**5. Svelte, Lit, vanilla và Solid chờ trước lần render đầu tiên.** React, Preact và Vue giữ văn bản của server trên màn hình khi từ điển đang tải. Các framework khác sẽ xóa nó, nên file chính của bạn chờ từ điển của trang đầu, vốn đã được HTML yêu cầu:

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

Bước chờ này dùng `await` cấp cao nhất, được `build.target` mặc định của Vite hỗ trợ. Với target cũ hơn (ví dụ `es2020`), trang render ngay và văn bản hiện ra khi từ điển tải xong.

**6. Collection và variant cũng được tải trước.** Mỗi mục có chunk riêng. Trong ứng dụng Svelte, Lit, vanilla và Solid, Intlayer tải trước các mục được nêu trong code, như `useIntlayer("hero", { variant: "promo" })`. Khi selector chỉ biết được lúc chạy, như `() => ({ variant })`, Intlayer tải trước:

- variant `default`, nếu có;
- nếu không, tất cả variant, tối đa năm;
- không gì cả với một mục của collection, để một mục không bao giờ tải cả collection.

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

TanStack Start dựa trên Vite nên có các tối ưu của tab **Vite**: gom chunk, tải cùng code và `import()` chờ từ điển.

TanStack Router tách route thành chunk riêng và tải qua `import()`. Intlayer bọc lời gọi này để route chỉ sẵn sàng khi từ điển đã tải xong:

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**Điều hướng phía client.** Với `defaultPreload: "intent"`, hover liên kết tải trước code route và từ điển. Nhấp chuột hiển thị trang ngay.

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**Tải lần đầu.** Server render trang có văn bản, và thông báo trong `<head>` các chunk từ điển mà trang đã đọc, theo locale của khách:

```html fileName="HTML sent by the server (simplified)"
<head>
  <link
    rel="modulepreload"
    href="/assets/intlayer-about-194f8g-fr-Cm4jlUiY.js"
  />
  <link
    rel="modulepreload"
    href="/assets/index-ntXB9wJr.js"
    fetchpriority="low"
  />
</head>
```

Trình duyệt tải chúng song song với code của route, nên khi hydration thì chúng đã sẵn: không thêm round trip, không fallback. Chi phí là một thẻ HTML cho mỗi chunk, không thêm JavaScript ở trình duyệt.

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router, Nuxt, SolidStart

Các framework này dựa trên Vite nên có cùng tối ưu build của tab **Vite**: gom chunk và bắt đầu tải ngay khi code trang được tải.

**Tải lần đầu.** Như TanStack Start, server thông báo các chunk từ điển mà trang đã đọc, theo locale của khách, qua cơ chế head riêng của framework:

| Framework        | Kênh                                                         |
| :--------------- | :----------------------------------------------------------- |
| **React Router** | `preloadModule` của React 19, được đưa lên `<head>`          |
| **Nuxt**         | Trình quản lý head của Nuxt, với `cdnURL` hoặc `app.baseURL` |
| **SolidStart**   | Asset server của Solid, được chèn vào `<head>`               |

Trình duyệt tải các chunk cùng với JavaScript của trang, nên hydration không phải chờ chúng.

**Điều hướng phía client.** Nuxt và SolidStart tải mỗi trang bằng một `import()` được Intlayer bọc lại, nên trang render cùng với dictionary của nó. React Router tải module route từ runtime riêng, nên dictionary được yêu cầu khi module route chạy. Việc này thêm một round trip, trong lúc đó trang trước vẫn hiển thị: không fallback.

> Astro build server trước client nên server không biết tên chunk phía client: trang của nó vẫn hydrate như trước, tải từ điển khi code của island chạy. SvelteKit chưa có cơ chế thông báo từ server, nhưng trang của nó chờ từ điển trước khi hydrate: tốn thêm một round trip, và văn bản vẫn ở trên màn hình.

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` thiết lập mọi thứ. Không cần thêm gì vào component hay layout.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. Điều hướng phía client.** Chỉ trong bundle trình duyệt, Intlayer buộc mỗi module đầu vào từ điển chờ locale hiện tại trước khi tải hoàn tất:

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js chờ module trang tiếp theo trước khi hiển thị, kể cả khi prefetch. Trang render với văn bản, không fallback. Prefetch của `<Link>` tải từ điển trước khi nhấp.

**2. Tải lần đầu (truyền từ server sang client).** Server đọc từ điển của client component để tạo HTML. Intlayer gửi chúng trong luồng HTML để trình duyệt không tải lại:

1. Khi render phía server, Intlayer ghi nhận các từ điển động được client component đọc theo locale hiện tại.
2. Ghi chúng vào script inline nhỏ trước markup sử dụng chúng.
3. Trong trình duyệt, component đọc nội dung từ script. Hydration bắt đầu mà không cần request từ điển.

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

Script chỉ chứa nội dung trang thực sự đọc, theo locale hiện tại. Không bao gồm từ điển do server component đọc vì văn bản đã có trong HTML. Bạn giảm request, không giảm byte.

> Các tối ưu này cần Next.js 15 với webpack, hoặc Next.js 16 với webpack hay Turbopack. Next.js 14, và Next.js 15 với Turbopack, không có tối ưu nào trong số đó.

 </Tab>
</Tabs>

## Hỗ trợ theo framework

| Framework                                                  | Gom nhóm | Tải sớm | Điều hướng không fallback | Tải lần đầu không phải chờ |
| :--------------------------------------------------------- | :------: | :-----: | :-----------------------: | :------------------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, vanilla) |    ✅    |   ✅    |            ✅             |             ➖             |
| **TanStack Start**                                         |    ✅    |   ✅    |            ✅             |     ✅ (preload chunk)     |
| **React Router**                                           |    ✅    |   ✅    |    ✅ (+1 round trip)     |     ✅ (preload chunk)     |
| **Nuxt**                                                   |    ✅    |   ✅    |            ✅             |     ✅ (preload chunk)     |
| **SolidStart**                                             |    ✅    |   ✅    |            ✅             |     ✅ (preload chunk)     |
| **Astro**                                                  |    ✅    |   ✅    |            ➖             |             ❌             |
| **Next.js 16** (Turbopack và webpack)                      |    ➖    |   ✅    |            ✅             |  ✅ (nội dung trong HTML)  |
| **Next.js 15** (webpack)                                   |    ➖    |   ✅    |            ✅             |  ✅ (nội dung trong HTML)  |
| **Next.js 14**, và **15** với Turbopack                    |    ➖    |   ❌    |            ❌             |             ❌             |

- ➖: không áp dụng. SPA Vite không có render server, site Astro điều hướng giữa các trang đầy đủ, còn Next.js tự gom chunk.
- SvelteKit có các tối ưu build của tab **Vite**, và trang của nó hydrate khi từ điển đã có trong bộ nhớ. Thời gian cần cho việc này chưa được đo.
- **Preload chunk**: server thông báo các chunk từ điển của trang, trình duyệt tải chúng cùng JavaScript của trang. **Nội dung trong HTML**: server gửi chính nội dung, nên trình duyệt không cần request nào.

## Kết quả đo

Đo trên build production với độ trễ mạng 50 ms:

| Kịch bản                        | Trước                       | Sau                     |
| :------------------------------ | :-------------------------- | :---------------------- |
| Next.js 16, điều hướng client   | 307 ms, có fallback         | 4–10 ms, không fallback |
| Next.js 16, hydration trang SSR | ~345 ms, có request từ điển | ~262 ms, không request  |
| SPA Vite, điều hướng client     | 361 ms, có fallback         | 58 ms, không fallback   |
| TanStack Start, hydration       | 210 ms                      | 168 ms (tĩnh: 170 ms)   |
| React Router, hydration         | 181 ms                      | 137 ms (tĩnh: 135 ms)   |
| Nuxt, hydration                 | 241 ms                      | 185 ms (tĩnh: 184 ms)   |
| SolidStart, hydration           | 192 ms                      | 133 ms (tĩnh: 128 ms)   |

Hydration của các framework server dựa trên Vite được đo qua HTTP/2. Chi phí runtime khoảng **100 đến 170 byte** JavaScript mỗi trang ở chế độ động và **bằng không** ở chế độ tĩnh. Preload chunk của các framework server dựa trên Vite không thêm chút JavaScript nào, chỉ một thẻ `<link>` cho mỗi chunk trong HTML.

## Đổi locale

Khi khách đổi locale, Intlayer tải từ điển locale mới cho trang hiện tại, một request mỗi phần trang, rồi cập nhật văn bản.

Intlayer không tải trước locale khác. Đa số khách không đổi ngôn ngữ. Tải tất cả sẽ triệt tiêu lợi ích chính của chế độ động: chỉ tải locale của khách.

Trên Next.js, nội dung đã chuyển cho locale trước vẫn nằm trong HTML nhưng không bao giờ được hiển thị: mỗi dictionary được lưu theo key **và** locale (`about-page.fr`, `about-page.es`), nên component tiếng Tây Ban Nha chỉ đọc nội dung tiếng Tây Ban Nha.

## Thực hành tốt

- **Gom theo phần trang, không theo component nhỏ.** Một từ điển cho mỗi phần (header, bảng giá, FAQ) giảm request và tạo chunk hợp lý. Các file `.content` cùng key được Intlayer gộp lại.
- **Giữ nội dung nhỏ, dùng khắp nơi ở chế độ tĩnh.** Thanh điều hướng và footer chung ít hưởng lợi từ chế độ động. Dùng `importMode: 'static'` cho chúng và `'dynamic'` cho nội dung dài, ứng dụng nhiều locale.
- **Để router prefetch.** Tải trước khi hover hoặc khi trang xuất hiện trong vùng nhìn cũng tải từ điển, nên nhấp là render ngay.
- **Kiểm tra tab mạng.** Ở production, chunk từ điển phải tải cùng JavaScript khi điều hướng. Trang Next.js render ở server phải hydrate mà không request từ điển, còn trang TanStack Start, React Router, Nuxt hoặc SolidStart phải liệt kê các chunk từ điển dưới dạng `<link rel="modulepreload">` trong HTML.
- **Phục vụ qua HTTP/2.** Với HTTP/1.1, trình duyệt mở sáu kết nối mỗi host. Trang đã tải trước sáu script (như Nuxt thường làm) sẽ làm request thứ bảy, dù là gì, chậm thêm một round trip.

## Câu hỏi thường gặp

<FAQ>

<Question title="Có cần đổi code hoặc cấu hình không?">

Không. Tiếp tục gọi `useIntlayer` từ package cũ. Với Next.js, chỉ cần bọc cấu hình bằng `withIntlayer` để cài đặt mọi thứ đã mô tả.

</Question>
<Question title="Có áp dụng khi phát triển không?">

Không. Các tối ưu chạy trong build production. Khi phát triển, từ điển tải theo nhu cầu để rebuild nhanh.

</Question>
<Question title="Truyền từ server sang client có làm HTML lớn hơn không?">

Tăng nhẹ, bằng phần nội dung trình duyệt dù sao cũng phải tải. Chỉ gồm từ điển động locale hiện tại được client component đọc khi render server. Từ điển của server component Next.js không được đưa vào vì văn bản đã có trong HTML.

</Question>
<Question title="Vì sao trang Nuxt hoặc TanStack Start của tôi vẫn request từ điển khi tải lần đầu?">

Server thông báo trước chúng nhưng không gửi nội dung. Chúng được tải cùng lúc với JavaScript của trang, nên hydration không phải chờ. Gửi nội dung trong HTML như Next.js sẽ đòi hỏi server giữ đúng chunk mà trình duyệt đọc, trong khi các bản build server của Vite đọc toàn bộ dictionary.

</Question>
<Question title="Có giống `getStaticProps` không?">

Cùng nguyên tắc: server chuyển dữ liệu đã dùng cho trình duyệt để không phải tải lại. Nhưng bạn không cần viết code. Intlayer phát hiện từ điển đã đọc khi render và gửi đúng những từ điển đó.

</Question>
<Question title="Có giúp ích cho chế độ tĩnh không?">

Chế độ tĩnh không cần: nội dung đã nằm trong JavaScript của component, không phải chờ. Tối ưu tải giúp chế độ động hiển thị như chế độ tĩnh mà vẫn giữ dung lượng tải nhỏ hơn.

</Question>

</FAQ>
