---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flag: flag có kiểu mà bạn bật tắt từ Studio, không cần rebuild"
description: "Khai báo feature flag boolean và string có kiểu trong intlayer.config.ts, đọc chúng bằng useFlag trong React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit hoặc vanilla JS, và bật tắt từ Intlayer Studio mà không cần rebuild."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - A/B Testing
  - Progressive Rollout
  - Live Content
  - Studio
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` của quy tắc mặc định là key của thử nghiệm; `intlayer build` bao gồm giá trị và quy tắc của CMS khi có access key"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Thêm `experiments`: quy tắc nhắm mục tiêu, rollout dần dần và A/B test trên flag, cùng các dictionary và bảng có biến thể đi theo flag"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Thêm useFlag cho Next.js, Vue, Svelte, Solid, Preact, Angular, Lit và vanilla JS; giá trị được ghi trong một module JS; flags.json chỉ chứa các giá trị bạn đặt"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Lịch sử ban đầu"
author: aymericzip
---

# Feature flag của Intlayer

Feature flag cho phép bạn bật hoặc tắt một tính năng, hoặc chọn một variant, mà không cần đổi code. Bạn khai báo từng flag trong `intlayer.config.ts`, đọc nó bằng `useFlag` và bật tắt từ [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md). Các ứng dụng đang chạy nhận giá trị mới trong vài giây thông qua [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md).

> Feature flag đang ở dạng bản xem trước: API của chúng vẫn có thể thay đổi.

## Mục lục

<TOC />

## Vì sao nên dùng feature flag của Intlayer?

<AccordionGroup>
<Accordion header="Có kiểu từ cấu hình của bạn">

Flag boolean trả về `boolean`. Flag string trả về union của các giá trị đã khai báo, nên `useFlag("pricing-layout")` có kiểu `"grid" | "list"`. Key hoặc giá trị gõ sai sẽ báo lỗi ở thời điểm compile.

</Accordion>
<Accordion header="Bật tắt mà không cần rebuild">

Đổi một giá trị trong Studio và mọi ứng dụng đang chạy `intlayer live` sẽ áp dụng nó trong vài giây. Dùng nó để triển khai dần một tính năng, hoặc tắt một tính năng bị lỗi trên production.

</Accordion>
<Accordion header="Hoạt động mà không cần Studio">

Các giá trị nằm trong một file JSON của dự án. Khi không có access key, hãy chỉnh sửa file đó và ứng dụng sẽ đọc nó. Studio chỉ bổ sung việc chỉnh sửa từ xa và cập nhật trực tiếp.

</Accordion>
</AccordionGroup>

## Cài đặt

<Steps>
<Step number={1} title="Khai báo các flag của bạn">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

Khởi động lại dev server, hoặc chạy `npx intlayer build`. Intlayer tạo các kiểu của flag và tạo một `.intlayer/flag/flags.json` trống, nơi bạn có thể ghi đè một giá trị ở cục bộ.

</Step>
<Step number={2} title="Đọc một flag">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

Gọi `useFlag` trong một injection context: một field initializer hoặc constructor.

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

Trong một island, hãy dùng `useFlag` của framework tương ứng.

  </Tab>
</Tabs>

Các component dùng `useFlag` được render lại khi giá trị thay đổi.

</Step>
<Step number={3} title="Đẩy các flag lên Studio">

Tạo một access key trong [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) (key mới mặc định có thể đọc và ghi flag), thêm nó vào `.env`, rồi đẩy cấu hình:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

Các flag xuất hiện trên trang **Feature flags** của CMS, cùng giá trị mặc định. Mỗi môi trường CMS có giá trị riêng.

</Step>
<Step number={4} title="Áp dụng thay đổi trực tiếp">

Bật Live Content, rồi khởi động ứng dụng cùng với `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Bật tắt một flag trong Studio: trang cập nhật mà không cần tải lại.

`intlayer live 3000:4143` phục vụ ứng dụng của bạn trên cổng `3000` và các route live dưới `/_intlayer`. Xem [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md) cho Next.js và các server khác.

