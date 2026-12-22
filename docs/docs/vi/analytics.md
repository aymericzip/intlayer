---
createdAt: 2026-07-08
updatedAt: 2026-12-20
priority: 8
title: "Intlayer Analytics: mức hiển thị nội dung và A/B test"
description: Khám phá cách @intlayer/analytics theo dõi lượt xem trang/ngôn ngữ và lượt hiển thị nội dung, cũng như cách sử dụng nó để chạy thử nghiệm A/B trên nội dung Intlayer của bạn.
keywords:
  - Analytics
  - A/B Testing
  - Audience
  - Internationalization
  - Documentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` thay thế `useConversion()` và `useExperiment()`: thử nghiệm đến từ flag, mục tiêu được gán tự động"
  - version: 10.0.0
    date: 2026-12-13
    changes: "Chuyển các export Analytics sang entry point `/analytics` (ví dụ `react-intlayer/analytics`) và xóa khỏi gốc của package"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Bật phân tích theo mặc định khi `@intlayer/analytics` được cài đặt"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, gói @intlayer/analytics, theo dõi ở cấp độ provider/node, thử nghiệm A/B, dashboard"
author: aymericzip
---

# Tài liệu Intlayer Analytics

`@intlayer/analytics` là một gói đồng hành tùy chọn cho bạn biết **chính xác nội dung nào được hiển thị** cho khách truy cập của bạn (trang nào, bằng ngôn ngữ (locale) nào và đoạn nội dung được dịch cụ thể nào) để bạn có thể hiểu rõ khán giả của mình và chạy **thử nghiệm A/B trên nội dung**.

## Mục lục

<TOC/>

## Những gì nó theo dõi

`@intlayer/analytics` gom nhóm ba loại sự kiện ẩn danh thành các batch:

| Sự kiện            | Bắt ở đâu                                            | Cho bạn biết điều gì                                                                                                                                             |
| ------------------ | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | Cấp độ Provider (`IntlayerProvider`)                 | Trang và ngôn ngữ nào mà một phiên (session) đã xem, khi tải lần đầu, khi chuyển hướng (route change) hoặc chuyển ngôn ngữ.                                      |
| `content_exposure` | Cấp độ Node (`useIntlayer` / plugin trình biên dịch) | Khóa từ điển (dictionary key) / đường dẫn khóa nào thực sự được giải quyết và hiển thị, và nếu là một phần của thử nghiệm, thì đó là **biến thể (variant)** nào. |
| `conversion`       | Bất cứ nơi nào bạn gọi `track()`                     | Một mục tiêu đạt được (đăng ký, nhấp, mua hàng…), cũng được tính cho nhánh của mỗi thử nghiệm đang chạy.                                                         |

Các sự kiện được thu thập trong bộ nhớ và được gửi dưới dạng một **yêu cầu batch duy nhất khoảng 20 giây một lần**, không bao giờ gửi trên mỗi lần gõ phím hoặc mỗi lần render, do đó, analytics không bao giờ ảnh hưởng đến thời gian render đầu tiên hoặc thêm một yêu cầu cho mỗi tương tác.

## Cách nó hỗ trợ thử nghiệm A/B trên nội dung

Các [thử nghiệm](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md) quyết định mỗi khách truy cập nhận giá trị nào của một flag, và do đó nhận [biến thể](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/variants.md) nào của nội dung. Analytics khép kín vòng lặp mà không cần thêm code:

1. Mỗi lượt xem trang ghi lại nhánh của từng thử nghiệm mà khách truy cập tham gia.
2. Mỗi khách truy cập đạt mục tiêu `track()` được tính một lần cho các nhánh đó, dù ở trang nào.
3. Trang thử nghiệm trên dashboard so sánh các nhánh và cho bạn biết khi nào một nhánh thắng.

- [Kiểm thử A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md)

## Vì sao nên dùng Intlayer Analytics thay vì Google Analytics?

Google Analytics đếm lưu lượng truy cập. Intlayer Analytics còn cho bạn biết mỗi khách truy cập đã thấy nội dung nào và bản dịch nào, ngay trên nền tảng nơi bạn chỉnh sửa nội dung đó.

<AccordionGroup>
<Accordion header="Nhẹ">

Client chỉ nặng **khoảng 3,5 KB sau gzip**, được tải lazy từ chính bundle của bạn và gửi **một request gộp duy nhất khoảng mỗi 20 giây**. Google Analytics tải `gtag.js` từ một domain bên thứ ba: khoảng 150 KB đã nén, tức 450 KB JavaScript cần parse (đo vào tháng 12/2026).

</Accordion>
<Accordion header="Nền tảng all-in-one">

Nội dung, bản dịch, variant, A/B test, chuyển đổi và analytics nằm trong **một dashboard và một API duy nhất**. Google Analytics không còn A/B testing kể từ khi Google Optimize ngừng hoạt động vào tháng 9/2023, nên bạn cần thêm một công cụ thứ hai và đoạn code để kết nối hai bên.

</Accordion>
<Accordion header="Xây dựng cho ứng dụng đa ngôn ngữ">

Intlayer ghi lại **locale mà ứng dụng của bạn thực sự phục vụ**, trong khi chiều Ngôn ngữ của Google Analytics phản ánh cài đặt trình duyệt. Locale và quốc gia là hai báo cáo riêng, vì không phải người nói tiếng Pháp nào cũng sống ở Pháp. Mỗi lần hiển thị (exposure) đều ghi rõ key từ điển, locale và variant được hiển thị, để bạn thấy bản dịch nào hiệu quả.

</Accordion>
<Accordion header="Quyền riêng tư">

**Không dùng cookie**, trong khi Google Analytics đặt cookie `_ga` tồn tại hai năm. ID phiên là riêng cho từng tab và được xoay vòng; backend chỉ lưu hash SHA-256 của nó, không bao giờ lưu địa chỉ IP, và chỉ định vị khách truy cập ở cấp quốc gia. Không có gì được chia sẻ với Google, và bạn có thể [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md) backend để giữ dữ liệu trên hạ tầng của riêng mình. Rollout của flag và các thử nghiệm thêm một cookie ẩn danh duy nhất, `INTLAYER_VISITOR`, để giữ mỗi khách truy cập ở cùng một nhánh.

</Accordion>
<Accordion header="Plug and play">

Không thẻ script, không tag manager, không code sự kiện. Cài `@intlayer/analytics`: provider Intlayer mà bạn đã mount sẵn sẽ ghi lại lượt xem trang, việc đổi locale và các lần hiển thị nội dung, dùng cấu hình `editor` hiện có của bạn.

</Accordion>
<Accordion header="Lịch sử dài hạn">

Tổng số theo ngày của lượt xem trang, lượt hiển thị nội dung và chuyển đổi **không bao giờ hết hạn**, nên bạn có thể so sánh theo từng năm. Người dùng hoạt động bao phủ 400 ngày gần nhất. Với các thuộc tính Google Analytics 4 tiêu chuẩn, dữ liệu cấp sự kiện dùng trong phần khám phá chỉ được lưu tối đa 14 tháng.

</Accordion>
<Accordion header="Agent AI">

Với một access key, [máy chủ MCP của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md) cung cấp cho agent AI của bạn cả analytics lẫn từ điển. Agent có thể tìm ra locale đang kém hiệu quả, viết lại bản dịch hoặc call to action của nó, rồi đọc kết quả A/B test.

</Accordion>
</AccordionGroup>

## Cài đặt

`@intlayer/analytics` là **phụ thuộc tùy chọn** của mọi gói framework (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), nên hầu hết dự án đã có sẵn. Hãy cài đặt tường minh nếu thiết lập của bạn bỏ qua các phụ thuộc tùy chọn (`npm install --no-optional`, …):

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

Chỉ cần cài gói là đủ để bật phân tích: `analytics.enabled` mặc định là `true`, và `@intlayer/config` sẽ chuyển thành `false` bất cứ khi nào không tìm thấy gói trong dự án của bạn. Nếu bạn không cài đặt nó, mọi điểm tích hợp (integration point) sẽ được coi là một hành động trống (no-op), xem phần [Không tốn phí khi không được cài đặt](#khong-ton-phi-khi-khong-duoc-cai-dat) bên dưới.

## Cấu hình

Phân tích không cần cấu hình để bắt đầu: nó **được bật theo mặc định** và **tái sử dụng khối cấu hình `editor` sẵn có** cho endpoint và khóa dự án.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: "your-client-id", // Cũng được sử dụng làm khóa dự án analytics
    clientSecret: "your-client-secret",
  },
  studio: {
    backendURL: "https://back.intlayer.org", // Cũng được sử dụng làm điểm cuối nhận dữ liệu (ingestion endpoint) cho analytics
  },
};

export default config;
```

