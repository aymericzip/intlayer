---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flags: flags مُنمَّطة تبدّلها من Studio دون rebuild"
description: "عرّف feature flags من نوع boolean وstring مُنمَّطة في intlayer.config.ts، واقرأها باستخدام useFlag في React وNext.js وVue وSvelte وSolid وPreact وAngular وLit أو vanilla JS، وبدّلها من Intlayer Studio دون rebuild."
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
    changes: "يأخذ `experiment` في القاعدة افتراضيًا مفتاح تجربتها؛ يتضمن `intlayer build` قيم CMS وقواعده عند وجود مفتاح وصول"
  - version: 10.0.0
    date: 2026-12-17
    changes: "إضافة `experiments`: قواعد الاستهداف والإطلاق التدريجي واختبارات A/B على flag، إضافةً إلى القواميس والجداول التي يتبعه متغيّرها"
  - version: 10.0.0
    date: 2026-12-17
    changes: "إضافة useFlag لـ Next.js وVue وSvelte وSolid وPreact وAngular وLit وvanilla JS؛ تُكتب القيم في وحدة JS؛ لا يحتوي flags.json إلا على القيم التي تحددها"
  - version: 10.0.0
    date: 2026-12-16
    changes: "السجل الأولي"
author: aymericzip
---

# Feature Flags في Intlayer

تتيح لك Feature flags تشغيل ميزة أو إيقافها، أو اختيار متغيّر، دون تغيير الكود. تعرّف كل flag في `intlayer.config.ts`، وتقرأه باستخدام `useFlag`، وتبدّله من [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md). تستقبل التطبيقات العاملة القيمة الجديدة خلال ثوانٍ عبر [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md).

> Feature flags في مرحلة المعاينة: قد يتغير الـ API الخاص بها بعد.

## جدول المحتويات

<TOC />

## لماذا تستخدم feature flags في Intlayer؟

<AccordionGroup>
<Accordion header="مُنمَّطة من إعداداتك">

يعيد flag من نوع boolean القيمة `boolean`. ويعيد flag من نوع string اتحاد (union) قيمه المعلنة، لذا فإن `useFlag("pricing-layout")` نوعه `"grid" | "list"`. أي خطأ إملائي في المفتاح أو القيمة يفشل وقت الترجمة.

</Accordion>
<Accordion header="تُبدَّل دون rebuild">

غيّر قيمة في Studio وسيطبّقها كل تطبيق يعمل باستخدام `intlayer live` خلال ثوانٍ. استخدمها لإطلاق ميزة تدريجيًا، أو لإيقاف ميزة معطوبة في production.

</Accordion>
<Accordion header="تعمل بدون Studio">

تعيش القيم في ملف JSON داخل مشروعك. بدون مفتاح وصول، عدّل هذا الملف وسيقرأه تطبيقك. يضيف Studio فقط التعديل عن بُعد والتحديثات المباشرة.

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
<Step number={3} title="أرسل الـ flags إلى Studio">

أنشئ مفتاح وصول في [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) (تستطيع المفاتيح الجديدة قراءة الـ flags وكتابتها افتراضيًا)، وأضفه إلى `.env`، ثم أرسل الإعدادات:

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

تظهر الـ flags في صفحة **Feature flags** في Studio مع قيمتها الافتراضية. لكل بيئة في Studio قيمها الخاصة.

</Step>
<Step number={4} title="طبّق التغييرات مباشرة">

فعّل Live Content، ثم شغّل تطبيقك بجانب `intlayer live`:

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

بدّل flag في Studio: تتحدث الصفحة دون إعادة تحميل.

يقدّم `intlayer live 3000:4143` تطبيقك على المنفذ `3000` ومسارات live تحت `/_intlayer`. راجع [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md) لمعرفة التفاصيل الخاصة بـ Next.js والخوادم الأخرى.

</Step>
</Steps>

## تعريف الـ flags

كل مفتاح في `flags` هو flag. تستخدم المفاتيح أحرفًا وأرقامًا و`.` و`_` و`-`، بحد أقصى 100 حرف.