</Step>
</Steps>

## Khai báo flag

Mỗi key của `flags` là một flag. Key dùng chữ cái, chữ số, `.`, `_` và `-`, tối đa 100 ký tự.

| Field         | Kiểu                    | Mô tả                                                                                                     |
| ------------- | ----------------------- | --------------------------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Bắt buộc.                                                                                                 |
| `values`      | `string[]`              | Bắt buộc với flag `string`: các giá trị nó có thể nhận, ít nhất một, không trùng lặp.                     |
| `default`     | `boolean \| string`     | Giá trị được dùng cho đến khi có người thay đổi. Mặc định là `false`, hoặc giá trị đầu tiên của `values`. |
| `description` | `string`                | Hiển thị trong Studio.                                                                                    |

Flag string chỉ chấp nhận các giá trị đã khai báo: văn bản tự do không được hỗ trợ, nên mọi giá trị mà code của bạn xử lý đều được biết trước.

## Đọc flag

Bên ngoài component (server component, loader, middleware, route API, trang Astro, script Node), hãy đọc giá trị hiện tại bằng `getFlag`:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

Mỗi gói framework re-export `getFlag`, `getFlags` và `subscribeFlags`. `subscribeFlags` gọi lại bạn mỗi khi có thay đổi.

## Nhắm mục tiêu và thử nghiệm