- `studio.backendURL`: URL cơ sở mà các sự kiện analytics được gửi đến (`POST {backendURL}/api/analytics/events`).
- `auth.clientId`: khóa dự án công khai được gắn vào mọi sự kiện được thu nhận. Nó cũng đóng vai trò là **công tắc bật (enable switch)**: analytics hoàn toàn bị vô hiệu hóa (và được loại bỏ bằng tree-shaking, xem bên dưới) cho đến khi `clientId` được định cấu hình.

Nếu bạn tự lưu trữ (self-host) Intlayer, analytics sẽ tự động trỏ đến phiên bản của riêng bạn vì nó dùng chung `studio.backendURL`.

### Cách tắt (opt-out)

Khối `analytics` tùy chọn cho phép tinh chỉnh, hoặc tắt hẳn, việc thu thập:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // Mặc định: true, loại toàn bộ tích hợp khỏi gói ứng dụng
    flushInterval: 20_000, // Số mili giây giữa hai lần gửi theo lô
    sampleRate: 1, // Tỷ lệ phiên được ghi lại, từ 0 (không) đến 1 (tất cả)
  },
};

export default config;
```

Gỡ cài đặt `@intlayer/analytics` có tác dụng tương tự `enabled: false`. Xem [tài liệu tham chiếu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md#analytics-configuration) để biết danh sách đầy đủ các trường.

- [tài liệu tham chiếu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md#analytics-configuration)

## Cách sử dụng

### Tự động theo dõi ở cấp độ provider

Không cần thay đổi mã nguồn. Khi `@intlayer/analytics` đã được cài đặt và `auth.clientId` được cấu hình, `IntlayerProvider` sẽ tự động:

- khởi tạo analytics client khi mount,
- ghi lại một `page_view` ở lần tải ban đầu,
- ghi lại một `page_view` mỗi khi thay đổi ngôn ngữ,
- bắt đầu vòng lặp flush ~20 giây và flush mọi sự kiện còn lại khi unmount / đóng tab (thông qua `navigator.sendBeacon`, với fallback là `fetch(..., { keepalive: true })`).

Điểm khởi đầu khác nhau tùy theo framework, nhưng trong mọi trường hợp đều là nơi bạn đã dùng để thiết lập Intlayer, nên không cần thêm gì cả:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` gắn (mount) provider phân tích ở bên trong.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer` xuất lại `IntlayerProvider` của React, nên analytics cũng được kết nối theo cách tương tự.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    Plugin `intlayer` đăng ký các hook analytics vào vòng đời của component gốc.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > Với Nuxt, `nuxt-intlayer` sẽ cài đặt plugin này giúp bạn: không cần làm gì thêm.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` khởi động analytics từ component thiết lập Intlayer.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import type { Snippet } from "svelte";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      $effect(() => {
        setupIntlayer(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider` gắn (mount) provider phân tích ở bên trong.

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider` gắn provider phân tích theo kiểu lazy, nhờ đó chunk này không nằm trên critical path.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()` đã bao gồm sẵn `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > Chỉ dùng riêng `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) nếu bạn quản lý các provider một cách độc lập.

  </Tab>
</Tabs>

### Tự động theo dõi ở cấp độ node

Mỗi khi `useIntlayer` phân giải một phần nội dung để hiển thị, trình thông dịch sẽ báo cáo một sự kiện `content_exposure` cho chính xác `dictionaryKey` + đường dẫn khóa + ngôn ngữ đó, một lần nữa, không cần thay đổi mã. Các lần hiển thị lặp lại của cùng một node trong cùng một cửa sổ flush sẽ được gộp lại thành một sự kiện duy nhất với thuộc tính `count`, vì vậy một danh sách hiển thị lại (re-render) 50 lần sẽ không gửi 50 sự kiện.

### Theo dõi mục tiêu

Gọi `track()` tại nơi khách truy cập đạt mục tiêu: đăng ký, nhấp vào call to action, mua hàng. `useTracker()` được export từ mọi package framework, với cùng một signature:

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

Truyền một giá trị để cộng dồn theo mục tiêu, chẳng hạn doanh thu: `track("purchase", { value: 49 })`.

Mỗi mục tiêu xuất hiện trong mục **Tín hiệu** của trang Analytics. Khi khách truy cập tham gia một [thử nghiệm](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md), mục tiêu cũng được tính cho nhánh họ nhận: không cần truyền gì thêm.

- [Kiểm thử A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md)

## Quyền riêng tư & Hiệu suất

- **Ẩn danh theo thiết kế (Anonymous by design)**: các phiên được xác định bằng một id xoay vòng (rotating id); máy chủ (backend) chỉ lưu trữ **mã băm SHA-256** của id đó, không bao giờ lưu trữ id thô và không bao giờ lưu trữ địa chỉ IP.
- **Thử nghiệm**: id `INTLAYER_VISITOR` chỉ được gửi cùng các lượt hiển thị và mục tiêu của thử nghiệm, nên mỗi khách truy cập chỉ được tính một lần.
- **Vị trí là tương đối**: chỉ có mã quốc gia, bắt nguồn từ các tiêu đề vị trí địa lý của CDN (ví dụ: `cf-ipcountry`, `x-vercel-ip-country`, ...), không có IP nào được đọc hoặc lưu trữ.
- **URL loại trừ tham số tìm kiếm (search params)** theo mặc định, do đó các chuỗi truy vấn (query strings) không bao giờ bị thu thập.
- **Lấy mẫu (Sampling)**: `sampleRate` cho phép bạn chỉ giữ lại một phần nhỏ các sự kiện hiển thị nội dung trên các ứng dụng có lưu lượng truy cập cao.
- **Xử lý theo batch**: một yêu cầu được gửi sau khoảng 20 giây (`flushInterval`), hoặc sớm hơn nếu bộ đệm bị đầy (`maxBufferSize`), không bao giờ gửi một yêu cầu cho mỗi sự kiện.

### Không tốn phí khi không được cài đặt

Khi chưa cài `@intlayer/analytics`, khi `analytics.enabled: false`, hoặc khi không có `auth.clientId`, phần tích hợp bị loại khỏi bundle lúc build: không thêm code, không request, không lỗi.

Các phiên trong trình chỉnh sửa trực quan Intlayer không bao giờ được tính.

## Dashboard: Trang Analytics

Sau khi dự án của bạn đã thu thập các sự kiện, trang **Analytics** trong [Intlayer Studio](https://studio.intlayer.org/analytics) (hiển thị ở thanh bên sau khi dự án được chọn) sẽ hiển thị:

- **Người dùng đang hoạt động (Active users)**: số lượng khách truy cập duy nhất trong khoảng thời gian cuộn (rolling window) đã chọn (7 / 30 / 90 ngày).
- **Người dùng hôm nay** và **người dùng trong 7 ngày qua**.
- **Lượt xem trang (Page views)** trong khoảng thời gian đã chọn.
- Một **biểu đồ diễn biến (evolution graph)** của số khách truy cập duy nhất hàng ngày.
- Các tab phân tích theo **Ngôn ngữ (Locales)** và **Vị trí (Location)**, xếp hạng khán giả của bạn theo ngôn ngữ và quốc gia.
- **Tín hiệu**: mỗi mục tiêu gửi bằng `track()`, theo ngày, và các thử nghiệm đã tính nó.

## Các liên kết hữu ích

- [Từ điển Động - Bộ sưu tập & Biến thể (Dynamic Dictionaries)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Trình chỉnh sửa Trực quan Intlayer (Visual Editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Tham khảo Cấu hình (Configuration Reference)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)
- [Hướng dẫn Tự lưu trữ (Self-Hosting Guide)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)
