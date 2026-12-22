---
createdAt: 2026-07-08
updatedAt: 2026-12-20
priority: 8
title: "Intlayer Analytics: ظهور المحتوى واختبارات A/B"
description: اكتشف كيف يقوم @intlayer/analytics بتتبع مشاهدات الصفحات/اللغات وعرض المحتوى، وكيفية استخدامه لإجراء اختبارات A/B على محتوى Intlayer الخاص بك.
keywords:
  - التحليلات
  - اختبار A/B
  - الجمهور
  - التدويل (Internationalization)
  - التوثيق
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
    changes: "`useTracker()` يحلّ محل `useConversion()` و`useExperiment()`: تأتي التجارب من الـ flags، وتُنسب الأهداف تلقائيًا"
  - version: 10.0.0
    date: 2026-12-13
    changes: "نُقلت صادرات Analytics إلى نقطة الدخول `/analytics` (مثل `react-intlayer/analytics`) وأُزيلت من جذر الحزمة"
  - version: 9.3.3
    date: 2026-08-22
    changes: "تفعيل التحليلات افتراضيًا عند تثبيت `@intlayer/analytics`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc، @intlayer/analytics package, provider/node-level tracking, A/B testing, dashboard"
author: aymericzip
---

# توثيق Intlayer Analytics

`@intlayer/analytics` هي حزمة مساعدة اختيارية تخبرك **بالمحتوى الذي يتم عرضه بالفعل** لزوارك، أي صفحة، بأي لغة (locale)، وأي جزء محدد من المحتوى المترجم، حتى تتمكن من فهم جمهورك وإجراء **اختبارات A/B على المحتوى**.

## جدول المحتويات

<TOC/>

## ما الذي يتم تتبعه

تجمع حزمة `@intlayer/analytics` ثلاثة أنواع من الأحداث المجهولة في دفعات:

| الحدث (Event)      | أين يتم التقاطه                                  | ماذا يخبرك                                                                                               |
| ------------------ | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `page_view`        | على مستوى المزود (`IntlayerProvider`)            | أي صفحة ولغة شاهدتها الجلسة، عند التحميل الأولي، أو تغيير المسار، أو تبديل اللغة.                         |
| `content_exposure` | على مستوى العقدة (`useIntlayer` / إضافات المفسر) | أي مفتاح قاموس / مسار مفتاح تم حله وعرضه بالفعل، وإذا كان جزءًا من تجربة، أي **متغير (variant)** تم عرضه. |
| `conversion`       | أينما تستدعي `track()`                           | هدف تحقّق (تسجيل، نقرة، شراء…)، يُحتسب أيضًا لفرع كل تجربة جارية.                                           |

يتم جمع الأحداث في الذاكرة وإرسالها كـ **طلب دفعة واحد كل 20 ثانية تقريبًا**، وليس عند كل ضغطة زر أو كل عملية تصيير (render)، لذا فإن التحليلات لا تؤثر أبدًا على وقت التصيير الأول ولا تضيف طلبًا عند كل تفاعل.

## كيف يدعم اختبارات A/B على المحتوى

تقرّر [التجارب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/ab_testing.md) أيّ قيمة من الـ flag، وبالتالي أيّ [متغيّر](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/variants.md) من المحتوى، يحصل عليه كل زائر. تُكمل التحليلات الحلقة دون أي كود إضافي:

1. كل مشاهدة صفحة تسجّل فرع كل تجربة يشارك فيها الزائر.
2. كل زائر يبلغ هدف `track()` يُحتسب مرة واحدة لهذه الفروع، أيًّا كانت الصفحة.
3. تقارن صفحة التجربة في لوحة التحكم بين الفروع وتخبرك عندما يفوز أحدها.

- [اختبار A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/ab_testing.md)

## لماذا تستخدم Intlayer Analytics بدلًا من Google Analytics؟

يحصي Google Analytics حركة المرور. أما Intlayer Analytics فيخبرك أيضًا بالمحتوى والترجمة التي رآها كل زائر، داخل المنصة نفسها التي تعدّل فيها هذا المحتوى.

<AccordionGroup>
<Accordion header="خفة الوزن">

يزن العميل **نحو 3.5 KB بعد ضغط gzip**، ويُحمَّل بشكل lazy من الـ bundle الخاص بك، ويرسل **طلبًا مجمّعًا واحدًا كل 20 ثانية تقريبًا**. أما Google Analytics فيحمّل `gtag.js` من نطاق تابع لجهة خارجية: نحو 150 KB مضغوطة، و450 KB من JavaScript يجب تحليلها (قياس ديسمبر 2026).

