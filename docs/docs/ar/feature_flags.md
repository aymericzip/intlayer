---
createdAt: 2026-12-16
updatedAt: 2026-12-17
priority: 8
title: "Feature flags: flags مُنمَّطة تبدّلها من CMS دون rebuild"
description: "عرّف feature flags من نوع boolean وstring مُنمَّطة في intlayer.config.ts، واقرأها باستخدام useFlag في React وNext.js وVue وSvelte وSolid وPreact وAngular وLit أو vanilla JS، وبدّلها من Intlayer CMS دون rebuild."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - Live Sync
  - CMS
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
    date: 2026-12-17
    changes: "إضافة useFlag لـ Next.js وVue وSvelte وSolid وPreact وAngular وLit وvanilla JS؛ تُكتب القيم في وحدة JS؛ لا يحتوي flags.json إلا على القيم التي تحددها"
  - version: 10.0.0
    date: 2026-12-16
    changes: "السجل الأولي"
author: aymericzip
---

# Feature Flags في Intlayer

تتيح لك Feature flags تشغيل ميزة أو إيقافها، أو اختيار متغيّر، دون تغيير الكود. تعرّف كل flag في `intlayer.config.ts`، وتقرأه باستخدام `useFlag`، وتبدّله من [Intlayer CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_CMS.md). تستقبل التطبيقات العاملة القيمة الجديدة خلال ثوانٍ عبر [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md).

> Feature flags في مرحلة المعاينة: قد يتغير الـ API الخاص بها بعد.

## جدول المحتويات

<TOC />

## لماذا تستخدم feature flags في Intlayer؟

<AccordionGroup>
<Accordion header="مُنمَّطة من إعداداتك">

يعيد flag من نوع boolean القيمة `boolean`. ويعيد flag من نوع string اتحاد (union) قيمه المعلنة، لذا فإن `useFlag("pricing-layout")` نوعه `"grid" | "list"`. أي خطأ إملائي في المفتاح أو القيمة يفشل وقت الترجمة.

</Accordion>
<Accordion header="تُبدَّل دون rebuild">

غيّر قيمة في CMS وسيطبّقها كل تطبيق يعمل باستخدام `intlayer live` خلال ثوانٍ. استخدمها لإطلاق ميزة تدريجيًا، أو لإيقاف ميزة معطوبة في production.

</Accordion>
<Accordion header="تعمل بدون CMS">

تعيش القيم في ملف JSON داخل مشروعك. بدون مفتاح وصول، عدّل هذا الملف وسيقرأه تطبيقك. يضيف CMS فقط التعديل عن بُعد والتحديثات المباشرة.

</Accordion>
</AccordionGroup>

## الإعداد

<Steps>
<Step number={1} title="عرّف الـ flags">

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

أعد تشغيل خادم التطوير، أو شغّل `npx intlayer build`. يولّد Intlayer أنواع الـ flags وينشئ ملف `.intlayer/flag/flags.json` فارغًا، يمكنك فيه تجاوز قيمة محليًا.

</Step>
<Step number={2} title="اقرأ flag">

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

استدعِ `useFlag` ضمن سياق الحقن (injection context): مُهيّئ حقل أو الـ constructor.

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

داخل island، استخدم `useFlag` الخاص بإطار العمل المعني.

  </Tab>
</Tabs>

تُعاد معالجة المكوّنات التي تستخدم `useFlag` عند تغيّر القيمة.

</Step>
<Step number={3} title="أرسل الـ flags إلى CMS">

