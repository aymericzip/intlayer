---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "الانتقال من vue-i18n إلى Intlayer"
description: "انقل تطبيق Vue أو Nuxt من vue-i18n إلى Intlayer خطوة بخطوة، بدءًا بمحوّل @intlayer/vue-i18n حتى لا يتعطل شيء."
keywords:
  - vue-i18n
  - intlayer
  - ترحيل
  - تدويل
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "قراءة ملفات الرسائل عبر قاعدة محتوى بدلًا من إضافة `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "بدء السجل"
author: aymericzip
---

# الترحيل من vue-i18n إلى Intlayer

## لماذا الترحيل من vue-i18n إلى Intlayer؟

<AccordionGroup>
<Accordion header="حجم الحزمة">

حمّل فقط المحتوى الذي تحتاجه كل صفحة، لا ملفات JSON كاملة. تزن المكتبة الأصلية `vue-intlayer` **5.3 KiB** بعد gzip، مقابل 27.3 KiB لـ `vue-i18n` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md)).

![حجم المكتبة (gzip): ‏5.3 KiB لـ vue-intlayer و27.3 KiB لـ vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

</Accordion>
<Accordion header="سهولة الصيانة">

المحتوى المحدد النطاق **يسهّل الصيانة** في التطبيقات الكبيرة: انسخ مجلد ميزة أو احذفه دون مراجعة قاعدة المحتوى بأكملها. كما أن Intlayer **مكتوب الأنواع بالكامل** للحفاظ على دقة محتواك.

يتمتع Intlayer أيضاً بـ **أنشط تطوير** في منظومة i18n: إصلاحات سريعة، ومحوّلات أطر عمل جديدة بانتظام، وواجهة برمجية أساسية تُحسَّن بناءً على ملاحظات الإنتاج.

</Accordion>
<Accordion header="وكيل ذكي">

تجاور المحتوى مع المكونات **يقلل السياق** الذي تحتاجه نماذج LLM. كما أن **CLI** لاختبار الترجمات المفقودة، و**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)** و**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)** و**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)** تحسّن تجربة المطور مع وكلاء الذكاء الاصطناعي.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)
- [مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)

</Accordion>
<Accordion header="الأتمتة وتكامل CI/CD">

استخدم الأتمتة للترجمة في خط أنابيب CI/CD الخاص بك باستخدام نموذج LLM من اختيارك بتكلفة موفر الذكاء الاصطناعي الخاص بك. يوفر Intlayer أيضاً **compiler** لأتمتة استخراج المحتوى، بالإضافة إلى [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md) لمساعدتك على **الترجمة في الخلفية**.

- [منصة ويب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
<Accordion header="الأداء">

قد يؤدي ربط ملفات JSON الضخمة بالمكونات إلى مشاكل الأداء والاستجابة. يحسّن Intlayer تحميل المحتوى الخاص بك في وقت البناء.

</Accordion>
<Accordion header="التوسع مع غير المطورين">

**[المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) ذاتي الاستضافة** و**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)** يتيحان للمترجمين وكتّاب المحتوى وأعضاء الفريق إدارة المحتوى متعدد اللغات في **الوقت الفعلي**. يمكن تخزين المحتوى محلياً أو عن بُعد أو كليهما.