</Accordion>
<Accordion header="منصة متكاملة (all-in-one)">

المحتوى والترجمات والمتغيرات (variants) واختبارات A/B والتحويلات والتحليلات كلها في **لوحة تحكم واحدة وواجهة API واحدة**. لم يعد Google Analytics يوفّر اختبارات A/B منذ إيقاف Google Optimize في سبتمبر 2023، لذا تحتاج إلى أداة ثانية وإلى الكود الذي يربط بينهما.

</Accordion>
<Accordion header="مصمّم للتطبيقات متعددة اللغات">

يسجّل Intlayer **اللغة (locale) التي قدّمها تطبيقك فعلًا**، بينما يعكس بُعد "اللغة" في Google Analytics إعداد المتصفح. اللغة والبلد تقريران منفصلان، فليس كل المتحدثين بالفرنسية يعيشون في فرنسا. يحدّد كل عرض مفتاح القاموس واللغة والمتغير المعروض، فترى أي ترجمة تحقق أداءً أفضل.

</Accordion>
<Accordion header="الخصوصية">

**بدون cookies**، بينما يضع Google Analytics ملفات cookies باسم `_ga` تدوم سنتين. معرّف الجلسة خاص بكل تبويب ويتغيّر دوريًا؛ ولا تخزّن الواجهة الخلفية (backend) سوى تجزئة SHA-256 الخاصة به، ولا تخزّن عنوان IP أبدًا، وتحدّد موقع الزوار على مستوى البلد فقط. لا تتم مشاركة أي شيء مع Google، ويمكنك [استضافة الـ backend ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md) للاحتفاظ بالبيانات على بنيتك التحتية الخاصة. تضيف rollouts الـ flags والتجارب cookie مجهولة واحدة، `INTLAYER_VISITOR`، تُبقي كل زائر في الفرع نفسه.

</Accordion>
<Accordion header="جاهز للاستخدام (Plug and play)">

لا وسم script، ولا tag manager، ولا كود للأحداث. ثبّت `@intlayer/analytics`: يسجّل الـ provider الخاص بـ Intlayer الذي تستخدمه بالفعل مشاهدات الصفحات وتغييرات اللغة وعروض المحتوى، باستخدام إعدادات `editor` الحالية لديك.

</Accordion>
<Accordion header="سجل طويل الأمد">

المجاميع اليومية لمشاهدات الصفحات وعروض المحتوى والتحويلات **لا تنتهي صلاحيتها أبدًا**، لتتمكن من المقارنة من سنة إلى أخرى. يغطي المستخدمون النشطون آخر 400 يوم. في الخصائص القياسية لـ Google Analytics 4، تُحفظ البيانات على مستوى الأحداث المستخدمة في الاستكشافات لمدة 14 شهرًا كحد أقصى.

</Accordion>
<Accordion header="وكلاء الذكاء الاصطناعي">

باستخدام مفتاح وصول، يمنح [خادم MCP الخاص بـ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md) وكيل الذكاء الاصطناعي لديك التحليلات والقواميس معًا. يمكنه رصد اللغة الأضعف أداءً، وإعادة كتابة ترجمتها أو الـ call to action، ثم قراءة نتائج اختبار A/B.

</Accordion>
</AccordionGroup>

## التثبيت

`@intlayer/analytics` هي **تبعية اختيارية (optional dependency)** لكل حزمة إطار عمل (`react-intlayer`، `next-intlayer`، `vue-intlayer`، …)، لذا فهي موجودة بالفعل في معظم المشاريع. ثبّتها صراحةً إذا كان إعدادك يتخطى التبعيات الاختيارية (`npm install --no-optional`، …):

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

