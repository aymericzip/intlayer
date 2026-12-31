---
createdAt: 2026-07-08
updatedAt: 2026-12-30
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
    changes: "`useTracker()` يحلّ محل `useConversion()` و`useExperiment()`: تأتي التجارب من الـ flags، وتُنسب الأهداف تلقائيًا. نُقلت صادرات Analytics إلى نقطة الدخول `/analytics` (مثل `react-intlayer/analytics`) وأُزيلت من جذر الحزمة"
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

يتم جمع الأحداث في الذاكرة وإرسالها كـ **طلب دفعة واحد كل 20 ثانية تقريبًا**، وليس عند كل ضغطة زر أو كل عملية تصيير (render)، لذا فإن التحليلات لا تؤثر أبدًا على وقت التصيير الأول. الاستثناء هو هدف `track()`: يُرسَل فورًا.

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

**بدون cookies**، بينما يضع Google Analytics ملفات cookies باسم `_ga` تدوم سنتين. معرّف الجلسة خاص بكل تبويب ويتغيّر دوريًا؛ ولا تخزّن الواجهة الخلفية (backend) سوى تجزئة SHA-256 الخاصة به، ولا تخزّن عنوان IP أبدًا. تحتفظ الإحصاءات اليومية بالبلد فقط، بينما يحتفظ العرض المباشر أيضًا بالمدينة وبإحداثيات مقرّبة إلى نحو 1 كم، لمدة ساعة. لا تتم مشاركة أي شيء مع Google، ويمكنك [استضافة الـ backend ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md) للاحتفاظ بالبيانات على بنيتك التحتية الخاصة. تضيف rollouts الـ flags والتجارب cookie مجهولة واحدة، `INTLAYER_VISITOR`، تُبقي كل زائر في الفرع نفسه. يضيف خيار [`crossDomain`](#الزيارات-عبر-النطاقات-الفرعية)، المعطّل افتراضيًا، cookie باسم `INTLAYER_SESSION`.

</Accordion>
<Accordion header="جاهز للاستخدام (Plug and play)">

لا وسم script، ولا tag manager، ولا كود للأحداث. ثبّت `@intlayer/analytics`: يسجّل الـ provider الخاص بـ Intlayer الذي تستخدمه بالفعل مشاهدات الصفحات وتغييرات اللغة وعروض المحتوى، باستخدام إعدادات `auth` و`studio` الحالية لديك.

</Accordion>
<Accordion header="سجل طويل الأمد">

المجاميع اليومية لمشاهدات الصفحات وعروض المحتوى والتحويلات **لا تنتهي صلاحيتها أبدًا**، لتتمكن من المقارنة من سنة إلى أخرى. يغطي المستخدمون النشطون آخر 400 يوم. في الخصائص القياسية لـ Google Analytics 4، تُحفظ البيانات على مستوى الأحداث المستخدمة في الاستكشافات لمدة 14 شهرًا كحد أقصى.

</Accordion>
<Accordion header="وكلاء الذكاء الاصطناعي">

باستخدام مفتاح وصول، يمنح [خادم MCP الخاص بـ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md) وكيل الذكاء الاصطناعي لديك التحليلات والقواميس معًا. يمكنه رصد اللغة الأضعف أداءً، وإعادة كتابة ترجمتها أو الـ call to action، ثم قراءة نتائج اختبار A/B.

</Accordion>
</AccordionGroup>

## التثبيت

`@intlayer/analytics` هي **تبعية اختيارية (optional dependency)** لكل حزمة إطار عمل (`react-intlayer`، `next-intlayer`، `vue-intlayer`، …)، لذا فهي موجودة بالفعل في معظم المشاريع. ثبّتها صراحةً إذا كان إعدادك يتخطى التبعيات الاختيارية (`npm install --no-optional`، وعمليات التثبيت مع `NODE_ENV=production` في بعض مديري الحزم، …):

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

تثبيت الحزمة يفعّل التحليلات بمجرد ضبط `auth.clientId`: قيمة `analytics.enabled` الافتراضية هي `true`، ويحوّلها `@intlayer/config` إلى `false` عندما لا يعثر على الحزمة في مشروعك. إذا لم تقم بتثبيتها، فإن كل نقطة تكامل تتحول إلى عملية لا تفعل شيئًا (no-op)، انظر [تكلفة صفرية عند عدم التثبيت](#تكلفة-صفرية-عند-عدم-التثبيت) أدناه.

## التكوين (Configuration)

لا تحتاج التحليلات إلى أي إعداد للبدء: فهي **مفعّلة افتراضيًا** و**تعيد استخدام كتلتي إعدادات `auth` و`studio` الموجودتين** لنقطة الإرسال ومفتاح المشروع.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // هذا النطاق فقط يمكنه إرسال الأحداث
    clientId: "your-client-id", // يستخدم أيضًا كمفتاح مشروع التحليلات
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // يستخدم أيضًا كنقطة نهاية لاستيعاب أحداث التحليلات
  },
};