أنشئ مفتاح وصول في [Intlayer CMS](https://app.intlayer.org/projects#access-keys) (تستطيع المفاتيح الجديدة قراءة الـ flags وكتابتها افتراضيًا)، وأضفه إلى `.env`، ثم أرسل الإعدادات:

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

تظهر الـ flags في صفحة **Feature flags** في CMS مع قيمتها الافتراضية. لكل بيئة في CMS قيمها الخاصة.

</Step>
<Step number={4} title="طبّق التغييرات مباشرة">

فعّل Live Sync، ثم شغّل تطبيقك بجانب `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  editor: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    liveSync: true,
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

بدّل flag في CMS: تتحدث الصفحة دون إعادة تحميل.

يقدّم `intlayer live 3000:4143` تطبيقك على المنفذ `3000` ومسارات live تحت `/_intlayer`. راجع [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md) لمعرفة التفاصيل الخاصة بـ Next.js والخوادم الأخرى.

</Step>
</Steps>

## تعريف الـ flags

كل مفتاح في `flags` هو flag. تستخدم المفاتيح أحرفًا وأرقامًا و`.` و`_` و`-`، بحد أقصى 100 حرف.

| الحقل         | النوع                   | الوصف                                                                                |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------ |
| `type`        | `"boolean" \| "string"` | مطلوب.                                                                               |
| `values`      | `string[]`              | مطلوب لـ flag من نوع `string`: القيم التي يمكن أن يأخذها، واحدة على الأقل، دون تكرار. |
| `default`     | `boolean \| string`     | القيمة المستخدمة إلى أن يغيّرها أحد. الافتراضي `false`، أو أول قيمة في `values`.       |
| `description` | `string`                | تظهر في CMS.                                                                         |

لا يقبل flag من نوع string إلا قيمه المعلنة: النص الحر غير مدعوم، لذا فإن كل قيمة يتعامل معها كودك معروفة مسبقًا.

## قراءة الـ flags

خارج المكوّن (server components وloaders وmiddleware ومسارات API وصفحات Astro وسكربتات Node)، اقرأ القيمة الحالية باستخدام `getFlag`:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

تعيد كل حزمة إطار عمل تصدير `getFlag` و`getFlags` و`subscribeFlags`. يستدعيك `subscribeFlags` عند كل تغيير.

## من أين تأتي القيم

يختار Intlayer أول قيمة صالحة بهذا الترتيب:

1. قيمة CMS للبيئة، طالما يعمل `intlayer live` بمفتاح وصول. تبقى في الذاكرة.
2. `.intlayer/flag/flags.json`، الذي يمكنك تعديله يدويًا.
3. `default` الخاص بالتعريف.

لا يحتوي `flags.json` إلا على القيم التي تحددها. لا يكتب Intlayer أي قيمة فيه أبدًا، لذا فإن `default` الذي يتغير في `intlayer.config.ts` ينطبق على كل flag لا يحدده الملف. احذف مفتاحًا من الملف للعودة إلى القيمة الافتراضية:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

يقرأ `intlayer build` الملف والقيم الافتراضية فقط. تُتجاهل أي قيمة لا تطابق تعريفها (خطأ إملائي في JSON، أو قيمة string محذوفة) مع تحذير في الطرفية، وتُطبَّق القيمة الافتراضية. يبقى الملف نفسه كما كتبته.

أضف `flags.json` إلى commit إذا كان فريقك يريد مشاركة القيم المحلية نفسها، أو تجاهله ليحتفظ كل مطوّر بقيمه. يحتفظ به `npx intlayer build --clean`.

## في production

وقت الـ build، يكتب Intlayer القيم في `.intlayer/main/flags.mjs`، وهي وحدة JavaScript بسيطة تُضمَّن في تطبيقك. لا يُستورد `flags.json` أبدًا، ولا يحتاج التطبيق المنشور إلى المجلد `.intlayer`.

> أبقِ `.intlayer` سليمًا حتى يتم build تطبيقك: يحلّ الـ bundler الـ flags من خلاله. لا تحذفه ولا تستبعده من سياق الـ build (`.dockerignore`، ذاكرة CI المؤقتة) بين `intlayer build` وbuild تطبيقك.

يحتفظ التطبيق المُجمَّع بقيم الـ build الخاص به. لتبديل الـ flags دون rebuild، شغّله باستخدام `intlayer live` مع تفعيل Live Sync ([الخطوة 4](#الإعداد)):

- **المتصفحات** تستمع إلى `intlayer live` وتحدّث الصفحات المفتوحة.
- **خادمك** (العرض على الخادم، مسارات API) يحدّث القيم في الخلفية، مرة واحدة في الثانية على الأكثر.
- **خادم Node بسيط** (بدون bundler) يقرأ القيم المولَّدة في `.intlayer/main`: انشر هذا المجلد معه.

في وضع proxy (`intlayer live 3000:4143`)، يتشارك تطبيقك وLive Sync منفذًا واحدًا: لا حاجة إلى نطاق فرعي ولا إلى مسار إضافي. راجع [نشر Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md#نشر-live-sync).

## تبديل الـ flags من CMS

تعرض صفحة **Feature flags** في CMS الـ flags الخاصة بالبيئة المحددة. غيّر البيئة من الشريط العلوي.

- يغيّر المفتاح (switch) flag من نوع boolean، وتغيّر القائمة flag من نوع string.
- يطلب التغيير في production تأكيدًا أولًا.
- يظهر **إعادة التعيين إلى القيمة الافتراضية** عندما تختلف القيمة عن قيمتها الافتراضية.
- ينتقل flag محذوف من `intlayer.config.ts` إلى **لم يعد معرّفًا**. يتجاهله تطبيقك. احذفه عندما لا يستخدمه أي branch.

يستطيع مديرو المشروع وأعضاؤه تبديل الـ flags. أما المراجعون فيمكنهم الاطلاع عليها فقط.

## FAQ

<FAQ>

<Question title="هل أحتاج إلى Intlayer CMS؟">

لا. بدون مفتاح وصول، عدّل `.intlayer/flag/flags.json` وسيقرأه تطبيقك. مع تفعيل Live Sync وتشغيل `npx intlayer live`، يؤدي تعديل الملف أيضًا إلى تحديث الصفحات المفتوحة.

</Question>
<Question title="هل يمكنني استهداف مستخدم أو لغة أو نسبة مئوية من الزوار؟">

ليس بعد. للـ flag قيمة واحدة لكل بيئة. قواعد الاستهداف والإطلاق التدريجي مخطط لها.

</Question>
<Question title="هل ينطبق تغيير الـ flag على تطبيق تم نشره بالفعل؟">

نعم، إذا كان التطبيق يعمل باستخدام `intlayer live` وكان Live Sync مفعّلًا: تتبع الصفحات المفتوحة والعرض على الخادم التغيير. أما التطبيق الذي بدأ بدونه فيحتفظ بقيم الـ build الخاص به حتى الـ build التالي. راجع [في production](#في-production).

</Question>
<Question title="هل تجعل الـ flags الحزمة الخاصة بي أثقل؟">

بالكاد. القيم عبارة عن كائن صغير مكتوب في وحدة مولَّدة. لا يُفتح الاتصال المباشر إلا عندما يقرأ مكوّن flag ويكون Live Sync مفعّلًا.

</Question>
<Question title="ماذا يحدث مع العرض على الخادم؟">

تُعرض المكوّنات دون عدم تطابق في hydration. مع Next.js، يعرض الخادم القيم المباشرة ويرسلها مع HTML. مع الأطر الأخرى، تعرض المكوّنات قيم الـ build على الخادم وأثناء الـ hydration، ثم تُظهر القيم المباشرة. يعيد `getFlag` خارج المكوّنات القيمة المباشرة دائمًا.

</Question>

</FAQ>
