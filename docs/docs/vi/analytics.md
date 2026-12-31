---
createdAt: 2026-07-08
updatedAt: 2026-12-31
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
  - version: 10.1.0
    date: 2026-12-30
    changes: "Người dùng đã đăng nhập và thuộc tính của họ với `identify()`, bộ lọc theo ngôn ngữ, danh tính và thuộc tính trong Studio, lượt truy cập của nhóm bị loại khỏi báo cáo, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` thay thế `useConversion()` và `useExperiment()`: thử nghiệm đến từ flag, mục tiêu được gán tự động. Chuyển các export Analytics sang entry point `/analytics` (ví dụ `react-intlayer/analytics`) và xóa khỏi gốc của package"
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

Các sự kiện được thu thập trong bộ nhớ và được gửi dưới dạng một **yêu cầu batch duy nhất khoảng 20 giây một lần**, không bao giờ gửi trên mỗi lần gõ phím hoặc mỗi lần render, do đó, analytics không bao giờ ảnh hưởng đến thời gian render đầu tiên. Ngoại lệ là mục tiêu `track()`: nó được gửi ngay.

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

Client chỉ nặng **khoảng 4 KB sau gzip**, được tải lazy từ chính bundle của bạn và gửi **một request gộp duy nhất khoảng mỗi 20 giây**. Google Analytics tải `gtag.js` từ một domain bên thứ ba: khoảng 150 KB đã nén, tức 450 KB JavaScript cần parse (đo vào tháng 12/2026).

</Accordion>
<Accordion header="Nền tảng all-in-one">

Nội dung, bản dịch, variant, A/B test, chuyển đổi và analytics nằm trong **một dashboard và một API duy nhất**. Google Analytics không còn A/B testing kể từ khi Google Optimize ngừng hoạt động vào tháng 9/2023, nên bạn cần thêm một công cụ thứ hai và đoạn code để kết nối hai bên.

</Accordion>
<Accordion header="Xây dựng cho ứng dụng đa ngôn ngữ">

Intlayer ghi lại **locale mà ứng dụng của bạn thực sự phục vụ**, trong khi chiều Ngôn ngữ của Google Analytics phản ánh cài đặt trình duyệt. Locale và quốc gia là hai báo cáo riêng, vì không phải người nói tiếng Pháp nào cũng sống ở Pháp. Mỗi lần hiển thị (exposure) đều ghi rõ key từ điển, locale và variant được hiển thị, để bạn thấy bản dịch nào hiệu quả.

</Accordion>
<Accordion header="Quyền riêng tư">