export default config;
```

- `auth.backendURL`: عنوان URL الأساسي الذي يتم إرسال أحداث التحليلات إليه (`POST {backendURL}/api/public/events`).
- `auth.clientId`: مفتاح المشروع **العام**. يعرّف المشروع عندما يطلب الـ SDK رمز ingest، ويعمل كـ **مفتاح تفعيل**: تظل التحليلات معطلة تمامًا (وتُحذف بواسطة tree-shaking، انظر أدناه) حتى يتم ضبط `clientId`.
- `auth.clientSecret`: **لا تستخدمه التحليلات أبدًا، ولا يُرسَل إلى المتصفح.** إنه اعتماد خاص بالخادم فقط.

لا يحتاج مفتاح الوصول إلى أي صلاحية خاصة لإرسال الأحداث. صلاحية `analytics:read` تخص قراءة التقارير فقط، من خادم MCP مثلًا.

`auth.applicationURL` مطلوب، ويُرسَل إلى المشروع عبر `npx intlayer config push`. تُسجَّل فقط الأحداث المُرسَلة من نطاقه ونطاقاته الفرعية. مع `https://example.com` يُقبل `www.example.com` و`fr.example.com`. أما الأحداث القادمة من `localhost` ومن عمليات نشر المعاينة على نطاق آخر، والطلبات التي لا تحمل ترويسة `Origin` مثل طلبات التطبيقات الأصلية، فتُتجاهل. إذا كان التطبيق يعمل على نطاق آخر في staging، فأنشئ [بيئة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/projects.md#use-environments) وأرسل عنوان URL الخاص بها عبر `npx intlayer config push --env staging`. عندها تُقبل أحداثها وتُحتسب في التقارير نفسها.

استخدم مشروعًا واحدًا لكل تطبيق: عندها تصف تقارير المشروع جمهورًا واحدًا، ولا تؤثر أعلامه ومفاتيح الوصول الخاصة به إلا في هذا التطبيق. يمكن للمشاريع [مشاركة القواميس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md#projectids-string)، فتستطيع عدة تطبيقات استخدام المحتوى نفسه.

إذا رُفض مفتاح الوصول، يسجّل الـ SDK خطأً في console المتصفح. إمّا أن المفتاح غير موجود (تحقّق من `auth.clientId`)، أو أن الصفحة ليست على أحد نطاقات `auth.applicationURL`.

إذا قمت بالاستضافة الذاتية لـ Intlayer (self-host)، فإن التحليلات تشير تلقائيًا إلى النسخة الخاصة بك لأنها تتشارك `auth.backendURL`.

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
- تسجيل `page_view` عند كل تغيير في المسار (route) أو اللغة (locale)،
- بدء حلقة الإرسال كل ~20 ثانية وإرسال أي أحداث متبقية عند إزالة التحميل / إغلاق التبويب (عبر `fetch(..., { keepalive: true })`، مع العودة إلى `navigator.sendBeacon`).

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
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // إبقاء اللغة متزامنة عند التنقل بين اللغات
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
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

في كل مرة يقوم فيها `useIntlayer` بحل جزء من المحتوى لعرضه، يقوم المفسر بالإبلاغ عن حدث `content_exposure` لذلك الـ `dictionaryKey` المحدد + مسار المفتاح + اللغة، مرة أخرى، لا توجد تغييرات برمجية مطلوبة. تُحتسب كل عقدة مرة واحدة لكل مشاهدة صفحة، لذا فإن القائمة التي يعاد تصييرها 50 مرة ترسل حدثًا واحدًا، لا 50.

### تتبّع الأهداف

استدعِ `track()` حيث يحقّق الزائر هدفًا: تسجيل، أو نقرة على call to action، أو عملية شراء. تملك `useTracker()` التوقيع نفسه في كل حزمة من حزم أطر العمل التالية:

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

## الزيارات عبر النطاقات الفرعية

افتراضيًا، يبدأ الزائر الذي ينتقل من `example.com` إلى `app.example.com` زيارة جديدة. فعّل `crossDomain` في إعدادات كل تطبيق للاحتفاظ بمعرّف الزيارة نفسه:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // الافتراضي: false
  },
};