| الحقل         | النوع                   | الوصف                                                                                |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------ |
| `type`        | `"boolean" \| "string"` | مطلوب.                                                                               |
| `values`      | `string[]`              | مطلوب لـ flag من نوع `string`: القيم التي يمكن أن يأخذها، واحدة على الأقل، دون تكرار. |
| `default`     | `boolean \| string`     | القيمة المستخدمة إلى أن يغيّرها أحد. الافتراضي `false`، أو أول قيمة في `values`.       |
| `description` | `string`                | تظهر في Studio.                                                                      |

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

## الاستهداف والتجارب

افتراضيًا، يحصل كل زائر على قيمة البيئة. تقدّم `experiments` قيمة أخرى لبعض الزوار، ويمكنها اختيار المحتوى الذي يتبع الـ flag. لا يعرّف الـ flag سوى قيمه: وكل ما عدا ذلك موجود في تجاربه.

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // كل الزوار الناطقين بالفرنسية
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // ثم 10 % من زوار الهاتف المحمول
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // يشارك 20 % من الزوار
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| الحقل          | الوصف                                                                                                    |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| `flag`         | مطلوب. مفتاح الـ flag الذي تقدّمه التجربة.                                                                |
| `rules`        | القواعد التي تحدّد أي زائر يحصل على أي قيمة.                                                              |
| `dictionaries` | القواميس التي يتبع متغيّرها الـ flag. راجع [الـ flags التي تختار المحتوى](#الـ-flags-التي-تختار-المحتوى). |
| `database`     | جداول قاعدة البيانات التي يتبع متغيّرها الـ flag.                                                         |
| `description`  | الغرض من التجربة.                                                                                        |

يقرأ Intlayer القواعد بالترتيب، وقواعد التجربة الأولى للـ flag قبل قواعد التجربة التالية. تحسم أول قاعدة تنطبق، والزائر الذي لا تنطبق عليه أي قاعدة يحصل على قيمة البيئة.

| القاعدة      | تنطبق على                                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `target`     | كل الزوار المطابقين لـ `when`.                                                                                                 |
| `rollout`    | نسبة `percentage` % من الزوار المطابقين لـ `when`. رفع النسبة يُبقي الزوار المشمولين سابقًا.                                     |
| `experiment` | نسبة `allocation` % من الزوار المطابقين لـ `when` (الكل افتراضيًا)، موزّعين على `arms` حسب `weight`. الفرع الأول هو فرع المقارنة. |

يحصر `when` القاعدة في جمهور محدّد. ويجب أن تتطابق كل الحقول التي تضبطها:

| الحقل         | يطابق                                                    |
| ------------- | -------------------------------------------------------- |
| `locales`     | لغة الزائر (locale). تطابق `"fr"` أيضًا `"fr-CA"`.        |
| `countries`   | بلد الزائر (رمز ISO)، عندما يوفّره خادمك.                 |
| `urlPatterns` | مسار الصفحة (pathname). يطابق `*` أي محارف: `"/blog/*"`. |
| `devices`     | `"mobile"` أو `"tablet"` أو `"desktop"`.                 |

يحتفظ الزائر بالقيمة نفسها في كل زيارة. يخزّن Intlayer معرّفًا مجهولًا في cookie باسم `INTLAYER_VISITOR` ويستنتج القيمة منه: لا طلبات ولا تخزين لكل flag. يحتاج الإطلاق التدريجي والتجارب إلى هذا المعرّف، لذا فإن القراءة دون زائر (build أو سكربت) لا تطبّق سوى قواعد `target`.

للتحقق من قيمة، افرضها عبر الـ URL. وتبقى مفروضة حتى نهاية الزيارة:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

يعيد `useFlag` و`getFlag` القيمة المقدَّمة للزائر. ويخبرك `getFlagDecision` أيضًا بالقاعدة أو التجربة التي اختارتها:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

للاطلاع على اختبار A/B خطوة بخطوة، من التعريف إلى النتائج، راجع [اختبارات A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/ab_testing.md).

> تُطبَّق القواعد المضبوطة في Studio قبل قواعد `intlayer.config.ts`. تصل إلى تطبيقك عبر `intlayer live`، أو مع `intlayer build` التالي الذي يملك مفتاح وصول.

## الـ flags التي تختار المحتوى

يمكن للتجربة أن تجعل قاموسًا يتبع الـ flag الخاص بها. تقرأ مكوّناتك القاموس كالمعتاد: فهي لا تقرأ الـ flag أبدًا.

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
      ar: "بقيت 3 أماكن فقط",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // متغيّر فرع الزائر
```

- يقدّم flag من نوع string المتغيّر الذي يحمل اسم قيمته. ويقدّم `"default"` الإدخال الافتراضي، لذا يجب على الـ flag الذي يختار المحتوى أن يعرّف `"default"` ضمن `values`.
- يقدّم flag من نوع boolean المتغيّر الذي يحمل اسم الـ flag عند `true`، والإدخال الافتراضي عند `false`.
- إذا لم يعرّف القاموس متغيّرًا ما، يُستخدم متغيّر الـ provider ثم الإدخال الافتراضي.
- الأولوية دائمًا للمتغيّر الممرَّر في الاستدعاء (`useIntlayer("cta", { variant: "urgent" })`).
- لا يمكن للقاموس أن يتبع أكثر من flag واحد.
- ينبّهك `intlayer build` عندما ينقص قاموسًا الـ variant الخاص بقيمة من قيم الـ flag الخاص به: سيرى الزوار الذين يحصلون على هذه القيمة الإدخال الافتراضي.

### العرض من جانب الخادم

لا يعرف الخادم الزائر بعد: فهو يعرض القيمة التي يحصل عليها زائر بلا معرّف، وينفّذ المتصفح الـ hydration بالمخرجات نفسها. تُطبَّق قيمة الزائر مباشرةً بعد الـ hydration. ويعرضها تطبيق الصفحة الواحدة منذ العرض الأول.

لعرض قيمة الزائر على الخادم، أخبر Intlayer بهوية زائر الطلب:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

لا يتحمّل تطبيقك تكلفة هذه الميزات إلا عند استخدامها: المشروع الذي لا يحتوي على `experiments` لا يضمّ أي جزء من هذا الكود.

## من أين تأتي القيم

يختار Intlayer أول قيمة صالحة بهذا الترتيب:

1. قيمة Studio للبيئة، طالما يعمل `intlayer live` بمفتاح وصول، أو كما يجلبها `intlayer build` بمفتاح وصول.
2. `.intlayer/flag/flags.json`، الذي يمكنك تعديله يدويًا.
3. `default` الخاص بالتعريف.

لا يحتوي `flags.json` إلا على القيم التي تحددها. لا يكتب Intlayer أي قيمة فيه أبدًا، لذا فإن `default` الذي يتغير في `intlayer.config.ts` ينطبق على كل flag لا يحدده الملف. احذف مفتاحًا من الملف للعودة إلى القيمة الافتراضية:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

من دون مفتاح وصول، يقرأ `intlayer build` الملف والقيم الافتراضية فقط. ومع مفتاح، يجلب أيضًا القيم والقواعد المضبوطة في Studio ويكتبها في الـ build، وليس في `flags.json` أبدًا. تُتجاهل أي قيمة لا تطابق تعريفها (خطأ إملائي في JSON، أو قيمة string محذوفة) مع تحذير في الطرفية، وتُطبَّق القيمة الافتراضية. يبقى الملف نفسه كما كتبته.

أضف `flags.json` إلى commit إذا كان فريقك يريد مشاركة القيم المحلية نفسها، أو تجاهله ليحتفظ كل مطوّر بقيمه. يحتفظ به `npx intlayer build --clean`.

## في production

وقت الـ build، يكتب Intlayer القيم في `.intlayer/main/flags.mjs`، وهي وحدة JavaScript بسيطة تُضمَّن في تطبيقك. لا يُستورد `flags.json` أبدًا، ولا يحتاج التطبيق المنشور إلى المجلد `.intlayer`.

> أبقِ `.intlayer` سليمًا حتى يتم build تطبيقك: يحلّ الـ bundler الـ flags من خلاله. لا تحذفه ولا تستبعده من سياق الـ build (`.dockerignore`، ذاكرة CI المؤقتة) بين `intlayer build` وbuild تطبيقك.

يحتفظ التطبيق المُجمَّع بقيم الـ build الخاص به. لتبديل الـ flags دون rebuild، شغّله باستخدام `intlayer live` مع تفعيل Live Content ([الخطوة 4](#الإعداد)):

- **المتصفحات** تستمع إلى `intlayer live` وتحدّث الصفحات المفتوحة.
- **خادمك** (العرض على الخادم، مسارات API) يحدّث القيم في الخلفية، مرة واحدة في الثانية على الأكثر.
- **خادم Node بسيط** (بدون bundler) يقرأ القيم المولَّدة في `.intlayer/main`: انشر هذا المجلد معه.

في وضع proxy (`intlayer live 3000:4143`)، يتشارك تطبيقك وLive Content منفذًا واحدًا: لا حاجة إلى نطاق فرعي ولا إلى مسار إضافي. راجع [نشر Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md#نشر-live-content).

## تبديل الـ flags من Studio

تعرض صفحة **Feature flags** في Studio الـ flags الخاصة بالبيئة المحددة. غيّر البيئة من الشريط العلوي.

- يغيّر المفتاح (switch) flag من نوع boolean، وتغيّر القائمة flag من نوع string.
- يطلب التغيير في production تأكيدًا أولًا.
- يظهر **إعادة التعيين إلى القيمة الافتراضية** عندما تختلف القيمة عن قيمتها الافتراضية.
- ينتقل flag محذوف من `intlayer.config.ts` إلى **لم يعد معرّفًا**. يتجاهله تطبيقك. احذفه عندما لا يستخدمه أي branch.

يستطيع مديرو المشروع وأعضاؤه تبديل الـ flags. أما المراجعون فيمكنهم الاطلاع عليها فقط.

## FAQ

<FAQ>

<Question title="هل أحتاج إلى Intlayer Studio؟">

لا. بدون مفتاح وصول، عدّل `.intlayer/flag/flags.json` وسيقرأه تطبيقك. مع تفعيل Live Content وتشغيل `npx intlayer live`، يؤدي تعديل الملف أيضًا إلى تحديث الصفحات المفتوحة.

</Question>
<Question title="هل يمكنني استهداف مستخدم أو لغة أو نسبة مئوية من الزوار؟">

نعم، باستخدام `experiments`: لغة أو بلد أو URL أو جهاز أو نسبة من الزوار أو اختبار A/B. راجع [الاستهداف والتجارب](#الاستهداف-والتجارب). يمكنك أيضًا بدء اختبار A/B من Studio: راجع [اختبارات A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/ab_testing.md).

</Question>
<Question title="هل ينطبق تغيير الـ flag على تطبيق تم نشره بالفعل؟">

نعم، إذا كان التطبيق يعمل باستخدام `intlayer live` وكان Live Content مفعّلًا: تتبع الصفحات المفتوحة والعرض على الخادم التغيير. أما التطبيق الذي بدأ بدونه فيحتفظ بقيم الـ build الخاص به حتى الـ build التالي. راجع [في production](#في-production).

</Question>
<Question title="هل تجعل الـ flags الحزمة الخاصة بي أثقل؟">

بالكاد. القيم عبارة عن كائن صغير مكتوب في وحدة مولَّدة. لا يُفتح الاتصال المباشر إلا عندما يقرأ مكوّن flag ويكون Live Content مفعّلًا.

</Question>
<Question title="ماذا يحدث مع العرض على الخادم؟">

تُعرض المكوّنات دون عدم تطابق في hydration. مع Next.js، يعرض الخادم القيم المباشرة ويرسلها مع HTML. مع الأطر الأخرى، تعرض المكوّنات قيم الـ build على الخادم وأثناء الـ hydration، ثم تُظهر القيم المباشرة. يعيد `getFlag` خارج المكوّنات القيمة المباشرة دائمًا.

</Question>

</FAQ>