**Không dùng cookie**, trong khi Google Analytics đặt cookie `_ga` tồn tại hai năm. ID phiên là riêng cho từng tab và được xoay vòng; backend chỉ lưu hash SHA-256 của nó và không bao giờ lưu địa chỉ IP. Thống kê hàng ngày chỉ giữ quốc gia, còn chế độ xem trực tiếp giữ thêm thành phố và tọa độ làm tròn khoảng 1 km, trong một giờ. Không có gì được chia sẻ với Google, và bạn có thể [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md) backend để giữ dữ liệu trên hạ tầng của riêng mình. Rollout của flag và các thử nghiệm thêm một cookie ẩn danh duy nhất, `INTLAYER_VISITOR`, để giữ mỗi khách truy cập ở cùng một nhánh. Tùy chọn [`crossDomain`](#luot-truy-cap-giua-cac-ten-mien-phu), mặc định tắt, thêm cookie `INTLAYER_SESSION`.

</Accordion>
<Accordion header="Plug and play">

Không thẻ script, không tag manager, không code sự kiện. Cài `@intlayer/analytics`: provider Intlayer mà bạn đã mount sẵn sẽ ghi lại lượt xem trang, việc đổi locale và các lần hiển thị nội dung, dùng cấu hình `auth` và `studio` hiện có của bạn.

</Accordion>
<Accordion header="Lịch sử dài hạn">

Tổng số theo ngày của lượt xem trang, lượt hiển thị nội dung và chuyển đổi **không bao giờ hết hạn**, nên bạn có thể so sánh theo từng năm. Người dùng hoạt động bao phủ 400 ngày gần nhất. Với các thuộc tính Google Analytics 4 tiêu chuẩn, dữ liệu cấp sự kiện dùng trong phần khám phá chỉ được lưu tối đa 14 tháng.

</Accordion>
<Accordion header="Agent AI">

Với một access key, [máy chủ MCP của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md) cung cấp cho agent AI của bạn cả analytics lẫn từ điển. Agent có thể tìm ra locale đang kém hiệu quả, viết lại bản dịch hoặc call to action của nó, rồi đọc kết quả A/B test.

</Accordion>
</AccordionGroup>

## Cài đặt

`@intlayer/analytics` là **phụ thuộc tùy chọn** của mọi gói framework (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), nên hầu hết dự án đã có sẵn. Hãy cài đặt tường minh nếu thiết lập của bạn bỏ qua các phụ thuộc tùy chọn (`npm install --no-optional`, việc cài đặt với `NODE_ENV=production` của một số package manager, …):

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

Cài gói sẽ bật phân tích khi `auth.clientId` đã được đặt: `analytics.enabled` mặc định là `true`, và `@intlayer/config` sẽ chuyển thành `false` bất cứ khi nào không tìm thấy gói trong dự án của bạn. Nếu bạn không cài đặt nó, mọi điểm tích hợp (integration point) sẽ được coi là một hành động trống (no-op), xem phần [Không tốn phí khi không được cài đặt](#khong-ton-phi-khi-khong-đuoc-cai-đat) bên dưới.

## Cấu hình

Phân tích không cần cấu hình để bắt đầu: nó **được bật theo mặc định** và **tái sử dụng các khối cấu hình `auth` và `studio` sẵn có** cho endpoint và khóa dự án.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // Chỉ các tên miền của dự án có thể gửi sự kiện
    clientId: "your-client-id", // Cũng được sử dụng làm khóa dự án analytics
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // Cũng được sử dụng làm điểm cuối nhận dữ liệu (ingestion endpoint) cho analytics
  },
};

export default config;
```

- `auth.backendURL`: URL cơ sở mà các sự kiện analytics được gửi đến (`POST {backendURL}/api/public/events`).
- `auth.clientId`: khóa dự án **công khai**. Nó định danh dự án khi SDK yêu cầu ingest token, và đóng vai trò **công tắc bật**: analytics bị tắt hoàn toàn (và được loại bỏ bằng tree-shaking, xem bên dưới) cho đến khi `clientId` được cấu hình.
- `auth.clientSecret`: **analytics không bao giờ dùng và không bao giờ gửi tới trình duyệt.** Đây là thông tin xác thực chỉ dành cho server.

Access key không cần quyền đặc biệt nào để gửi sự kiện. Quyền `analytics:read` chỉ áp dụng cho việc đọc báo cáo, ví dụ từ MCP server.

`auth.applicationURL` là bắt buộc và được đẩy lên dự án bằng `npx intlayer config push`. Chỉ các sự kiện gửi từ tên miền này và các tên miền phụ, hoặc từ [các tên miền khác của dự án](#trang-web-tren-nhieu-ten-mien), được ghi lại. Với `https://example.com`, `www.example.com` và `fr.example.com` được chấp nhận. Sự kiện từ `localhost`, từ bản triển khai preview trên tên miền khác và các request không có header `Origin`, như của ứng dụng native, sẽ bị bỏ qua. Nếu ứng dụng chạy trên tên miền khác ở staging, hãy tạo một [môi trường](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/projects.md#use-environments) và đẩy URL của nó bằng `npx intlayer config push --env staging`. Các sự kiện của nó khi đó được chấp nhận và tính vào cùng báo cáo.