Mặc định, mọi khách truy cập nhận giá trị của môi trường. `experiments` phục vụ giá trị khác cho một số khách truy cập và có thể chọn nội dung đi theo flag. Flag chỉ khai báo các giá trị của nó: mọi thứ khác nằm trong các thử nghiệm.

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // Mọi khách truy cập nói tiếng Pháp
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // Sau đó là 10 % khách truy cập di động
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // 20 % khách truy cập tham gia
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| Trường         | Mô tả                                                                                   |
| -------------- | --------------------------------------------------------------------------------------- |
| `flag`         | Bắt buộc. Key của flag mà thử nghiệm phục vụ.                                           |
| `rules`        | Các quy tắc quyết định khách truy cập nào nhận giá trị nào.                             |
| `dictionaries` | Các dictionary có biến thể đi theo flag. Xem [Flag chọn nội dung](#flag-chon-noi-dung). |
| `database`     | Các bảng database có biến thể đi theo flag.                                             |
| `description`  | Mục đích của thử nghiệm.                                                                |

Intlayer đọc các quy tắc theo thứ tự, quy tắc của thử nghiệm đầu tiên trên flag trước quy tắc của thử nghiệm kế tiếp. Quy tắc đầu tiên phù hợp sẽ quyết định, và khách truy cập không khớp quy tắc nào nhận giá trị của môi trường.

| Quy tắc      | Áp dụng cho                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `target`     | Mọi khách truy cập khớp với `when`.                                                                                                        |
| `rollout`    | `percentage` % khách truy cập khớp với `when`. Tăng phần trăm vẫn giữ lại những khách truy cập đã được chọn.                               |
| `experiment` | `allocation` % khách truy cập khớp với `when` (mặc định là tất cả), chia giữa các `arms` theo `weight`. Nhánh đầu tiên là nhánh đối chứng. |

`when` thu hẹp quy tắc vào một nhóm đối tượng. Mọi trường bạn đặt đều phải khớp:

| Trường        | Khớp với                                                           |
| ------------- | ------------------------------------------------------------------ |
| `locales`     | Locale của khách truy cập. `"fr"` cũng khớp với `"fr-CA"`.         |
| `countries`   | Quốc gia của khách truy cập (mã ISO), khi server của bạn cung cấp. |
| `urlPatterns` | Pathname của trang. `*` khớp với mọi ký tự: `"/blog/*"`.           |
| `devices`     | `"mobile"`, `"tablet"` hoặc `"desktop"`.                           |

Khách truy cập giữ cùng một giá trị ở mọi lượt truy cập. Intlayer lưu một id ẩn danh trong cookie `INTLAYER_VISITOR` và suy ra giá trị từ đó: không request và không lưu trữ theo từng flag. Rollout và thử nghiệm cần id này, nên lượt đọc không có khách truy cập (một lần build, một script) chỉ áp dụng các quy tắc `target`.

Để kiểm tra một giá trị, hãy ép nó bằng URL. Giá trị được giữ đến hết lượt truy cập:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag` và `getFlag` trả về giá trị phục vụ khách truy cập. `getFlagDecision` còn cho biết quy tắc hoặc thử nghiệm nào đã chọn nó:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

Để xem A/B test từng bước, từ khai báo đến kết quả, hãy đọc [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md).

> Các quy tắc đặt trong Studio được áp dụng trước các quy tắc của `intlayer.config.ts`. Chúng đến ứng dụng của bạn qua `intlayer live`, hoặc ở lần `intlayer build` tiếp theo có access key.

## Flag chọn nội dung

Một thử nghiệm có thể khiến dictionary đi theo flag của nó. Component của bạn đọc dictionary như bình thường: chúng không bao giờ đọc flag.

```ts fileName="intlayer.config.ts"
flags: {
  "cta-copy": { type: "string", values: ["default", "urgent"], default: "default" },
},
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      {
        kind: "experiment",
        arms: [{ value: "default" }, { value: "urgent" }],
      },
    ],
  },
},
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      vi: "Chỉ còn 3 chỗ",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // biến thể của nhánh khách truy cập
```

- Flag kiểu string phục vụ biến thể có tên trùng với giá trị của nó. `"default"` phục vụ mục mặc định, nên flag chọn nội dung phải khai báo `"default"` trong `values`.
- Flag kiểu boolean phục vụ biến thể có tên trùng với flag khi là `true`, và mục mặc định khi là `false`.
- Biến thể mà dictionary không khai báo sẽ dùng biến thể của provider, rồi đến mục mặc định.
- Biến thể truyền vào lời gọi (`useIntlayer("cta", { variant: "urgent" })`) luôn được ưu tiên.
- Một dictionary chỉ có thể đi theo một flag.
- `intlayer build` cảnh báo khi một dictionary thiếu variant cho một giá trị của flag: khách truy cập nhận giá trị đó sẽ thấy mục mặc định.

### Render phía server

Server chưa biết khách truy cập là ai: nó render giá trị mà khách truy cập không có id nhận được, và trình duyệt hydrate với cùng kết quả. Giá trị của khách truy cập được áp dụng ngay sau khi hydrate. Single-page app hiển thị nó ngay từ lần render đầu tiên.

Để render giá trị của khách truy cập trên server, hãy cho Intlayer biết khách truy cập của request là ai:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

Ứng dụng của bạn chỉ phải trả giá cho các tính năng này khi dùng đến chúng: dự án không có `experiments` không bundle chút code nào trong số này.

## Giá trị đến từ đâu

Intlayer chọn giá trị hợp lệ đầu tiên, theo thứ tự này:

1. Giá trị Studio của môi trường, khi `intlayer live` chạy với một access key, hoặc do `intlayer build` lấy về với một access key.
2. `.intlayer/flag/flags.json`, file bạn có thể chỉnh sửa thủ công.
3. `default` của phần khai báo.

`flags.json` chỉ chứa các giá trị bạn đặt. Intlayer không bao giờ ghi giá trị vào đó, nên một `default` được đổi trong `intlayer.config.ts` áp dụng cho mọi flag mà file không đặt. Xóa một key khỏi file để quay về giá trị mặc định:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

Không có access key, `intlayer build` chỉ đọc file và các giá trị mặc định. Có access key, nó còn lấy các giá trị và quy tắc đặt trong Studio rồi ghi vào build, không bao giờ ghi vào `flags.json`. Một giá trị không khớp với khai báo (lỗi gõ trong JSON, một giá trị string đã bị xóa) sẽ bị bỏ qua kèm cảnh báo trong terminal, và giá trị mặc định được áp dụng. Bản thân file giữ nguyên như bạn đã viết.

Hãy commit `flags.json` nếu nhóm bạn cần dùng chung các giá trị cục bộ, hoặc bỏ qua nó để mỗi developer giữ giá trị riêng. `npx intlayer build --clean` giữ lại nó.

## Trên production

Khi build, Intlayer ghi các giá trị vào `.intlayer/main/flags.mjs`, một module JavaScript thuần được bundle cùng ứng dụng. `flags.json` không bao giờ được import, và ứng dụng đã deploy không cần thư mục `.intlayer`.

> Giữ nguyên `.intlayer` cho đến khi ứng dụng của bạn được build: bundler resolve các flag thông qua nó. Đừng xóa nó, hoặc loại nó khỏi build context (`.dockerignore`, cache CI), giữa `intlayer build` và lần build ứng dụng.

Một ứng dụng đã bundle giữ các giá trị của lần build. Để bật tắt flag mà không cần rebuild, hãy chạy nó với `intlayer live` và Live Content được bật ([bước 4](#cai-đat)):

- **Trình duyệt** lắng nghe `intlayer live` và cập nhật các trang đang mở.
- **Server của bạn** (server rendering, route API) làm mới các giá trị ở nền, tối đa mỗi giây một lần.
- **Một server Node thuần** (không có bundler) đọc các giá trị được tạo trong `.intlayer/main`: hãy deploy thư mục đó cùng với nó.

Ở chế độ proxy (`intlayer live 3000:4143`), ứng dụng và Live Content dùng chung một cổng: không cần subdomain hay route bổ sung. Xem [Deploy Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md#deploy-live-content).

## Bật tắt flag từ Studio

Trang **Feature flags** của CMS liệt kê các flag của môi trường đang chọn. Đổi môi trường từ thanh trên cùng.

- Một công tắc đổi flag boolean, một danh sách đổi flag string.
- Thay đổi trên production sẽ yêu cầu xác nhận trước.
- **Đặt lại về mặc định** xuất hiện khi một giá trị khác giá trị mặc định.
- Một flag bị xóa khỏi `intlayer.config.ts` được chuyển sang **Không còn được khai báo**. Ứng dụng của bạn bỏ qua nó. Hãy xóa khi không còn branch nào dùng nó.

Admin và thành viên dự án có thể bật tắt flag. Reviewer chỉ có thể xem.

## FAQ

<FAQ>

<Question title="Tôi có cần Intlayer Studio không?">

Không. Khi không có access key, hãy chỉnh sửa `.intlayer/flag/flags.json` và ứng dụng sẽ đọc nó. Khi Live Content được bật và `npx intlayer live` đang chạy, việc sửa file cũng cập nhật các trang đang mở.

</Question>
<Question title="Tôi có thể nhắm đến một người dùng, một locale hay một tỷ lệ phần trăm khách truy cập không?">

Có, với `experiments`: một locale, một quốc gia, một URL, một thiết bị, một phần trăm khách truy cập hoặc một A/B test. Xem [Nhắm mục tiêu và thử nghiệm](#nham-muc-tieu-va-thu-nghiem). Bạn cũng có thể chạy A/B test từ Studio: xem [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md).

</Question>
<Question title="Thay đổi flag có áp dụng cho ứng dụng đã deploy không?">

Có, nếu ứng dụng chạy với `intlayer live` và Live Content được bật: cả trang đang mở lẫn server rendering đều theo thay đổi. Ứng dụng khởi động mà không có nó giữ các giá trị của lần build cho đến lần build tiếp theo. Xem [Trên production](#tren-production).

</Question>
<Question title="Flag có làm bundle của tôi nặng hơn không?">

Hầu như không. Các giá trị là một object nhỏ được ghi trong một module được tạo sẵn. Kết nối live chỉ mở khi một component đọc flag và Live Content được bật.

</Question>
<Question title="Điều gì xảy ra với server-side rendering?">

Các component render mà không có hydration mismatch. Với Next.js, server render các giá trị live và gửi chúng cùng HTML. Với các framework khác, component render các giá trị của lần build trên server và trong lúc hydrate, rồi hiển thị các giá trị live. `getFlag` bên ngoài component luôn trả về giá trị live.

</Question>

</FAQ>
