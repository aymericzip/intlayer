---
createdAt: 2025-06-18
updatedAt: 2026-12-23
priority: 9
title: "تدويل Nuxt - الدليل الكامل لترجمة تطبيقك"
description: "إعداد Intlayer في Nuxt: محتوى مُنمَّط لكل مكوّن، وتوجيه اللغة واكتشافها، ووسوم SEO مترجمة، وخريطة موقع متعددة اللغات."
keywords:
  - التدويل
  - التوثيق
  - Intlayer
  - Nuxt
  - Vue
  - جافا سكريبت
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
    changes: "استخدام قواعد المحتوى بدلًا من `contentDir` و`compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "استخدام `localize` للروابط والتنقل حسب اللغة"
  - version: 8.9.0
    date: 2026-05-04
    changes: "تحديث استخدام واجهة برمجة تطبيقات useIntlayer في Solid للوصول المباشر إلى الخصائص"
  - version: 7.3.11
    date: 2025-12-07
    changes: "تحديث LocaleSwitcher، SEO، البيانات الوصفية"
  - version: 5.5.10
    date: 2025-06-29
    changes: "بدء السجل"
author: aymericzip
---

# ترجمة موقع Nuxt و Vue الخاص بك باستخدام Intlayer

## جدول المحتويات

<TOC/>

## لماذا تختار Intlayer مقارنة بالبدائل الأخرى؟

ما يفعله Intlayer بشكل مختلف عن `@nuxtjs/i18n` و`i18next`:

<AccordionGroup>
<Accordion header="تغطية Nuxt الكاملة">

يغطي Intlayer ما يحتاجه تطبيق Nuxt متعدد اللغات للتوسع: **التوجيه متعدد اللغات**، و**middleware لاكتشاف اللغة**، و**sitemap**.

</Accordion>
<Accordion header="حجم الحزمة">

تحمّل الصفحة المحتوى الذي تستخدمه مكوّناتها فقط، لا ملف JSON كاملاً. حجم المكتبة (gzip): ‏5.3 KiB لـ `vue-intlayer` و27.3 KiB لـ `vue-i18n`. قيس على build ثابت بـ Vite + Vue ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md)).

![حجم المكتبة (gzip): ‏5.3 KiB لـ vue-intlayer و27.3 KiB لـ vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

</Accordion>
<Accordion header="قابلية الصيانة">

تحتفظ كل ميزة بمحتواها في مجلدها. انسخ المجلد أو احذفه، وتتبعه الترجمات. والمحتوى له أنواع، فيظهر المفتاح الخاطئ كخطأ في النوع.

</Accordion>
<Accordion header="وكلاء الذكاء الاصطناعي (AI Agents)">

يجد وكيلك المكوّن ونصه جنبًا إلى جنب، فيحتاج إلى سياق أقل. ويفحص CLI الترجمات الناقصة، وتمنح هذه الأدوات الوكيل الوثائق والأوامر:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)
- [مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)

</Accordion>
<Accordion header="التّشغيل الآلي">

يترجم `intlayer fill` المحتوى الناقص، حتى في CI/CD، بنموذج LLM الذي تختاره: لا تدفع إلا لمزوّد الذكاء الاصطناعي لديك. ويستخرج المصرّف (compiler) نص مكوّناتك، ويترجم Intlayer Studio في الخلفية:

- [منصة ويب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
<Accordion header="الأداء الفائق">

قد تُبطئ ملفات JSON الكبيرة المرتبطة بالمكوّنات التحميل وإعادة العرض. يجهّز Intlayer المحتوى وقت البناء.

</Accordion>
<Accordion header="التعاون مع غير المطورين">

يعدّل المترجمون وكتّاب المحتوى وأعضاء الفريق الآخرون محتواك متعدد اللغات في **الوقت الفعلي**، في **المحرر المرئي المستضاف ذاتيًا** أو في **Intlayer Studio**. يمكن تخزين المحتوى محليًا أو عن بُعد أو بالطريقتين.

- [المحرّر المرئي في Intlayer: عدّل المحتوى في سياقه](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## دليل خطوة بخطوة لإعداد Intlayer في تطبيق Nuxt

<Tabs defaultTab="video">
  <Tab label="فيديو" value="video">

<iframe title="كيفية ترجمة تطبيق Nuxt و Vue الخاص بك باستخدام Intlayer؟ اكتشف Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/nhUcUAVQ6eQ?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="كود" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-nuxt-4-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="عرض توضيحي في CodeSandbox - كيفية تدويل تطبيقك باستخدام Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="تجربة" value="demo">

<iframe
  src="https://nuxt-4.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="تجربة - intlayer-nuxt-4-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

راجع [قالب التطبيق](https://github.com/aymericzip/intlayer-nuxt-4-template) على GitHub.

<Steps>
<Step number={1} title="إعداد سريع باستخدام `intlayer init`">

شغّل الأمر `init` في جذر مشروعك:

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

يكتشف الأمر إطار العمل ومدير الحزم لديك، ثم:

- يثبّت حزم Intlayer المناسبة للـ stack الخاص بك
- ينشئ ملف الإعدادات `intlayer.config.ts`
- يضيف أنواع Intlayer إلى `tsconfig.json` و`.intlayer` إلى `.gitignore`
- يضيف الوحدة `nuxt-intlayer` إلى `nuxt.config.ts`
- يسجّل إضافات Intlayer الخاصة بالـ lint وPrettier إذا كان مشروعك يستخدم ESLint أو oxlint أو Prettier

مع `--interactive`، يسألك أيضًا عن طريقة ظهور اللغة في روابطك وطريقة تعريف المحتوى، ثم يتيح لك إضافة أدوات اختيارية: الترجمة بالذكاء الاصطناعي، وworkflows لـ GitHub Actions، وskills للوكلاء، وخادم MCP، وإضافة VS Code، ونظام Studio.

> لا يستطيع وكلاء الذكاء الاصطناعي ومهام CI الإجابة عن الأسئلة التفاعلية: شغّل `npx intlayer init` بدون `--interactive`.

يتخطى الأمر ما تم إعداده مسبقًا، لذا يمكنك تشغيله مجددًا بأمان. راجع [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md) لمعرفة جميع الخيارات والأوامر الفرعية.

- [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md)

إذا شغّلت `init`، فالخطوات من 2 إلى 4 منجزة: راجع الملفات المُنشأة وأضف لغاتك إلى `intlayer.config.ts`، ثم تابع مع الخطوة 5.

</Step>
<Step number={2} title="تثبيت حزم Intlayer">

ثبّت الحزم باستخدام مدير الحزم لديك:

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

  الحزمة الأساسية التي توفر أدوات التدويل لإدارة التكوين، الترجمة، [إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)، التحويل البرمجي، و[أوامر CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md).

- **vue-intlayer**
  الحزمة التي تدمج Intlayer مع تطبيق Vue. تحتوي على composables لمكونات Vue.

- **nuxt-intlayer**
  وحدة Nuxt التي تدمج Intlayer مع تطبيقات Nuxt. توفر إعدادًا تلقائيًا، وmiddleware لاكتشاف اللغة، وإدارة الكوكيز، وإعادة توجيه URL.

</Step>
<Step number={3} title="تكوين مشروعك">

### البنية

في هذه البنية، يتم توطين مسارات الصفحات في `pages/` تلقائياً بواسطة وحدة `nuxt-intlayer`. تستهلك الصفحات والتخطيطات والمكونات إعلانات المحتوى المترجمة المحددة في دليل `content/`.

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

### التكوين

أنشئ ملف تكوين لتحديد لغات تطبيقك:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // لغات أخرى خاصة بك
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> من خلال ملف التكوين هذا، يمكنك إعداد عناوين URL محلية، إعادة توجيه الوسيط، أسماء الكوكيز، موقع وامتداد إعلانات المحتوى الخاصة بك، تعطيل سجلات Intlayer في وحدة التحكم، والمزيد. للحصول على قائمة كاملة بالمعلمات المتاحة، راجع [توثيق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [توثيق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Step>
<Step number={4} title="دمج Intlayer في تكوين Nuxt الخاص بك">

أضف وحدة intlayer إلى تكوين Nuxt الخاص بك:

```typescript fileName="nuxt.config.ts"
import { defineNuxtConfig } from "nuxt/config";

export default defineNuxtConfig({
  // ... تكوين Nuxt الحالي الخاص بك
  modules: ["nuxt-intlayer"],
});
```

> تقوم وحدة `nuxt-intlayer` تلقائيًا بالتعامل مع دمج Intlayer مع Nuxt. فهي تقوم بإعداد بناء إعلان المحتوى، ومراقبة الملفات في وضع التطوير، وتوفير middleware لاكتشاف اللغة، وإدارة التوجيه المحلي.

</Step>
<Step number={5} title="إعلان المحتوى الخاص بك">

قم بإنشاء وإدارة إعلانات المحتوى الخاصة بك لتخزين الترجمات:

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

> يمكن تعريف إعلانات المحتوى في أي مكان في تطبيقك: تُقرأ كل ملفات `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` في المشروع. لتقييد أماكن البحث عنها، استخدم [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md).

> لمزيد من التفاصيل، راجع [توثيق إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md).

- [توثيق إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)

</Step>
<Step number={6} title="استخدام Intlayer في كودك">

يمكنك الوصول إلى قواميس المحتوى الخاصة بك في جميع أنحاء تطبيق Nuxt الخاص بك باستخدام الـ `useIntlayer` composable:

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
    >، <nuxtIntlayer />
  </p>
  <p>
    <learnMore />
    <a href="https://nuxt.com" target="_blank"><nuxtDocs /></a>.
  </p>
  <p class="read-the-docs"><readTheDocs /></p>
  <p class="read-the-docs">{{ readTheDocs }}</p>
</template>
```

#### الوصول إلى المحتوى في Intlayer

يقدم Intlayer واجهات برمجة تطبيقات مختلفة للوصول إلى المحتوى الخاص بك:

- **بناء الجملة المعتمد على المكونات** (موصى به):
  استخدم بناء الجملة `<myContent />`، أو `<Component :is="myContent" />` لعرض المحتوى كعقدة Intlayer. هذا يتكامل بسلاسة مع [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) و [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md).

- **بناء الجملة المعتمد على النص**:
  استخدم `{{ myContent }}` لعرض المحتوى كنص عادي، بدون دعم المحرر المرئي.

- **بناء جملة HTML الخام**:
  استخدم `<div v-html="myContent" />` لعرض المحتوى كـ HTML خام، بدون دعم المحرر المرئي.

- **بناء جملة التفكيك**:
  الدالة القابلة للاستخدام `useIntlayer` تُرجع Proxy يحتوي على المحتوى. يمكن تفكيك هذا البروكسي للوصول إلى المحتوى مع الحفاظ على التفاعلية.
  - استخدم `const content = useIntlayer("myContent");` و `{{ content.myContent }}` / `<content.myContent />`.
  - أو استخدم `const { myContent } = useIntlayer("myContent");` و `{{ myContent}}` / `<myContent/>` لتفكيك المحتوى.

</Step>
<Step number={7} title="تغيير لغة المحتوى الخاص بك" isOptional={true}>

تغيّر الدالة `setLocale` من الـ composable المسمى `useLocale` لغة التطبيق وتحدّث المحتوى.

قم بإنشاء مكون للتبديل بين اللغات باستخدام `NuxtLink`. **استخدام الروابط بدلاً من الأزرار للتبديل بين اللغات هو أفضل ممارسة لتحسين محركات البحث وقابلية اكتشاف الصفحات**، حيث يسمح لمحركات البحث بفهرسة جميع النسخ المحلية من صفحاتك:

```vue fileName="components/LocaleSwitcher.vue"
<script setup lang="ts">
import { getLocaleName, getLocalizedUrl } from "intlayer";
import { useLocale } from "vue-intlayer";

// Nuxt يقوم بالاستيراد التلقائي لـ useRoute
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

> يمنح `getLocalizedUrl` كل `NuxtLink` قيمة `href` حقيقية، فتعثر محركات البحث على كل النسخ اللغوية لصفحاتك. وقد لا تتبع برامج الزحف تبديل اللغة المعتمد على JavaScript فقط.

بعد ذلك، قم بإعداد ملف `app.vue` لاستخدام التخطيطات:

```vue fileName="app.vue"
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
```

</Step>
<Step number={8} title="إضافة التوجيه المحلي إلى تطبيقك" isOptional={true}>

تنشئ وحدة `nuxt-intlayer` مسارات محلية لكل لغة انطلاقًا من مجلد `pages/`.

مثال:

```plaintext
pages/
├── index.vue          → /, /fr, /es
├── about.vue          → /about, /fr/about, /es/about
└── contact/
    └── index.vue      → /contact, /fr/contact, /es/contact
```

لإنشاء صفحات محلية، ببساطة قم بإنشاء ملفات Vue الخاصة بك في دليل `pages/`. فيما يلي مثالان لصفحات:

**صفحة الرئيسية (`pages/index.vue`):**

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

**صفحة حول (`pages/about.vue`):**

```vue fileName="pages/about.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("about-page");

useHead({
  title: content.metaTitle.raw, // استخدم .raw للوصول إلى النص الأساسي
  meta: [
    {
      name: "description",
      content: content.metaDescription.raw, // استخدم .raw للوصول إلى النص الأساسي
    },
  ],
});
</script>

<template>
  <h1><content.title /></h1>
</template>
```

> ملاحظة: يتم استيراد `useHead` تلقائيًا في Nuxt. يمكنك الوصول إلى قيم المحتوى باستخدام `.value` (تفاعلي) أو `.raw` (نص بدائي) حسب حاجتك.

سيقوم موديل `nuxt-intlayer` تلقائيًا بـ:

- اكتشاف اللغة المفضلة للمستخدم
- التعامل مع تبديل اللغة عبر عنوان URL
- تعيين الخاصية المناسبة `<html lang="">`
- إدارة ملفات تعريف الارتباط الخاصة باللغة
- إعادة توجيه المستخدمين إلى عنوان URL المحلي المناسب

</Step>
<Step number={9} title="إنشاء مكون رابط محلي اللغة" isOptional={true}>

<Tabs group="localized-link">
  <Tab label="مكوّن" value="component">

مكوّن يكيّف وجهته مع اللغة باستخدام `localizeHref`:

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

- تبقى الروابط الخارجية والمسارات النسبية (`#faq`، `../`) والملفات (`/logo.png`) كما هي.

ومن الكود، كيّف الوجهة بالطريقة نفسها. مع الخطاف أدناه، ينتقل `navigate("/about")` إلى `/fr/about`:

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

غلّف `NuxtLink` بـ `localize`: تبقى خصائصه (props) وأنواعه كما هي، وتُكيَّف عناوين URL الداخلية مع اللغة الحالية. المستخدم الناطق بالفرنسية الذي ينقر على `/about` يصل إلى `/fr/about`.

```ts fileName="components/LocalizedLink.ts"
import { NuxtLink } from "#components";
import { localize } from "vue-intlayer/navigation";

export default localize(NuxtLink);
```

- تبقى الروابط الخارجية والمسارات النسبية (`#faq`، `../`) والملفات (`/logo.png`) كما هي.
- مرّر `locale` للربط بلغة أخرى: يشير `<LocalizedLink to="/about" locale="es">` إلى `/es/about`.

للتنقل من الكود، غلّف دالة `navigateTo` الخاصة بـ Nuxt بـ `localize`: ينتقل `localizedNavigateTo("/about")` إلى `/fr/about`.

```ts fileName="utils/localizedNavigateTo.ts"
import { navigateTo } from "#imports";
import { localize } from "vue-intlayer/navigation";

export const localizedNavigateTo = localize(navigateTo);
```

  </Tab>

</Tabs>

ثم استخدم هذا المكون في جميع أنحاء تطبيقك:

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

    <LocalizedLink to="/">الرئيسية</LocalizedLink>
    <LocalizedLink to="/about">حول</LocalizedLink>
  </div>
</template>
```

> باستخدام `NuxtLink` مع المسارات المترجمة، تضمن أن:
>
> - محركات البحث يمكنها الزحف وفهرسة جميع إصدارات لغات صفحاتك
> - يمكن للمستخدمين مشاركة عناوين URL المترجمة مباشرة
> - يعمل سجل المتصفح بشكل صحيح مع عناوين URL التي تحتوي على بادئة اللغة

</Step>
<Step number={10} title="التعامل مع البيانات الوصفية وتحسين محركات البحث" isOptional={true}>

يوفر Nuxt قدرات ممتازة لتحسين محركات البحث عبر الـ `useHead` composable (يتم استيراده تلقائيًا). يمكنك استخدام Intlayer للتعامل مع البيانات الوصفية المترجمة باستخدام accessor `.raw` أو `.value` للحصول على القيمة النصية الأولية:

```vue fileName="pages/about.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

// يتم استيراد useHead تلقائيًا في Nuxt
const content = useIntlayer("about-page");

useHead({
  title: content.metaTitle.raw, // استخدم .raw للوصول إلى القيمة النصية الأولية
  meta: [
    {
      name: "description",
      content: content.metaDescription.raw, // استخدم .raw للوصول إلى القيمة النصية الأولية
    },
  ],
});
</script>

<template>
  <h1><content.title /></h1>
</template>
```

> بدلاً من ذلك، يمكنك استخدام الدالة `import { getIntlayer } from "intlayer"` للحصول على المحتوى بدون تفاعل Vue.

> **الوصول إلى قيم المحتوى:**
>
> - استخدم `.raw` للحصول على القيمة النصية الأولية (غير تفاعلية)
> - استخدم `.value` للحصول على القيمة التفاعلية
> - استخدم بناء جملة المكون `<content.key />` لدعم محرر المرئيات

قم بإنشاء إعلان المحتوى المقابل:

```ts fileName="content/about-page.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const aboutPageContent = {
  key: "about-page",
  content: {
    metaTitle: t({
      en: "About Us - My Company",
      fr: "À Propos - Ma Société",
      es: "Acerca de Nosotros - Mi Empresa",
      ar: "معلومات عنا - شركتي",
    }),
    metaDescription: t({
      en: "Learn more about our company and our mission",
      fr: "En savoir plus sur notre société et notre mission",
      es: "Conozca más sobre nuestra empresa y nuestra misión",
      ar: "تعرف أكثر على شركتنا ومهمتنا",
    }),
    title: t({
      en: "About Us",
      fr: "À Propos",
      es: "Acerca de Nosotros",
      ar: "معلومات عنا",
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
        "en": "معلومات عنا - شركتي",
        "fr": "À Propos - Ma Société",
        "es": "Acerca de Nosotros - Mi Empresa"
      }
    },
    "metaDescription": {
      "$t": {
        "en": "تعرف أكثر على شركتنا ورسالتنا",
        "fr": "En savoir plus sur notre société et notre mission",
        "es": "Conozca más sobre nuestra empresa y nuestra misión"
      }
    },
    "title": {
      "$t": {
        "en": "معلومات عنا",
        "fr": "À Propos",
        "es": "Acerca de Nosotros"
      }
    }
  }
}
```

</Step>
<Step number="6ب" title="إنشاء تخطيط مع التنقل" isOptional={true}>

تسمح تخطيطات Nuxt بتعريف هيكل مشترك لصفحاتك. قم بإنشاء تخطيط افتراضي يتضمن مفتاح تبديل اللغة والتنقل:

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

    <LocalizedLink to="/">الرئيسية</LocalizedLink>
    <LocalizedLink to="/about">حول</LocalizedLink>
  </div>
</template>
```

يقوم المكوّن `LocalizedLink` (المعروض أعلاه) بتوطين روابط التنقل الداخلية.

</Step>

</Steps>

### تكوين Git

يوصى بتجاهل الملفات التي يتم إنشاؤها بواسطة Intlayer. هذا يسمح لك بتجنب الالتزام بها في مستودع Git الخاص بك.

للقيام بذلك، يمكنك إضافة التعليمات التالية إلى ملف `.gitignore` الخاص بك:

```plaintext fileName=".gitignore"
# تجاهل الملفات التي تم إنشاؤها بواسطة Intlayer
.intlayer
```

### امتداد VS Code

لتحسين تجربة التطوير الخاصة بك مع Intlayer، يمكنك تثبيت **امتداد Intlayer الرسمي لـ VS Code**.

- [التثبيت من سوق VS Code](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

يوفر هذا الامتداد:

- **الإكمال التلقائي** لمفاتيح الترجمة.
- **الكشف الفوري عن الأخطاء** للترجمات المفقودة.
- **معاينات مدمجة** للمحتوى المترجم.
- **إجراءات سريعة** لإنشاء وتحديث الترجمات بسهولة.

![الضغط على F12 فوق useIntlayer في Home.tsx يفتح ملف المحتوى home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

لمزيد من التفاصيل حول كيفية استخدام الامتداد، راجع [توثيق امتداد Intlayer لـ VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md).

- [توثيق امتداد Intlayer لـ VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)

### Vue Devtools

يسجّل `vue-intlayer` لوحة **Intlayer** في [Vue Devtools](https://devtools.vuejs.org/) بشكل جاهز. افتح تبويب **Vue** في أدوات المطوّر بالمتصفح واختر **Intlayer** من الشريط الجانبي لفحص القواميس وترجماتها لكل لغة، أو لتبديل اللغة الحالية للتطبيق.

عند إعداد [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)، يمكن أيضًا تحرير الترجمات النصية البسيطة مباشرة من اللوحة: تُكتب التعديلات مرة أخرى في ملفات تعريف المحتوى وتُطبَّق فورًا في التطبيق عبر إعادة التحميل السريع.

### التعمق أكثر

للتقدم أكثر، يمكنك تنفيذ [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) أو تعريض محتواك باستخدام [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md).

![المحرر المرئي: نص محدد داخل التطبيق، مع قيمه بالإنجليزية والفرنسية والإسبانية في لوحة جانبية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

## الأسئلة الشائعة

<FAQ>

<Question title="ما هي الحلول المختلفة المتاحة لتدويل تطبيقات Nuxt؟">

خياران واقعيان:

- **`@nuxtjs/i18n`**: الوحدة الراسخة المبنية على `vue-i18n`، مع ملفات لغة تُحمّل لكل صفحة ومساحة إعداد واسعة. لا يوفر `vue-i18n` طريقة لتقسيم الرسائل إلى فضاءات أسماء، لذا تحزم كل صفحة رسائل جميع الصفحات الأخرى، وتستمر الحزمة في النمو مع إضافة الصفحات.
- **`Intlayer`**: الحل الأكثر تقدمًا. يُصرَّح بالمحتوى في أي مكان في الشيفرة ([بجوار كل مكوّن أو بشكل مركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md)) ويُترجَم وقت البناء، بأنواع كاملة، مع توجيه يراعي اللغة، وترجمة بالذكاء الاصطناعي، ومحرر مرئي، وIntlayer Studio.

الفرق هو مكان وجود المحتوى. يجمعه `@nuxtjs/i18n` في ملفات `locales/*.json`، بينما يضعه Intlayer بجوار المكوّن الذي يعرضه، فلا تشحن الصفحة إلا الإدخالات التي تستخدمها، ويمكن نقل مجلد ميزة أو حذفه دفعة واحدة. انظر [لماذا Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/interest_of_intlayer.md) و[مقارنة أداء Vue i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md).

- [لماذا Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/interest_of_intlayer.md)
- [أفضل حل i18n لـ Vue في عام 2027 - تقرير قياسي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md)

</Question>
<Question title="كم يضيف i18n إلى حجم حزمة Nuxt لدي؟">

أقل بكثير من الإعداد القائم على فضاءات الأسماء، لأن الصفحة لا تنزّل أبدًا كتالوجًا لا تعرضه. تُحل محتويات الترميز المُصيَّر على الخادم في الخادم، ويستبدل مترجم وقت البناء استدعاءات `useIntlayer` بإدخالات القاموس التي يستخدمها المكوّن بالضبط، فتُحذف المفاتيح واللغات غير المستخدمة، وتقسم [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md) الباقي حسب اللغة. حجم المكتبة (gzip): ‏5.3 KiB لـ `vue-intlayer` و27.3 KiB لـ `vue-i18n`. قيس على build ثابت بـ Vite + Vue. انظر [تحسين الحزمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md) و[مقارنة الأداء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md).

- [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md)
- [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)
- [أفضل حل i18n لـ Vue في عام 2027 - تقرير قياسي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md)

</Question>
<Question title="هل يمكنني الترحيل من @nuxtjs/i18n أو vue-i18n دون إعادة كتابة المكونات؟">

نعم، وهناك مساران. يمكنك ترحيل المحتوى تدريجيًا باستخدام [دليل ترحيل @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_nuxtjs_i18n_to_intlayer.md). أو يمكنك الاحتفاظ بواجهة API الحالية بالكامل: تعرض [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md) نفس واجهة API الخاصة بـ `vue-i18n` تمامًا، ولكن تُخدم بواسطة قواميس Intlayer، لذا تتغير الاستيرادات فقط ولا يتغير كود المكونات.

- [دليل ترحيل @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_nuxtjs_i18n_to_intlayer.md)
- [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)

</Question>
<Question title="هل يمكنني الاحتفاظ بملفات الترجمة JSON الموجودة لدي؟">

نعم. تحافظ [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) على ملفات `/messages/{locale}/{namespace}.json` الخاصة بك كمصدر الحقيقة وتُنشئ قواميس Intlayer منها، في كلا الاتجاهين. وتقوم [مكونة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md) بنفس الشيء لكتالوجات gettext، وتسمح لك [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md) بتقسيم المحتوى حسب اللغة بدلاً من تجميع كل اللغات في ملف واحد.

- [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md)
- [مكونة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md)
- [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md)

</Question>
<Question title="هل يجب أن أنقل المحتوى الخاص بي مفتاحًا تلو الآخر؟">

لا. قم بتشغيل `npx intlayer extract` وسيقرأ Intlayer ملفات المصدر الخاصة بك، ويسحب السلاسل النصية الموجهة للمستخدم ويكتب ملف `.content` بجانب كل منها، بحيث تراجع diff بدلاً من نسخ السلاسل إلى كتالوج يدويًا. راجع [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md).

- [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)

لأتمتة كاملة، يقوم [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) بالشيء نفسه وقت البناء على شيفرة JSX وTSX وVue وSvelte، وينشئ القواميس عند كل تغيير، فلا توجد مفاتيح تُدار يدويًا. يعمل بالتحليل الساكن، لذا تبقى النصوص التي لا توجد إلا وقت التشغيل خارج نطاقه، ويحتاج إلى بعض التعليقات التوضيحية للتمييز بين النص الموجه للمستخدم ومنطق التطبيق.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)

</Question>
<Question title="ما هي أدوات المحررات والوكلاء الذكيين المتاحة؟">

خمس أدوات، كلها اختيارية:

- **[امتداد VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)**: الانتقال من مفتاح `useIntlayer` إلى ملف المحتوى الذي يصرّح به، واستخراج المحتوى من مكوّن، وتشغيل build وfill وtest وpush وpull من لوحة الأوامر أو من علامة تبويب Intlayer مخصصة.
- **[خادم LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**: الإمكانات نفسها في أي محرر يدعم LSP، مع الانتقال إلى التعريف، والعثور على كل المراجع، ومعاينة القيمة المترجمة عند التمرير، والإكمال التلقائي للمفاتيح والحقول، وتحذير عندما لا يكون المفتاح مصرحًا به في أي مكان. ويتعرف أيضًا على استدعاءات `i18next` و`react-i18next` و`next-intl` و`use-intl`، ما يساعد أثناء الترحيل.
- **[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)**: يتيح وثائق Intlayer وCLI لكل من Cursor وVS Code وClaude Desktop وClaude Code وChatGPT، فيجيب المساعد من الوثائق الحالية بدل التخمين، ويمكنه تشغيل أوامر مثل `intlayer fill` بنفسه.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**: مهارات محددة مثل `intlayer-config` و`intlayer-cli` و`intlayer-content`، إضافة إلى مهارة لكل إطار عمل، تعلّم الوكيل إعداد التوجيه وأنواع عقد المحتوى.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/eslint.md)**: ترصد `no-raw-text` النصوص المكتوبة مباشرة، مع قواعد إضافية لمفاتيح القواميس الثابتة والمحتوى غير المستخدم.

</Question>
<Question title="هل يعمل Intlayer مع العرض من جانب الخادم والتوليد الثابت في Nuxt؟">

نعم. يُحل المحتوى أثناء SSR وأثناء `nuxt generate`، فتحتوي الصفحات المُصيَّرة مسبقًا على الترميز المترجم بدل جلب كتالوج على العميل. وتتولى وحدة `nuxt-intlayer` ربط الـ provider واكتشاف اللغة نيابةً عنك.

</Question>
<Question title="هل يجب تضمين اللغة في عنوان URL؟">

لا. يقبل `routing.mode` القيم `"prefix-no-default"` (الافتراضية، `/about` و `/fr/about`)، و `"prefix-all"`، و `"no-prefix"`، و `"search-params"`، ويربط `routing.domains` كل لغة بنطاقها الخاص. راجع [مرجع التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [مرجع التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Question>
<Question title="كيف أدير البيانات الوصفية لـ SEO ووسوم hreflang في Nuxt؟">

تغطي الخطوة 10 من هذا الدليل البيانات الوصفية: قيم `useHead` المحلية تأتي من قواميسك. تبني `getMultilingualUrls` عنوان `hreflang` لكل لغة مصرح بها، وتكتب `generateSitemap` خريطة الموقع المحلية، بما فيها `x-default`.

</Question>
<Question title="كيف أنشئ مبدل لغة يحافظ على الصفحة الحالية؟">

استخدم `useLocale` للحصول على اللغة النشطة واللغات المتاحة، ومكوّن الرابط المحلي من الخطوة 9 حتى يبقى التنقل باللغة الحالية. يعيد `getLocalizedUrl` كتابة المسار الحالي باللغة المستهدفة، فيبقى القارئ على المسار نفسه عند تبديل اللغة.

</Question>
<Question title="كيف أترجم تطبيق Nuxt تلقائياً باستخدام الذكاء الاصطناعي؟">

قم بتشغيل `npx intlayer fill`. تُملأ الترجمات المفقودة بنموذج اللغة الذي تختاره باستخدام مزودك ومفتاح API الخاص بك، ويقصر `--git-diff` العملية على المحتوى المتغير في الفرع. انظر [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md) و[تكامل CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md).

- [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)
- [تكامل Intlayer مع CI/CD للترجمات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md)

</Question>
<Question title="هل يدعم Intlayer صيغ الجمع والجنس والنصوص المنسقة في قوالب Vue؟">

نعم: [صيغ الجمع](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)، و[المحتوى حسب النوع الاجتماعي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)، والشروط، و[الإدراجات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)، و[Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)، و[أدوات التنسيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/formatters.md) للأرقام والتواريخ والعملات.

- [صيغ الجمع](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)
- [المحتوى القائم على النوع الاجتماعي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)
- [الإدراجات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)
- [المنسّقات: الأرقام والتواريخ والعملات حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/formatters.md)

</Question>
<Question title="كيف يمكن للمترجمين تحرير المحتوى دون لمس الكود؟">

من خلال [المحرر المرئي (visual editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)، الذي يسمح لأي شخص بتحرير النصوص مباشرة على التطبيق قيد التشغيل، أو عبر [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)، الذي يفصل المحتوى ليتم تحديثه دون الحاجة لإعادة نشر الكود.

- [المحرر المرئي (visual editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Question>
<Question title="هل Intlayer مجاني ومفتوح المصدر؟">

نعم، بموجب ترخيص Apache 2.0، بما في ذلك الاستخدام التجاري. الـ Studio السحابي المستضاف هو خدمة مدفوعة اختيارية يمكن أيضًا [استضافتها ذاتيًا (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md).

- [استضافتها ذاتيًا (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)

</Question>

</FAQ>