Dùng một dự án cho mỗi ứng dụng: khi đó báo cáo của dự án mô tả một nhóm người dùng duy nhất, còn flag và access key của nó chỉ ảnh hưởng đến ứng dụng này. Các dự án có thể [dùng chung từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md#projectids-string), nên nhiều ứng dụng có thể dùng cùng nội dung.

Nếu access key bị từ chối, SDK ghi một lỗi vào console của trình duyệt. Hoặc khóa không tồn tại (kiểm tra `auth.clientId`), hoặc trang không nằm trên một [tên miền của dự án](#trang-web-tren-nhieu-ten-mien).

Nếu bạn tự lưu trữ (self-host) Intlayer, analytics sẽ tự động trỏ đến phiên bản của riêng bạn vì nó dùng chung `auth.backendURL`.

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

Gỡ cài đặt `@intlayer/analytics` có tác dụng tương tự `enabled: false`. Xem [tài liệu tham chiếu cấu hình](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md#cau-hinh-phan-tich-(analytics)>) để biết danh sách đầy đủ các trường.

- [tài liệu tham chiếu cấu hình](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md#cau-hinh-phan-tich-(analytics)>)

## Cách sử dụng

### Tự động theo dõi ở cấp độ provider

Không cần thay đổi mã nguồn. Khi `@intlayer/analytics` đã được cài đặt và `auth.clientId` được cấu hình, `IntlayerProvider` sẽ tự động:

- khởi tạo analytics client khi mount,
- ghi lại một `page_view` ở lần tải ban đầu,
- ghi lại một `page_view` mỗi khi đổi route hoặc locale,
- bắt đầu vòng lặp flush ~20 giây và flush mọi sự kiện còn lại khi unmount / đóng tab (thông qua `fetch(..., { keepalive: true })`, với fallback là `navigator.sendBeacon`).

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
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Giữ locale đồng bộ khi chuyển giữa các locale
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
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

Mỗi khi `useIntlayer` phân giải một phần nội dung để hiển thị, trình thông dịch sẽ báo cáo một sự kiện `content_exposure` cho chính xác `dictionaryKey` + đường dẫn khóa + ngôn ngữ đó, một lần nữa, không cần thay đổi mã. Mỗi node được đếm một lần cho mỗi lượt xem trang, nên một danh sách re-render 50 lần gửi một sự kiện, không phải 50.

### Theo dõi mục tiêu

Gọi `track()` tại nơi khách truy cập đạt mục tiêu: đăng ký, nhấp vào call to action, mua hàng. `useTracker()` có cùng một signature trong mỗi package framework sau:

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

### Người dùng đã đăng nhập

`identify()` cho Intlayer biết người dùng nào đang truy cập, bằng JWT mà ứng dụng của bạn đã cấp cho họ. Khi đó mỗi người dùng chỉ được tính một lần mỗi ngày, kể cả trên nhiều thiết bị. Bạn cũng có thể mô tả người dùng để so sánh các nhóm trong báo cáo.

Khai báo bên ký token, rồi chạy `npx intlayer config push`. Bỏ qua bước này nếu bạn đã đặt `database.auth.jwt` cho [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_database.md): analytics mặc định dùng cùng các issuer.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    auth: {
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },
};

export default config;
```

Gọi `identify()` khi người dùng đăng nhập, và `identify(null)` khi họ đăng xuất:

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // Thư viện xác thực của bạn

  const token: string = getToken(); // JWT của người dùng

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // Tùy chọn: những gì bạn biết về người dùng
      session: {
        age: user.age, // 34
        gender: user.gender, // "female"
        region: user.region, // "Brittany"
      },
    });
  }, [token, user]);

  return null;
};
```

`useTracker()` trả về `identify` trong package của mọi framework. Hãy gọi lại khi thư viện xác thực gia hạn token, như effect ở trên. Với token đã hết hạn, các sự kiện tiếp theo được tính mà không gắn với người dùng.

- Máy chủ Intlayer xác minh chữ ký của token. Token bị từ chối không chặn gì cả: lượt truy cập được tính là ẩn danh.
- `session` nhận mọi thuộc tính mà ứng dụng của bạn biết, như `plan` hoặc `company_size`. Không có thuộc tính nào bắt buộc: hãy bỏ qua những thuộc tính bạn không có, kể cả chỉ với một số người dùng.
- Tối đa 20 thuộc tính được giữ lại, tổng cộng 2 KB. Tên bắt đầu bằng một chữ cái và gồm chữ cái, chữ số, `_` hoặc `-`. Giá trị là văn bản, số hoặc boolean. Tên và giá trị dài tối đa 64 ký tự. Những thuộc tính khác bị bỏ qua.
- Máy chủ chuyển `age` thành một nhóm tuổi, như `25-34`, và không lưu tuổi chính xác.
- `company_size` được gửi dưới dạng số cũng trở thành một nhóm, như `11-50`. Hãy gửi `country` dưới dạng mã ISO, như `FR`: Studio hiển thị tên quốc gia.
- Các thuộc tính xuất hiện trong phần đối tượng, dưới **Người dùng đã đăng nhập**, trong phần **So sánh** của [phễu](#pheu) và trong [bộ lọc](#loc-khach-truy-cap).
- Chúng chỉ áp dụng cho lượt truy cập mới. Thống kê trước đó không thay đổi.

> Không bao giờ gửi thuộc tính giúp nhận dạng một người, như email hoặc tên. Tuổi và giới tính là dữ liệu cá nhân: hãy cho khách truy cập biết rằng bạn thu thập chúng.

### Nhóm của bạn

Lượt truy cập của các thành viên dự án có hồ sơ `team`, bị loại khỏi báo cáo trừ khi bạn chọn hồ sơ này. Chúng cũng bị loại khỏi kết quả thử nghiệm. Một lượt truy cập thuộc về nhóm trong một trong các trường hợp sau:

- **Cùng thiết bị với Studio**: một thành viên đã mở Studio bằng cùng mạng và cùng trình duyệt trong 30 ngày qua.
- **Cùng email**: JWT truyền cho `identify()` chứa email của một thành viên, với claim `email_verified` là `true`.

Thành viên truy cập trang web từ một mạng mà họ chưa từng mở Studio được tính là khách truy cập. Ngược lại, khách truy cập dùng chung mạng và đúng phiên bản trình duyệt với một thành viên, chẳng hạn trong cùng văn phòng, bị coi là thuộc nhóm. Bật `deviceSignature` để phân biệt họ:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // Mặc định: false
  },
};

export default config;
```

Khi đó SDK còn so sánh kích thước màn hình, số nhân bộ xử lý, nền tảng, số điểm chạm, múi giờ và ngôn ngữ của thiết bị. Khi đó báo cáo cũng đếm kích thước màn hình của khách truy cập và phân biệt iPad với Mac.

> Đọc các đặc điểm này là một dạng fingerprinting, cần có sự đồng ý của khách truy cập tại Liên minh châu Âu. SDK không đọc chúng khi tùy chọn `isCookieEnabled` của provider Intlayer là `false`. Tùy chọn này mặc định là `true`: nếu trang web có banner xin đồng ý, hãy truyền `false` cho đến khi khách truy cập chấp nhận.

## Trang web trên nhiều tên miền

Một ứng dụng có thể phục vụ các ngôn ngữ từ tên miền phụ (`fr.example.com`) hoặc từ tên miền khác (`example.cn`). Hãy dùng cùng một access key ở mọi nơi: các lượt truy cập khi đó được tính vào cùng báo cáo.

- **Tên miền phụ** của `auth.applicationURL` luôn được chấp nhận.
- **Tên miền của các locale**, đặt trong [`routing.domains`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md#cau-hinh-routing-(routing)>), cũng được chấp nhận.
- **Mọi tên miền khác**, như một mirror của trang web, được khai báo trong `auth.applicationURL`, vốn chấp nhận một danh sách. Studio và trình chỉnh sửa trực quan mở URL đầu tiên theo mặc định. Chuyển sang URL khác từ thanh trên cùng.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

Chạy `npx intlayer config push` sau khi thay đổi các tên miền này: backend đọc chúng từ dự án. Mỗi tên miền cũng chấp nhận các tên miền phụ của nó. Lượt truy cập từ mọi tên miền khác đều bị từ chối, kể cả khi dùng khóa truy cập của bạn.

Để xem lượt truy cập của một tên miền, hãy [lọc báo cáo](#loc-khach-truy-cap) theo tên miền. Tên miền chỉ được ghi lại cho các lượt truy cập mới.

## Lượt truy cập giữa các tên miền phụ

Theo mặc định, khách truy cập chuyển từ `example.com` sang `app.example.com` sẽ bắt đầu một lượt truy cập mới. Bật `crossDomain` trong cấu hình của từng ứng dụng để giữ cùng một id lượt truy cập:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // Mặc định: false
  },
};

export default config;
```

SDK lưu id lượt truy cập trong cookie `INTLAYER_SESSION`, trên tên miền rộng nhất mà trình duyệt chấp nhận, nên bạn không cần điền tên miền nào. Cookie bị xóa sau 30 phút không có lượt xem trang hoặc mục tiêu. Khi đó, các tab mở trên trang web được tính là một lượt truy cập.

- Các tên miền khác nhau (`example.com` và `example.app`) vẫn có lượt truy cập riêng.
- Báo cáo và phễu vẫn chỉ đọc một dự án mỗi lần.

> Cookie này có thể cần sự đồng ý của khách truy cập, đặc biệt là ở Liên minh châu Âu. SDK không ghi và sẽ xóa cookie này khi tùy chọn `isCookieEnabled` của provider Intlayer là `false`.

## Quyền riêng tư & Hiệu suất

- **Ẩn danh theo thiết kế (Anonymous by design)**: các phiên được xác định bằng một id xoay vòng (rotating id); máy chủ (backend) chỉ lưu trữ **mã băm SHA-256** của id đó, không bao giờ lưu trữ id thô và không bao giờ lưu trữ địa chỉ IP.
- **Người dùng đã đăng nhập**: với [`identify()`](#nguoi-dung-đa-đang-nhap), dữ liệu trở thành dữ liệu giả danh. Backend lưu một hash có khóa của id người dùng, khác nhau ở mỗi dự án, và các thuộc tính của `session`. Backend không bao giờ lưu token hay email. Hãy nêu điều này trong chính sách quyền riêng tư của bạn.
- **Thiết bị của nhóm**: chỉ thiết bị của các thành viên mở Studio được lưu, dưới dạng hash có khóa, trong 30 ngày. Hash của khách truy cập được so sánh với chúng, rồi bị xóa bỏ.
- **Thử nghiệm**: id `INTLAYER_VISITOR` chỉ được gửi cùng các lượt hiển thị và mục tiêu của thử nghiệm, nên mỗi khách truy cập chỉ được tính một lần.
- **Lượt truy cập**: để tính [phễu](#pheu), các trang và mục tiêu của mỗi phiên được lưu theo thứ tự trong 91 ngày, cùng với id phiên đã hash, locale và mã quốc gia.
- **Vị trí**: thống kê hàng ngày và lượt truy cập chỉ giữ mã quốc gia. Chế độ xem trực tiếp giữ thêm thành phố và tọa độ làm tròn khoảng 1 km, trong một giờ. Cả hai lấy từ các header định vị địa lý của CDN (`cf-ipcountry`, `x-vercel-ip-country`, …). Nếu các header đó không có tọa độ, backend tra IP trong cơ sở dữ liệu cục bộ rồi bỏ đi (`GEOIP_DISABLED=true` tắt việc này khi self-host).
- **Thiết bị**: thống kê hàng ngày giữ loại thiết bị, hệ điều hành và trình duyệt, không kèm phiên bản. Backend đọc chúng từ header `User-Agent` và không lưu header này. Kích thước màn hình chỉ được thêm khi bật `deviceSignature`.
- **URL loại trừ tham số tìm kiếm (search params)** theo mặc định, do đó các chuỗi truy vấn (query strings) không bao giờ bị thu thập.
- **Lấy mẫu (sampling)**: `sampleRate` chỉ ghi lại một phần các phiên trên ứng dụng lưu lượng cao. Mục tiêu và lượt hiển thị thử nghiệm luôn được ghi. Với giá trị dưới `1`, phễu kết hợp trang và mục tiêu sẽ thiếu các lượt truy cập bị bỏ qua.
- **Gửi theo batch**: khoảng 20 giây một yêu cầu (`flushInterval`), hoặc sớm hơn khi bộ đệm có 500 sự kiện. Chỉ mục tiêu `track()` được gửi ngay.

### Không tốn phí khi không được cài đặt

Khi chưa cài `@intlayer/analytics`, khi `analytics.enabled: false`, hoặc khi không có `auth.clientId`, phần tích hợp bị loại khỏi bundle lúc build: không thêm code, không request, không lỗi.

Các phiên trong trình chỉnh sửa trực quan Intlayer không bao giờ được tính.

## Kiểm tra hoạt động

Sự kiện mới cần một lúc để xuất hiện trong Studio. Để kiểm tra thiết lập mà không phải chờ, hãy dùng một trong các cách sau:

- **Từ Studio**: khi trang **Analytics** chưa có dữ liệu, trang sẽ hiển thị một nút để kiểm tra thiết lập.
- **Từ trang của bạn**: mở [tiện ích Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/chrome_extension.md#kiem-tra-tinh-nang-intlayer-cua-trang), nhấp **Kiểm tra tính năng Intlayer**, đăng nhập, rồi nhấp **Kiểm tra phân tích**.

Cả hai cách đều không cần route trong ứng dụng của bạn. Máy chủ Intlayer truy cập `auth.applicationURL` của bạn như một khách truy cập và xem SDK gửi gì. Máy chủ kiểm tra rằng:

1. SDK có trong trang: `@intlayer/analytics` đã được cài đặt và `auth.clientId` đã được đặt lúc build.
2. Access key tồn tại và thuộc về dự án của bạn.
3. Trang nằm trên một [tên miền của dự án](#trang-web-tren-nhieu-ten-mien).

Lượt truy cập này không được tính vào thống kê. Trang phải công khai: không thể kiểm tra `localhost`.

## Dashboard: Trang Analytics

Sau khi dự án của bạn đã thu thập các sự kiện, trang **Analytics** trong [Intlayer Studio](https://studio.intlayer.org/analytics) (hiển thị ở thanh bên sau khi dự án được chọn) sẽ hiển thị:

- **Người dùng đang hoạt động**: khách truy cập duy nhất trong khoảng đã chọn, từ chế độ xem trực tiếp và một giờ qua đến 3 năm, hoặc toàn bộ thời gian. Khoảng dài hơn 30 ngày xuất hiện khi đã đủ lịch sử.
- **Người dùng hôm nay** và **người dùng trong 7 ngày qua**.
- **Lượt xem trang (Page views)** trong khoảng thời gian đã chọn.
- Một **biểu đồ diễn biến (evolution graph)** của số khách truy cập duy nhất hàng ngày.
- Các tab phân tích theo **Ngôn ngữ (Locales)**, **Vị trí (Location)** và **Trang**, xếp hạng khán giả theo locale, quốc gia và trang.
- **Thiết bị**: khách truy cập theo loại thiết bị (máy tính, điện thoại, máy tính bảng, TV), hệ điều hành, trình duyệt và kích thước màn hình. Kích thước màn hình cần `deviceSignature`. Chỉ các lượt truy cập mới được tính.
- **Tín hiệu**: một biểu đồ cho mỗi mục tiêu gửi bằng `track()`, theo ngày, kèm các thử nghiệm đã tính nó.
- **Phễu**: tỷ lệ lượt truy cập đi từ bước này sang bước tiếp theo, theo locale và quốc gia.

Mặc định, mọi khách truy cập đều được tính, trừ [nhóm của bạn](#nhom-cua-ban).

<StudioView page="analytics" />

### Lọc khách truy cập

Đối tượng, tín hiệu và phễu dùng chung một bộ lọc: những gì bạn chọn ở một phần cũng áp dụng cho hai phần còn lại, và Studio ghi nhớ cho từng dự án. Hãy chọn những khách truy cập cần tính:

- **Ngôn ngữ**: các ngôn ngữ của dự án. Phễu giữ lại những lượt truy cập có bước đầu tiên ở một trong các ngôn ngữ đó.
- **Tên miền**: xuất hiện khi ứng dụng được truy cập trên nhiều tên miền. Giống như danh tính, bộ lọc này chỉ bao gồm tối đa 90 ngày gần nhất.
- **Danh tính**: tất cả khách truy cập, [người dùng đã đăng nhập](#nguoi-dung-đa-đang-nhap) hoặc khách ẩn danh.
- **Nhóm của tôi**: [nhóm của bạn](#nhom-cua-ban) bị loại trừ theo mặc định. Hãy tính cùng các khách truy cập khác, hoặc chỉ hiển thị nhóm của bạn.
- **Thuộc tính**: một phần cho mỗi thuộc tính mà ứng dụng đã gửi đến `identify()` trong 90 ngày qua, với 50 giá trị thường gặp nhất. **Chưa cung cấp** chọn những người dùng đã đăng nhập không có thuộc tính này. `age` và `company_size` được lọc giữa một giá trị tối thiểu và một giá trị tối đa.

Nhiều giá trị của cùng một thuộc tính được cộng gộp. Nhiều thuộc tính thu hẹp lựa chọn: `plan: pro` và `region: Brittany` giữ lại những người dùng khớp cả hai.

Chỉ lọc theo ngôn ngữ thì vẫn giữ mọi khoảng thời gian, nhưng luồng người dùng chỉ bao gồm tối đa 90 ngày gần nhất. Báo cáo lọc theo danh tính hoặc thuộc tính được tính từ các lượt truy cập, được lưu trong 91 ngày:

- Không có các khoảng thời gian dài hơn 90 ngày.
- `/fr/pricing` được tính là `/pricing`, và một trang được tải lại liên tiếp chỉ tính một lần, nên lượt xem trang có thể thấp hơn so với khi không lọc.
- Phần tín hiệu không hiển thị các thử nghiệm đã tính chúng.

### Phễu

Phễu là một danh sách các bước có thứ tự, chẳng hạn trang chủ, bảng giá, đăng ký, mua hàng. Mở [phần Phễu](https://studio.intlayer.org/analytics#funnels), nơi hiển thị tất cả phễu của bạn trong một lưới. Nhấp **Tạo** để thêm phễu.

- Tìm phễu theo tên, hoặc theo một trang hay mục tiêu trong các bước của phễu. Trong bộ lọc, **Tín hiệu** và **Trang** giữ lại những phễu dùng các mục đã chọn.
- Kéo thẻ bằng tay nắm để sắp xếp lưới, hoặc đặt tiêu điểm vào tay nắm rồi nhấn các phím mũi tên. Thứ tự được lưu trong trình duyệt của bạn.
- Nhấp **Mở rộng** trên một thẻ để xem chi tiết, hoặc chuyển sang danh sách để hiển thị mỗi phễu ở toàn bộ chiều rộng.

Phễu đang mở chuyển đổi giữa **Kết quả** và **Chỉnh sửa**. Đổi tên phễu trong **Chỉnh sửa**. Phễu chưa đặt tên sẽ lấy tên của bước đầu và bước cuối, chẳng hạn `/pricing → signup`.

Trong **Chỉnh sửa**, hãy tạo các bước:

- Kéo một trang hoặc mục tiêu vào giữa hai bước để chèn, hoặc nhấp vào để thêm ở cuối.
- Thả lên một bước để chấp nhận một trong hai. Dùng cách này cho các đường dẫn đã dịch, chẳng hạn `/pricing` hoặc `/tarifs`.
- Kéo một bước để đổi thứ tự, hoặc focus vào tay nắm của nó rồi nhấn phím mũi tên lên và xuống.
- Nhập đường dẫn có `*` vào ô tìm kiếm để khớp nhiều trang, chẳng hạn `/blog/*`.

**Kết quả** vẽ phễu: phễu hẹp dần khi lượt truy cập bị mất. Dưới mỗi bước, bạn thấy bao nhiêu lượt đã mất, họ đi đâu tiếp theo và thời gian trung vị đến bước sau. Mở **So sánh** để xếp hạng từng locale, quốc gia hoặc thuộc tính của [người dùng đã đăng nhập](#nguoi-dung-đa-đang-nhap), và xem các bước mà một trong số đó thấp hơn hẳn phần còn lại.

Cách tính lượt truy cập:

- Một lượt truy cập là một tab trình duyệt. Khách truy cập có thể mở các trang khác giữa hai bước.
- Tiền tố locale được bỏ qua: `/fr/pricing` được tính là `/pricing`.
- Khoảng thời gian là 7, 30 hoặc 90 ngày. Không bao gồm các lượt truy cập trước khi phễu được phát hành.

Thành viên dự án có thể lưu phễu. Reviewer có thể tạo và khám phá phễu, nhưng không thể lưu.

### Xóa dữ liệu

Quản trị viên dự án có thể xóa dữ liệu đã thu thập tại [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone), chẳng hạn để loại bỏ các lượt truy cập trong giai đoạn thử nghiệm:

- **Xóa dữ liệu khán giả**: lượt xem trang, khách truy cập, vị trí và điều hướng. Các phễu bắt đầu lại từ số không.
- **Xóa dữ liệu tín hiệu**: các mục tiêu được gửi bằng `track()`.
- **Xóa dữ liệu hiển thị nội dung**: số lần mỗi nội dung được hiển thị.
- **Xóa kết quả của mọi thử nghiệm**: người tham gia và lượt chuyển đổi của các thử nghiệm A/B.
- **Xóa toàn bộ dữ liệu phân tích**: tất cả các mục trên.

Việc xóa áp dụng cho mọi môi trường của dự án và không thể hoàn tác. Các phễu đã lưu, thử nghiệm và nội dung của bạn được giữ lại, và các lượt truy cập mới vẫn được ghi lại.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tại sao Intlayer Analytics không hiển thị dữ liệu trên localhost?">

Sự kiện chỉ được ghi nhận khi đến từ domain của `auth.applicationURL`, một subdomain của nó hoặc [một domain khác của dự án](#trang-web-tren-nhieu-ten-mien). Intlayer bỏ qua sự kiện từ `localhost`, từ các bản preview trên domain khác, và các request không có header `Origin`. Với domain staging, hãy tạo một environment và đẩy URL của nó bằng `npx intlayer config push --env staging`. Để kiểm tra một trang công khai, hãy dùng bài test thiết lập trong Studio hoặc trong tiện ích trình duyệt Intlayer.

</Question>

<Question title="Làm sao biết khách truy cập ứng dụng React hoặc Next.js của tôi dùng ngôn ngữ nào?">

Cài `@intlayer/analytics`, đặt `auth.clientId` và giữ `IntlayerProvider` luôn được mount. Mỗi lượt xem trang ghi lại locale mà ứng dụng đã phục vụ, ở lần tải đầu, khi đổi route và khi chuyển locale. Mở trang Analytics trong Intlayer Studio, rồi vào tab **Locales** để xếp hạng người dùng theo ngôn ngữ. **Location** là một tab riêng, nên bạn có thể so sánh ngôn ngữ được phục vụ với quốc gia của khách truy cập.

</Question>

<Question title="Tôi có thể theo dõi bản dịch nào được hiển thị cho người dùng mà không cần thêm code sự kiện không?">

Có. Khi `useIntlayer` phân giải nội dung để hiển thị, interpreter gửi sự kiện `content_exposure` kèm khóa từ điển, đường dẫn khóa và locale. Nó thêm variant khi nội dung thuộc một thử nghiệm. Mỗi node chỉ được tính một lần cho mỗi lượt xem trang, nên việc re-render không làm tăng số liệu. Bạn chỉ cần viết lệnh gọi `track()` cho các mục tiêu như đăng ký hoặc mua hàng.

</Question>

</FAQ>

## Các liên kết hữu ích

- [Từ điển Động - Bộ sưu tập & Biến thể (Dynamic Dictionaries)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Trình chỉnh sửa Trực quan Intlayer (Visual Editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Tham khảo Cấu hình (Configuration Reference)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)
- [Hướng dẫn Tự lưu trữ (Self-Hosting Guide)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)
