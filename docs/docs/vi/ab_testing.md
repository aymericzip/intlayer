---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "A/B Testing: thử nghiệm nội dung bằng feature flag"
description: "Chạy A/B test trên nội dung của bạn với Intlayer: khai báo một thử nghiệm trong intlayer.config.ts và phục vụ một biến thể dictionary cho mỗi nhánh trong React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit hoặc vanilla JS, không nhấp nháy hay hydration mismatch."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` của quy tắc mặc định là key của thử nghiệm; kết quả đếm mỗi khách truy cập một lần"
author: aymericzip
---

# A/B Testing với Intlayer

Với Intlayer, một thử nghiệm là một quy tắc của [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/feature_flags.md): flag chia khách truy cập thành các nhánh, và mỗi nhánh có thể phục vụ biến thể dictionary của riêng nó. Component của bạn vẫn đọc nội dung như bình thường.

> A/B test đang ở giai đoạn preview: API vẫn có thể thay đổi.

## Mục lục

<TOC />

## Cách hoạt động

<AccordionGroup>
<Accordion header="Gán ngay trong trình duyệt, không cần request">

Mỗi khách truy cập nhận một id ẩn danh, lưu trong cookie `INTLAYER_VISITOR`. Nhánh được tính từ id này và tên thử nghiệm: không gọi server, không lưu trữ theo từng thử nghiệm, và cùng một nhánh ở mọi lượt truy cập. Analytics gửi id này cùng các lượt hiển thị và mục tiêu, nên mỗi khách truy cập chỉ được tính một lần. Backend chỉ lưu hash SHA-256 của nó.

</Accordion>
<Accordion header="Có kiểu và được dịch">

Các nhánh là giá trị của một flag có kiểu, nên nhánh viết sai sẽ lỗi type check trong code của bạn, và bước kiểm tra cấu hình sẽ báo giá trị của quy tắc không có trong `values`. Mỗi nhánh có thể là một biến thể dictionary, được dịch sang mọi locale như phần nội dung còn lại.

</Accordion>
<Accordion header="Không tốn gì khi không dùng">

Dự án không có thử nghiệm thì không bundle chút code nào trong số này. Một thử nghiệm thêm khoảng 2 KB gzip.

</Accordion>
</AccordionGroup>

## Thiết lập

<Steps>
<Step number={1} title="Khai báo thử nghiệm">

Khai báo một flag kiểu string có các giá trị là các nhánh của bạn, rồi một thử nghiệm trên flag đó. `dictionaries` và `database` liệt kê các dictionary và bảng có biến thể đi theo flag.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... các thiết lập cấu hình khác
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // các dictionary đi theo flag
      database: ["blog"], // các bảng database đi theo flag
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

Nhánh đầu tiên là nhánh đối chứng. Nếu không có `weight`, các nhánh chia đều khách truy cập.

Kết quả được ghi theo key của thử nghiệm (`cta-copy`). Đặt `experiment` trên quy tắc để dùng tên khác, chẳng hạn để dùng chung một cách chia cho nhiều flag.

</Step>
<Step number={2} title="Viết một biến thể cho mỗi nhánh">

Mục mặc định phục vụ nhánh `"default"`. Mỗi nhánh khác đọc biến thể có tên trùng với giá trị của nó.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      vi: "Bắt đầu dùng thử miễn phí",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      vi: "Chỉ còn 3 chỗ, bắt đầu ngay",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

Xem [Biến thể](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md) để biết cách khai báo biến thể.

Các bảng liệt kê trong `database` hoạt động tương tự: `db.<table>.get()` và `list()` trả về biến thể của bản ghi có tên trùng với nhánh, hoặc bản ghi gốc với `"default"`. `variant` truyền vào lời gọi luôn được ưu tiên.

</Step>
<Step number={3} title="Đọc nội dung">

Component của bạn không có gì thay đổi: mỗi khách truy cập nhận biến thể của nhánh mình.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

Điều này áp dụng cho mọi package framework, gồm cả Next.js, Solid, Preact, Angular, Lit và vanilla JS.

</Step>
</Steps>

## Thử nghiệm code thay vì nội dung

Khi các nhánh thay đổi hành vi chứ không phải văn bản, hãy bỏ `dictionaries` và đọc flag:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

Xem [Đọc flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/feature_flags.md#đoc-flag) cho từng framework.

## Chọn ai tham gia

| Trường       | Tác dụng                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------ |
| `allocation` | Phần trăm khách truy cập tham gia (mặc định 100). Những người khác nhận giá trị của môi trường.              |
| `arms`       | Các giá trị cần so sánh, mỗi giá trị có thể kèm `weight`. `[{ weight: 1 }, { weight: 3 }]` chia 25 % / 75 %. |
| `when`       | Giới hạn thử nghiệm ở một số `locales`, `countries`, `urlPatterns` hoặc `devices`.                           |

Các trường này thuộc về một quy tắc loại `experiment`, trong `rules` của thử nghiệm:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % khách truy cập di động tại Pháp
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

Các quy tắc áp dụng theo thứ tự: quy tắc `target` hoặc `rollout` đặt trước sẽ đưa khách truy cập của nó ra khỏi thử nghiệm. Xem [Nhắm mục tiêu và thử nghiệm](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/feature_flags.md#nham-muc-tieu-va-thu-nghiem) để biết mọi quy tắc.

## Kiểm tra từng nhánh

Ép một nhánh bằng URL. Nhánh đó được giữ đến hết lượt truy cập:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

Phân tách nhiều flag bằng dấu phẩy: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

[Tiện ích trình duyệt Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/chrome_extension.md#thu-nghiem-a/b) liệt kê các nhánh trong thử nghiệm của bạn và ép một nhánh chỉ với một cú nhấp.

## Đo lường kết quả

Với [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md), mỗi lượt xem trang ghi lại nhánh đã phục vụ khách truy cập. Gọi `track()` ở nơi khách truy cập đạt mục tiêu:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

Kết quả đếm khách truy cập, không đếm lượt xem trang: một khách xem năm trang hoặc nhấp hai lần chỉ được tính một lần. Một mục tiêu được tính cho mọi thử nghiệm mà khách đã tham gia trước khi đạt nó, trên bất kỳ trang nào. Các nhánh bị ép và khách truy cập ngoài thử nghiệm không được tính. Kết quả xuất hiện trên trang thử nghiệm của dashboard.

<StudioView page="experiments" />

Để dùng công cụ analytics khác, đọc nhánh bằng `getFlagDecision` và gửi kèm các event của bạn:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

Khách truy cập ngoài thử nghiệm không có trường `experiment`, còn nhánh bị ép có `isForced: true`: hãy loại cả hai khỏi kết quả.

## Thay đổi một thử nghiệm đang chạy

Khách truy cập giữ nguyên nhánh chừng nào thử nghiệm còn giữ tên, các nhánh và trọng số của chúng.

- **Tăng `allocation`** giữ lại khách truy cập đã ở trong thử nghiệm và thêm người mới.
- **Thay đổi trọng số** chuyển một số khách truy cập sang nhánh khác.
- **Đổi tên `experiment`** phân lại toàn bộ các nhánh: chỉ làm vậy khi muốn bắt đầu lại từ đầu.
- **Hai flag có cùng tên `experiment`** và cùng các nhánh sẽ đặt khách truy cập vào cùng một nhánh ở cả hai. Dùng cách này để thử nghiệm một thay đổi trải trên nhiều flag.

Thử nghiệm khai báo trong `intlayer.config.ts` thay đổi khi rebuild. Thử nghiệm chạy từ dashboard đến ứng dụng của bạn qua [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md) không cần rebuild, và lần `intlayer build` tiếp theo có access key sẽ bao gồm chúng.

Để đếm lại từ đầu, admin của dự án có thể nhấp **Xóa dữ liệu** ở cuối tab **Thiết lập**. Thao tác này xóa người tham gia và chuyển đổi trong mọi môi trường dùng khóa của thử nghiệm, và không thể hoàn tác.

## Kết thúc một thử nghiệm

1. Đặt `default` của flag thành giá trị thắng (giá trị đặt trong Studio hoặc `flags.json` sẽ ghi đè nó: hãy cập nhật cả ở đó). Mọi khách truy cập ngoài thử nghiệm sẽ nhận giá trị này.
2. Xóa thử nghiệm khỏi `experiments`. Giờ mọi khách truy cập đều nhận giá trị thắng.
3. Sau khi deploy, chuyển nội dung thắng vào mục mặc định của dictionary, xóa các biến thể khác rồi xóa flag.

## Render phía server

Server chưa biết khách truy cập là ai. Nó render giá trị của môi trường, trình duyệt hydrate với cùng kết quả, và nhánh của khách truy cập được áp dụng ngay sau khi hydrate. Single-page app hiển thị đúng nhánh ngay từ lần render đầu tiên.

Để đọc nhánh của khách truy cập trên server (`getFlag`, server components), hãy cho Intlayer biết ai đã gửi request. Client components vẫn render giá trị của môi trường cho đến khi hydrate. Xem [Render phía server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/feature_flags.md#render-phia-server).

## FAQ

<FAQ>

<Question title="Khách truy cập có thấy nhánh đối chứng trước nhánh của mình không?">

Trong single-page app thì không: nhánh đã được biết trước lần render đầu tiên. Với render phía server, client components render giá trị của môi trường cho đến khi hydrate. Các lần đọc trên server nhận được nhánh của khách truy cập khi bạn cung cấp khách truy cập bằng `setFlagContextResolver`.

</Question>
<Question title="Điều gì xảy ra khi cookie bị xóa?">

Khách truy cập nhận id mới nên có thể rơi vào nhánh khác. Điều tương tự xảy ra giữa các trình duyệt và thiết bị.

</Question>
<Question title="Tôi có thể chạy nhiều thử nghiệm cùng lúc không?">

Có. Mỗi thử nghiệm tự chia khách truy cập, nên nhánh trong thử nghiệm này không nói lên gì về nhánh trong thử nghiệm khác.

</Question>
<Question title="Tôi có thể bắt đầu hoặc dừng thử nghiệm từ Studio không?">

Có, từ trang **Thử nghiệm A/B** của dashboard. Ứng dụng của bạn nhận thay đổi qua [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md) (`intlayer live`), không cần rebuild. Thử nghiệm từ dashboard được áp dụng trước các quy tắc trong `intlayer.config.ts`. Không có `intlayer live`, lần `intlayer build` tiếp theo có access key sẽ áp dụng thay đổi.

</Question>
<Question title="Mục tiêu có thể là một trang thay vì một cú nhấp không?">

Có. Trong dashboard, chọn mục tiêu **page** và nhập đường dẫn, chẳng hạn `/thank-you` hoặc `/checkout/*`. Mỗi lượt xem trang khớp được tính cho nhánh của khách truy cập, không cần gọi `track()`.

</Question>
<Question title="Làm sao để đo một mục tiêu?">

Gọi `track("goal")` từ `useTracker()`. Intlayer tính nó cho nhánh của mọi thử nghiệm đang chạy mà khách truy cập tham gia. Xem [Theo dõi mục tiêu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md#theo-doi-muc-tieu).

</Question>

</FAQ>