تثبيت الحزمة هو كل ما يلزم لتفعيل التحليلات: قيمة `analytics.enabled` الافتراضية هي `true`، ويحوّلها `@intlayer/config` إلى `false` عندما لا يعثر على الحزمة في مشروعك. إذا لم تقم بتثبيتها، فإن كل نقطة تكامل تتحول إلى عملية لا تفعل شيئًا (no-op)، انظر [تكلفة صفرية عند عدم التثبيت](#تكلفة-صفرية-عند-عدم-التثبيت) أدناه.

## التكوين (Configuration)

لا تحتاج التحليلات إلى أي إعداد للبدء: فهي **مفعّلة افتراضيًا** و**تعيد استخدام كتلة إعدادات `editor` الموجودة** لنقطة الإرسال ومفتاح المشروع.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: "your-client-id", // يستخدم أيضًا كمفتاح مشروع التحليلات
    clientSecret: "your-client-secret",
  },
  studio: {
    backendURL: "https://back.intlayer.org", // يستخدم أيضًا كنقطة نهاية لاستيعاب أحداث التحليلات
  },
};

export default config;
```

- `studio.backendURL`: عنوان URL الأساسي الذي يتم إرسال أحداث التحليلات إليه (`POST {backendURL}/api/analytics/events`).
- `auth.clientId`: مفتاح المشروع العام المنسوب إلى كل حدث يتم استيعابه. وهو يعمل أيضًا كـ **مفتاح تفعيل**: تظل التحليلات معطلة تمامًا (ومحذوفة كتعليمات برمجية ميتة، انظر أدناه) حتى يتم تكوين `clientId`.

إذا قمت بالاستضافة الذاتية لـ Intlayer (self-host)، فإن التحليلات تشير تلقائيًا إلى النسخة الخاصة بك لأنها تتشارك `studio.backendURL`.

### إلغاء الاشتراك (Opt-out)

تتيح كتلة `analytics` الاختيارية ضبط عملية الجمع، أو إيقافها تمامًا:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // الافتراضي: true, يستبعد التكامل بالكامل من الحزمة
    flushInterval: 20_000, // المللي ثانية بين عمليتَي إرسال مجمّعتين
    sampleRate: 1, // نسبة الجلسات المسجَّلة، من 0 (لا شيء) إلى 1 (الكل)
  },
};

export default config;
```