export default config;
```

تخزّن حزمة SDK معرّف الزيارة في cookie باسم `INTLAYER_SESSION` على أوسع نطاق يقبله المتصفح، فلا حاجة إلى إدخال أي نطاق. تُحذف الـ cookie بعد 30 دقيقة دون مشاهدة صفحة أو بلوغ هدف. وتُحتسب عندئذ علامات التبويب المفتوحة على الموقع زيارة واحدة.

- تحتفظ التطبيقات على نطاقات مختلفة (`example.com` و`example.app`) بزيارات منفصلة.
- لا تزال التقارير ومسارات التحويل تقرأ مشروعًا واحدًا في كل مرة.

> قد تتطلب هذه الـ cookie موافقة الزائر، خصوصًا في الاتحاد الأوروبي. لا تكتبها حزمة SDK، بل تحذفها، ما دام خيار `isCookieEnabled` في provider الخاص بـ Intlayer يساوي `false`.

## الخصوصية والأداء

- **مجهول حسب التصميم**: يتم تحديد الجلسات بواسطة معرّف متغير (rotating id)؛ وتقوم الواجهة الخلفية (backend) دائمًا بتخزين **تجزئة SHA-256** فقط لهذا المعرف، ولا تقوم أبدًا بتخزين المعرف الخام، ولا تقوم أبدًا بتخزين عنوان IP.
- **التجارب**: لا يُرسَل المعرّف `INTLAYER_VISITOR` إلا مع مرات ظهور التجارب وأهدافها، فيُحتسب كل زائر مرة واحدة.
- **الزيارات**: لحساب [الأقماع](#الأقماع)، تُحفظ صفحات كل جلسة وأهدافها بالترتيب لمدة 91 يومًا، مع معرّف الجلسة المُجزّأ (hash) واللغة ورمز البلد.
- **الموقع**: تحتفظ الإحصاءات اليومية والزيارات برمز البلد فقط. يحتفظ العرض المباشر أيضًا بالمدينة وبإحداثيات مقرّبة إلى نحو 1 كم، لمدة ساعة. يأتي كلاهما من رؤوس تحديد الموقع الجغرافي في شبكة CDN (`cf-ipcountry`, `x-vercel-ip-country`, …). وإذا خلت هذه الرؤوس من الإحداثيات، يبحث الـ backend عن IP في قاعدة بيانات محلية ثم يتخلص منه (يعطّل `GEOIP_DISABLED=true` ذلك عند الاستضافة الذاتية).
- **تستبعد عناوين URL معلمات البحث** افتراضيًا، لذلك لا يتم التقاط سلاسل الاستعلام (query strings) أبدًا.
- **أخذ العينات (Sampling)**: يسجّل `sampleRate` جزءًا فقط من الجلسات في التطبيقات ذات الحركة العالية. تُسجَّل الأهداف ومرات ظهور التجارب دائمًا. عند استخدام قيمة أقل من `1`، لا يشمل القمع الذي يجمع بين الصفحات والأهداف الزيارات المستبعدة.
- **الإرسال المجمّع (Batched)**: طلب واحد تقريبًا كل 20 ثانية (`flushInterval`)، أو قبل ذلك عند تراكم 500 حدث في المخزن المؤقت. هدف `track()` وحده يُرسَل فورًا.

### تكلفة صفرية عند عدم التثبيت

من دون تثبيت `@intlayer/analytics`، أو مع `analytics.enabled: false`، أو من دون `auth.clientId`، تُزال عملية الدمج من الـ bundle عند البناء: لا كود إضافي، ولا طلبات، ولا أخطاء.

لا تُحتسب أبدًا الجلسات داخل المحرّر المرئي لـ Intlayer.

## التحقق من أن كل شيء يعمل

تستغرق الأحداث الجديدة لحظات حتى تظهر في Studio. لاختبار الإعداد دون انتظار، استخدم إحدى الطريقتين:

- **من Studio**: ما دامت صفحة **Analytics** لا تحتوي على بيانات بعد، فإنها تعرض زرًا لاختبار الإعداد.
- **من موقعك**: افتح [إضافة Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/chrome_extension.md#اختبار-ميزات-intlayer-في-موقعك)، وانقر على **اختبار ميزات Intlayer**، وسجّل الدخول، ثم انقر على **التحقق من التحليلات**.

لا تحتاج أي من الطريقتين إلى مسار (route) في تطبيقك. يزور خادم Intlayer عنوان `auth.applicationURL` الخاص بك كأي زائر ويفحص ما يرسله الـ SDK. ويتحقق من أن:

1. الـ SDK موجود في الصفحة: تم تثبيت `@intlayer/analytics` وتعيين `auth.clientId` وقت البناء.
2. مفتاح الوصول موجود ويعود إلى مشروعك.
3. الصفحة على أحد نطاقات `auth.applicationURL`.

لا تُحتسب هذه الزيارة في إحصاءاتك. يجب أن يكون الموقع عامًا: لا يمكن اختبار `localhost`.

## لوحة التحكم (Dashboard): صفحة التحليلات

بمجرد أن يجمع مشروعك الأحداث، فإن صفحة **التحليلات (Analytics)** في [Intlayer Studio](https://studio.intlayer.org/analytics) (تظهر في الشريط الجانبي بمجرد تحديد المشروع) تعرض:

- **المستخدمون النشطون**: الزوار الفريدون خلال النافذة المحددة، من العرض المباشر والساعة الأخيرة حتى 3 سنوات. تظهر النوافذ الأطول من 30 يومًا عندما يتوفر سجل كافٍ.
- **المستخدمين اليوم** و **المستخدمين خلال آخر 7 أيام**.
- **مشاهدات الصفحة** خلال النافذة المحددة.
- **رسم بياني للتطور** للزوار الفريدين اليوميين.
- علامات تبويب لتحليل **اللغات (Locales)** و**الموقع (Location)** و**الصفحات**، تصنّف جمهورك حسب اللغة والبلد والصفحة.
- **الإشارات**: رسم بياني لكل هدف أُرسل عبر `track()`، يومًا بيوم، مع التجارب التي احتسبته.
- **الأقماع**: نسبة الزيارات التي تنتقل من خطوة إلى التالية، حسب اللغة والبلد.

<StudioView page="analytics" />

### الأقماع

القمع قائمة مرتبة من الخطوات، مثل الصفحة الرئيسية والأسعار والتسجيل والشراء. افتح [تبويب الأقماع](https://studio.intlayer.org/analytics#funnels) الذي يعرض كل أقماعك في شبكة. انقر على **إنشاء** لإضافة قمع.

- ابحث عن قمع باسمه، أو بصفحة أو هدف من خطواته. تُبقي عوامل التصفية الأقماع التي تستخدم الإشارات أو الصفحات المحددة.
- اسحب بطاقة من مقبضها لترتيب الشبكة، أو ركّز على المقبض واضغط مفاتيح الأسهم. يُحفظ الترتيب في متصفحك.
- انقر على **توسيع** في بطاقة لرؤية التفاصيل، أو انتقل إلى القائمة لعرض كل قمع بالعرض الكامل.

يتنقل القمع المفتوح بين **النتائج** و**تعديل**. غيّر اسمه في **تعديل**. يأخذ القمع غير المسمّى اسم خطوته الأولى والأخيرة، مثل `/pricing → signup`.

في **تعديل**، أنشئ الخطوات:

- اسحب صفحة أو هدفًا بين خطوتين لإدراجه، أو انقر عليه لإضافته في النهاية.
- أفلته فوق خطوة لقبول أيٍّ منهما. استخدم ذلك للمسارات المترجمة، مثل `/pricing` أو `/tarifs`.
- اسحب خطوة لإعادة ترتيبها، أو ركّز على مقبضها واضغط سهمي الأعلى والأسفل.
- اكتب مسارًا يحتوي على `*` في حقل البحث لمطابقة عدة صفحات، مثل `/blog/*`.

تعرض **النتائج** رسم القمع: يضيق كلما فُقدت زيارات. تحت كل خطوة، ترى عدد الزيارات المفقودة، وإلى أين ذهبت بعدها، والوقت الوسيط حتى الخطوة التالية. وسّع **مقارنة** لترتيب كل لغة أو بلد، ورؤية الخطوات التي يكون فيها أحدها أقل بوضوح من غيره.

كيف تُحتسب الزيارات:

- الزيارة الواحدة هي علامة تبويب واحدة في المتصفح. يمكن للزوار فتح صفحات أخرى بين خطوتين.
- تُتجاهل بادئات اللغة: يُحتسب `/fr/pricing` على أنه `/pricing`.
- الفترات هي 7 أو 30 أو 90 يومًا. لا تشمل الزيارات التي سبقت إطلاق الأقماع.

يمكن لأعضاء المشروع حفظ الأقماع. ويمكن للمراجعين إنشاء قمع واستكشافه، لكن لا يمكنهم حفظه.

## الأسئلة الشائعة

<FAQ>

<Question title="لماذا لا يعرض Intlayer Analytics أي بيانات على localhost؟">

لا تُسجَّل الأحداث إلا عندما تأتي من نطاق `auth.applicationURL` أو أحد نطاقاته الفرعية. يتجاهل Intlayer الأحداث القادمة من `localhost` ومن عمليات نشر المعاينة على نطاق آخر، وكذلك الطلبات التي لا تحتوي على ترويسة `Origin`. بالنسبة لنطاق staging، أنشئ بيئة وارفع عنوانها باستخدام `npx intlayer config push --env staging`. للتحقق من موقع عام، استخدم اختبار الإعداد في Studio أو في إضافة المتصفح الخاصة بـ Intlayer.

</Question>

<Question title="كيف أعرف اللغات التي يستخدمها زوار تطبيق React أو Next.js الخاص بي؟">

ثبّت `@intlayer/analytics`، واضبط `auth.clientId`، وأبقِ `IntlayerProvider` مُركَّبًا. تسجّل كل مشاهدة صفحة اللغة التي قدّمها تطبيقك، عند التحميل الأول وتغيير المسار وتبديل اللغة. افتح صفحة Analytics في Intlayer Studio، ثم علامة التبويب **Locales** لترتيب جمهورك حسب اللغة. وعلامة التبويب **Location** منفصلة، لذا يمكنك مقارنة اللغة المقدَّمة ببلد الزائر.

</Question>

<Question title="هل يمكنني تتبع الترجمات المعروضة للمستخدمين دون إضافة كود للأحداث؟">

نعم. عندما يحلّ `useIntlayer` المحتوى لعرضه، يرسل المفسّر حدث `content_exposure` يتضمن مفتاح القاموس ومسار المفتاح واللغة. ويضيف المتغير (variant) عندما ينتمي المحتوى إلى تجربة. تُحتسب كل عقدة مرة واحدة لكل مشاهدة صفحة، لذا لا تضخّم عمليات إعادة التصيير الأرقام. لا تكتب استدعاءات `track()` إلا للأهداف مثل التسجيل أو الشراء.

</Question>

</FAQ>

## روابط مفيدة

- [القواميس الديناميكية - المجموعات والمتغيرات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [محرر Intlayer المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [مرجع التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)
- [دليل الاستضافة الذاتية (Self-Hosting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)