- [محرر مرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## استراتيجيات الترحيل

هناك استراتيجيتان متكاملتان للترحيل من `vue-i18n` إلى Intlayer:

1. **محول التوافق (موصى به للتطبيقات الموجودة)**: قم بتثبيت `@intlayer/vue-i18n` (لمكونات Vue). تكشف هذه الحزمة عن **نفس API تماماً** من `vue-i18n` ولكن تفوض كل عمل الترجمة إلى Intlayer تحت الغطاء. تحافظ على استدعاءات `$t` و `useI18n()` و `<i18n-t>` الموجودة، التغيير الوحيد هو مسار الاستيراد والتهيئة.

2. **الترحيل الكامل**: استبدل تدريجياً APIs من vue-i18n بـ hooks Intlayer الأصلية (`useIntlayer`) ودمج المحتوى في ملفات `.content.ts` بجانب المكونات الخاصة بك.

يغطي هذا الدليل **الاستراتيجية 1** أولاً (محول التوافق drop-in)، ثم يرشدك عبر الترحيل الكامل الاختياري.

## جدول المحتويات

<TOC/>

## الترحيل السريع

الخطوات التالية هي الحد الأدنى المطلوب لتشغيل تطبيق `vue-i18n` الموجود على Intlayer بدون تغيير الكود في المكونات.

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

يكتشف الأمر `vue-i18n` ويربط Intlayer خلفها، دون تغيير مكوناتك:

- يثبّت Intlayer ومحوّل `@intlayer/vue-i18n`
- ينقل `vue-i18n` إلى `devDependencies`، لأن المحول يأخذ مكانها في الـ bundle
- ينشئ `intlayer.config.ts` مع [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) تشير إلى ملفات رسائلك الحالية
- يضيف `vueI18nVitePlugin` إلى `vite.config.ts`
- لا يغيّر مساراتك ولا الـ providers ولا الـ layouts

مع `--interactive`، يمكنك أيضًا إضافة أدوات اختيارية: الترجمة بالذكاء الاصطناعي، وworkflows لـ GitHub Actions، وskills للوكلاء، وخادم MCP، وإضافة VS Code، ونظام Studio.

> لا يستطيع وكلاء الذكاء الاصطناعي ومهام CI الإجابة عن الأسئلة التفاعلية: شغّل `npx intlayer init` بدون `--interactive`.

يتخطى الأمر ما تم إعداده مسبقًا، لذا يمكنك تشغيله مجددًا بأمان. راجع [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md) لمعرفة جميع الخيارات والأوامر الفرعية.

- [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md)

إذا شغّلت `init`، فالخطوات من 2 إلى 4 منجزة: راجع الملفات المُنشأة لإنهاء الترحيل السريع.

</Step>
<Step number={2} title="تثبيت حزم Intlayer">

قم بتثبيت حزم Intlayer الأساسية ومحول التوافق:

```bash packageManager="npm"
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> أبقِ `vue-i18n` مثبتاً: يعلنه المحوّل كـ peer dependency ويستخدم أنواعه (تكفي `devDependencies`).

</Step>
<Step number={3} title="تكوين Intlayer">

ينشئ الأمر `intlayer init` ملف `intlayer.config.ts` أوليًا. حدّثه ليطابق لغاتك الحالية ووجّه قاعدة محتوى إلى ملفات رسائلك:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // أضف جميع البيئات المحلية الموجودة لديك هنا
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // يطابق صيغة ملاصقات vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> يربط **`content`** لغةً بمسار ملف JSON الخاص بها انطلاقًا من جذر المشروع. يراقب Intlayer هذه الملفات أثناء التطوير. يضمن الخيار `format: 'vue-i18n'` تحليل العناصر النائبة لـ `vue-i18n` بشكل صحيح.

</Step>
<Step number={4} title="إضافة مكوّن Intlayer إلى Bundler الخاص بك">

غلّف إعداد أداة التحزيم بإضافة التوافق. تضم إضافة Intlayer الأساسية، وتراقب المحتوى، و**تحقن اسماً مستعاراً للوحدة** يوجّه أثناء البناء استدعاءات `import … from 'vue-i18n'` إلى `@intlayer/vue-i18n`. لا حاجة لتغيير الشيفرة المصدرية.

**لـ Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> يغلّف `vueI18nVitePlugin()` إضافة `intlayer()` من `vite-intlayer` ويضيف الاسم المستعار `vue-i18n`. إضافة `intlayer()` العادية تجمّع القواميس لكنها **لا** تضيف الاسم المستعار: أعد تسمية الاستيرادات بنفسك (الخطوة 5).

**لـ Nuxt:**

إذا كنت تستخدم `@nuxtjs/i18n`، فاستبدله بـ [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/nuxtjs-i18n.md) الذي يتضمن `nuxt-intlayer`:

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // يحل محل "@nuxtjs/i18n"
});
```

> **لا توجد رسائل لغات لتحميلها.** يجمّع Intlayer كل القواميس **وقت البناء**. في تطبيق Vue، أبقِ `createI18n()` و `app.use(i18n)`: فهما يسجلان `$t` و `<i18n-t>` و `v-t`.

</Step>

</Steps>

هذا كل شيء للترحيل السريع. يعمل التطبيق الخاص بك الآن على Intlayer مع الاحتفاظ بكل استيراد ومكون API من `vue-i18n`.

> **مفاتيح ترجمة مكتوبة الأنواع.** بعد تجميع قواميسك، استورد `useI18n` من `@intlayer/vue-i18n` (انظر الخطوة 5) ومرر الخيار `namespace` لتُستمد أنواعه من محتواك: تكمل بيئة التطوير المفاتيح تلقائياً، وتظهر المسارات غير الصالحة كأخطاء TypeScript وقت البناء. أما عمليات الاستيراد من `vue-i18n` التي لم تُغيَّر فتحتفظ بأنواع المكتبة الأصلية. لا حاجة إلى أي إعداد آخر.
>
> ```ts
> // 'about' هو مفتاح قاموس مسجل
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ مكمل تلقائياً
> t("does.not.exist"); // ✗ خطأ TypeScript
> ```

## الترحيل الكامل

الخطوات أدناه اختيارية ويمكن إنجازها بشكل تدريجي. تفتح مجموعة ميزات Intlayer الكاملة: محرر مرئي، Intlayer Studio، ملفات محتوى مكتوبة، ترجمة مدفوعة بالذكاء الاصطناعي، والمزيد.

<Steps>
<Step number={5} title="إعادة تسمية الاستيراد الصريحة (اختياري)" isOptional={true}>

ينشئ `vueI18nVitePlugin()` بالفعل الاسم المستعار `vue-i18n` → `@intlayer/vue-i18n` في أداة التحزيم. لجعل الاعتماد صريحاً في ملفاتك المصدرية، أعد تسمية الاستيرادات:

| قبل                                     | بعد                                               |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

هذه **بدائل drop-in**، لا تغييرات في توقيعات الدالة أو الحجج أو أنواع الإرجاع مطلوبة.

</Step>
<Step number={6} title="تفعيل أتمتة الترجمة المدفوعة بالذكاء الاصطناعي" isOptional={true}>

بمجرد توصيل Intlayer، استخدم CLI الخاص به لملء الترجمات المفقودة تلقائياً:

```bash packageManager="npm"
# اختبر الترجمات المفقودة (أضف إلى CI)
npx intlayer test

# ملء الترجمات المفقودة بـ AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

أضف تكوين AI إلى `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "vue-i18n",
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> انظر [وثائق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md) لجميع الخيارات المتاحة.

- [وثائق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)

</Step>

</Steps>

## ما يمكنك حذفه بعد الترحيل

بعد تركيب محوّل التوافق، إليك ما يُزال من شيفرة `vue-i18n` المتكررة وما يبقى:

| الملف / النمط                       | ما يجب فعله                                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| الخيار `messages` في `createI18n()` | أزله: تُجمَّع القواميس وقت البناء، و `messages` مجرد fallback. أبقِ استدعاء `createI18n()`.                                                     |
| تسجيل إضافة Vue (`app.use(i18n)`)   | أبقِه مع المحوّل: فهو يسجل `$t` و `<i18n-t>` و `v-t`. بعد الترحيل الكامل إلى `useIntlayer`، استبدله بـ `app.use(intlayer)` من `vue-intlayer`. |
| حزم اللغات JSON (`locales/*.json`)  | تحتاج إلى حزم JSON فقط ما دامت قاعدة المحتوى تقرأها. بعد الترحيل إلى ملفات `.content.ts`، يمكنك حذف مجلد JSON.                              |

وأبعد من ذلك، **يكتشف Intlayer كل ملفات `.content.ts` و `.content.json`** في قاعدة شيفرتك (في أي مكان في المشروع، باستثناء `node_modules` ومخرجات البناء). ضع `my-component.content.ts` بجوار `MyComponent.vue` وسيُلتقط وقت البناء: دون إعداد أو استيراد أو تسجيل أو فهرس مركزي.

## تكوين TypeScript

يستخدم Intlayer module augmentation لتوفير intellisense TypeScript الكامل لمفاتيح الترجمة الخاصة بك. تأكد من أن `tsconfig.json` الخاص بك يتضمن الأنواع المُنتجة تلقائياً:

```json5 fileName="tsconfig.json"
{
  // ... تكوينات TypeScript الموجودة لديك
  "include": [
    // ... تكوينات TypeScript الموجودة لديك
    ".intlayer/**/*.ts", // تضمين الأنواع المُنتجة تلقائياً
  ],
}
```

## تكوين Git

أضف مجلد Intlayer المُنتج إلى `.gitignore` الخاص بك:

```plaintext fileName=".gitignore"
# تجاهل الملفات المُنتجة بواسطة Intlayer
.intlayer
```

## الأسئلة الشائعة

<FAQ>

<Question title="هل يجب أن أنتقل إلى Composition API للترحيل من vue-i18n؟">

لا. تقبل `createI18n()` في المحوّل `legacy: true` وتسجّل `$t` و`$tc` و`$te` و`$d` و`$n` و`$i18n` لمكونات Options API. يمكنك الاحتفاظ بهذا الأسلوب أثناء الترحيل ونقل المكونات إلى `useI18n()` أو `useIntlayer` عند إعادة العمل عليها.

</Question>

<Question title="هل يمكنني ترحيل تطبيق Vue من vue-i18n إلى useIntlayer مكوّنًا تلو الآخر؟">

نعم. مع المحوّل، يثبّت `app.use(i18n)` أيضًا Intlayer، لذا تعمل المكونات التي تستخدم `$t` والمكونات التي تستدعي `useIntlayer` من `vue-intlayer` جنبًا إلى جنب. انقل مفتاحًا واحدًا من المستوى الأول في JSON إلى ملف `.content.ts` في كل مرة، واحذفه من JSON حتى يصرّح به مصدر واحد.

</Question>

<Question title="لماذا يتم تجاهل التغييرات على خيار messages في createI18n بعد الترحيل؟">

بعد تركيب المحوّل، لا يكون `messages` إلا بديلًا احتياطيًا: يأتي المحتوى من القواميس المصرَّفة من ملفاتك. عدّل ملف الرسائل الذي تشير إليه قاعدة المحتوى، ثم احذف خيار `messages` واستيرادات JSON الخاصة به، وإلا بقيت في حزمتك.

</Question>

</FAQ>

## اذهب أبعد

- [محرر Intlayer المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [ملحق Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [واجهة سطر الأوامر Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [Intlayer مع Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+vue.md)
- [Intlayer مع Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nuxt.md)