إلغاء تثبيت `@intlayer/analytics` له نفس أثر `enabled: false`. راجع [مرجع الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md#analytics-configuration) للاطلاع على قائمة الحقول الكاملة.

- [مرجع الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md#analytics-configuration)

## الاستخدام

### التتبع التلقائي على مستوى المزود

لا توجد تغييرات برمجية مطلوبة. بمجرد تثبيت `@intlayer/analytics` وتكوين `auth.clientId`، يقوم `IntlayerProvider` تلقائيًا بـ:

- تهيئة عميل التحليلات عند التحميل (mount)،
- تسجيل `page_view` عند التحميل الأولي،
- تسجيل `page_view` عند كل تغيير في اللغة (locale)،
- بدء حلقة الإرسال كل ~20 ثانية وإرسال أي أحداث متبقية عند إزالة التحميل / إغلاق التبويب (عبر `navigator.sendBeacon`، مع العودة إلى `fetch(..., { keepalive: true })`).

نقطة الدخول تختلف حسب إطار العمل، لكنها في كل الحالات نفس النقطة التي تستخدمها بالفعل لإعداد Intlayer، لذا لا يوجد شيء إضافي لإضافته:

<Tabs group="framework">
  <Tab label="React" value="react">

    يقوم `IntlayerProvider` بتحميل (mount) موفر التحليلات داخليًا.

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

    تُعيد `next-intlayer` تصدير `IntlayerProvider` الخاص بـ React، لذا يتم ربط التحليلات بنفس الطريقة.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    يقوم إضافة (plugin) `intlayer` بتسجيل خطافات (hooks) التحليلات ضمن دورة حياة المكون الجذري.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > مع Nuxt، تقوم `nuxt-intlayer` بتثبيت الإضافة نيابة عنك، فلا حاجة لأي إجراء.

  </Tab>
  <Tab label="Svelte" value="svelte">

    تبدأ `setupIntlayer()` التحليلات من المكون الذي يُعد Intlayer.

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

    يقوم `IntlayerProvider` بتحميل (mount) موفر التحليلات داخليًا.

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

    يقوم `IntlayerProvider` بتحميل موفر التحليلات بشكل كسول (lazy)، بحيث يبقى هذا الجزء (chunk) خارج المسار الحرج.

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

    تتضمن `provideIntlayer()` بالفعل `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > استخدم `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) بمفردها فقط إذا كنت تدير الموفرين (providers) بشكل فردي.

  </Tab>
</Tabs>

### التتبع التلقائي على مستوى العقدة (Node)

في كل مرة يقوم فيها `useIntlayer` بحل جزء من المحتوى لعرضه، يقوم المفسر بالإبلاغ عن حدث `content_exposure` لذلك الـ `dictionaryKey` المحدد + مسار المفتاح + اللغة، مرة أخرى، لا توجد تغييرات برمجية مطلوبة. يتم تجميع مرات العرض المتكررة لنفس العقدة داخل نافذة الإرسال في حدث واحد مع `count` (عدد)، لذلك فإن القائمة التي تتم إعادة تصييرها 50 مرة لا ترسل 50 حدثًا.

### تتبّع الأهداف

استدعِ `track()` حيث يحقّق الزائر هدفًا: تسجيل، أو نقرة على call to action، أو عملية شراء. تُصدَّر `useTracker()` من كل حزمة إطار عمل، بالتوقيع نفسه:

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

مرّر قيمة لجمعها لكل هدف، مثل الإيرادات: `track("purchase", { value: 49 })`.

يظهر كل هدف في قسم **الإشارات** في صفحة التحليلات. وعندما يشارك الزائر في [تجربة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/ab_testing.md)، يُحتسب الهدف أيضًا للفرع الذي حصل عليه: لا شيء تمرّره.

- [اختبار A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/ab_testing.md)

## الخصوصية والأداء

- **مجهول حسب التصميم**: يتم تحديد الجلسات بواسطة معرّف متغير (rotating id)؛ وتقوم الواجهة الخلفية (backend) دائمًا بتخزين **تجزئة SHA-256** فقط لهذا المعرف، ولا تقوم أبدًا بتخزين المعرف الخام، ولا تقوم أبدًا بتخزين عنوان IP.
- **التجارب**: لا يُرسَل المعرّف `INTLAYER_VISITOR` إلا مع مرات ظهور التجارب وأهدافها، فيُحتسب كل زائر مرة واحدة.
- **الموقع تقريبي**: فقط رمز الدولة، المستمد من رؤوس تحديد الموقع الجغرافي الخاصة بشبكة CDN (مثل `cf-ipcountry`، `x-vercel-ip-country`، ...)، لا يتم قراءة أو تخزين أي IP.
- **تستبعد عناوين URL معلمات البحث** افتراضيًا، لذلك لا يتم التقاط سلاسل الاستعلام (query strings) أبدًا.
- **أخذ العينات (Sampling)**: يتيح لك `sampleRate` الاحتفاظ بجزء بسيط فقط من أحداث عرض المحتوى في التطبيقات ذات حركة المرور العالية.
- **معالجة مجمعة (Batched)**: طلب واحد تقريبًا كل 20 ثانية (`flushInterval`)، أو في وقت مبكر إذا امتلأت الذاكرة المؤقتة (`maxBufferSize`)، لا يتم أبدًا إرسال طلب واحد لكل حدث.

### تكلفة صفرية عند عدم التثبيت

من دون تثبيت `@intlayer/analytics`، أو مع `analytics.enabled: false`، أو من دون `auth.clientId`، تُزال عملية الدمج من الـ bundle عند البناء: لا كود إضافي، ولا طلبات، ولا أخطاء.

لا تُحتسب أبدًا الجلسات داخل المحرّر المرئي لـ Intlayer.

## لوحة التحكم (Dashboard): صفحة التحليلات

بمجرد أن يجمع مشروعك الأحداث، فإن صفحة **التحليلات (Analytics)** في [Intlayer Studio](https://studio.intlayer.org/analytics) (تظهر في الشريط الجانبي بمجرد تحديد المشروع) تعرض:

- **المستخدمين النشطين**: الزوار الفريدين خلال النافذة الزمنية المحددة (7 / 30 / 90 يومًا).
- **المستخدمين اليوم** و **المستخدمين خلال آخر 7 أيام**.
- **مشاهدات الصفحة** خلال النافذة المحددة.
- **رسم بياني للتطور** للزوار الفريدين اليوميين.
- علامات تبويب لتحليل **اللغات (Locales)** و **الموقع (Location)**، مما يصنف جمهورك حسب اللغة وحسب البلد.
- **الإشارات**: كل هدف أُرسل عبر `track()`، يومًا بيوم، والتجارب التي احتسبته.

## روابط مفيدة

- [القواميس الديناميكية - المجموعات والمتغيرات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [محرر Intlayer المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [مرجع التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)
- [دليل الاستضافة الذاتية (Self-Hosting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)
