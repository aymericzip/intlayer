---
createdAt: 2026-06-05
updatedAt: 2026-12-09
priority: 7
title: "الانتقال من @nuxtjs/i18n إلى Intlayer"
description: "انقل تطبيق Nuxt من @nuxtjs/i18n إلى Intlayer خطوة بخطوة، بدءًا بمحوّل @intlayer/vue-i18n حتى لا يتعطل شيء."
keywords:
  - "@nuxtjs/i18n"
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
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-05
    changes: "بدء السجل"
author: aymericzip
---

# الترحيل من @nuxtjs/i18n إلى Intlayer

## لماذا الترحيل من @nuxtjs/i18n إلى Intlayer؟

<AccordionGroup>
<Accordion header="حجم الحزمة">

بدلاً من تحميل ملفات JSON ضخمة في صفحاتك، قم بتحميل فقط المحتوى الضروري. يساعد Intlayer على **تقليل حجم الحزمة والصفحات بما يصل إلى 50%**.

</Accordion>
<Accordion header="سهولة الصيانة">

يسهل تحديد نطاق محتوى التطبيق **الصيانة** للتطبيقات واسعة النطاق. يمكنك نسخ أو حذف مجلد ميزة واحد دون الحاجة لمراجعة كود المحتوى بالكامل. بالإضافة إلى ذلك، Intlayer **مكتوب بشكل كامل** لضمان دقة المحتوى الخاص بك.

Intlayer أيضاً هو الحل ذو **التطوير الأكثر نشاطاً** في نظام i18n البيئي، تُصلح المشاكل بسرعة، وتُضاف محولات إطار عمل جديدة بانتظام، ويتم تحسين API الأساسي بناءً على ملاحظات الإنتاج الحقيقية.

</Accordion>
<Accordion header="وكيل ذكي">

يقلل دمج المحتوى **السياق المطلوب** من نماذج اللغة الكبيرة (LLMs). يأتي Intlayer أيضاً مع مجموعة من الأدوات، مثل **CLI** لاختبار الترجمات المفقودة، **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**، **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)**، و**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**، لجعل تجربة المطور (DX) أكثر سلاسة حتى للوكلاء الذكيين.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)
- [مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)

</Accordion>
<Accordion header="الأتمتة وتكامل CI/CD">

استخدم الأتمتة للترجمة في خط أنابيب CI/CD الخاص بك باستخدام نموذج LLM من اختيارك بتكلفة موفر الذكاء الاصطناعي الخاص بك. يوفر Intlayer أيضاً **compiler** لأتمتة استخراج المحتوى، بالإضافة إلى [منصة ويب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_CMS.md) لمساعدتك على **الترجمة في الخلفية**.

- [منصة ويب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_CMS.md)

</Accordion>
<Accordion header="الأداء">

قد يؤدي ربط ملفات JSON الضخمة بالمكونات إلى مشاكل الأداء والاستجابة. يحسّن Intlayer تحميل المحتوى الخاص بك في وقت البناء.

</Accordion>
<Accordion header="التوسع مع غير المطورين">

أكثر من مجرد حل i18n، يوفر Intlayer **[محرر مرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)** ذاتي الاستضافة و**[CMS كامل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_CMS.md)** لمساعدتك على إدارة محتواك متعدد اللغات في **الوقت الفعلي**، مما يجعل التعاون مع المترجمين والكتاب والأعضاء الآخرين في الفريق بسيطاً. يمكن تخزين المحتوى محلياً و/أو بعداً.

- [محرر مرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [CMS كامل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_CMS.md)

</Accordion>
</AccordionGroup>

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## استراتيجيات الترحيل

نظراً لأن `@nuxtjs/i18n` يعمل بواسطة `vue-i18n` تحت الغطاء، هناك استراتيجيتان متكاملتان للترحيل إلى Intlayer:

1. **محول التوافق (موصى به للتطبيقات الموجودة)**: قم بتثبيت `@intlayer/vue-i18n` و `nuxt-intlayer`. يكشف هذا عن **نفس API تماماً** من `vue-i18n` ولكن يفوض كل عمل الترجمة إلى Intlayer تحت الغطاء. تحافظ على استدعاءات `$t` و `useI18n()` و توجيه Nuxt الموجودة دون تغيير، التغيير الوحيد هو التهيئة.

2. **الترحيل الكامل**: استبدل تدريجياً APIs من @nuxtjs/i18n بـ hooks Intlayer الأصلية (`useIntlayer`) ودمج المحتوى في ملفات `.content.ts` بجانب المكونات الخاصة بك.

يغطي هذا الدليل **الاستراتيجية 1** أولاً (محول التوافق drop-in)، ثم يرشدك عبر الترحيل الكامل الاختياري.

## جدول المحتويات

<TOC/>

## الترحيل السريع

الخطوات التالية هي الحد الأدنى المطلوب لتشغيل تطبيق Nuxt الموجود على Intlayer بدون تغيير الكود في المكونات.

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

يكتشف الأمر `@nuxtjs/i18n` ويربط Intlayer خلفها، دون تغيير مكوناتك:

- يثبّت Intlayer والمحول `@intlayer/nuxtjs-i18n` وإضافة `syncJSON`
- ينقل `@nuxtjs/i18n` إلى `devDependencies`، لأن المحول يأخذ مكانها في الـ bundle
- ينشئ `intlayer.config.ts` مع إضافة `syncJSON` التي تشير إلى ملفات الرسائل الموجودة لديك
- يضيف الوحدة `@intlayer/nuxtjs-i18n` إلى `nuxt.config.ts`
- لا يغيّر مساراتك ولا الـ providers ولا الـ layouts

مع `--interactive`، يمكنك أيضًا إضافة أدوات اختيارية: الترجمة بالذكاء الاصطناعي، وworkflows لـ GitHub Actions، وskills للوكلاء، وخادم MCP، وإضافة VS Code، ونظام CMS.

> لا يستطيع وكلاء الذكاء الاصطناعي ومهام CI الإجابة عن الأسئلة التفاعلية: شغّل `npx intlayer init` بدون `--interactive`.

يتخطى الأمر ما تم إعداده مسبقًا، لذا يمكنك تشغيله مجددًا بأمان. راجع [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md) لمعرفة جميع الخيارات والأوامر الفرعية.

- [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md)

إذا شغّلت `init`، فالخطوات من 2 إلى 4 منجزة: راجع الملفات المُنشأة لإنهاء الترحيل السريع.

</Step>
<Step number={2} title="تثبيت حزم Intlayer">

قم بتثبيت حزم Intlayer الأساسية ومحول التوافق:

```bash packageManager="npm"
npm install intlayer vue-intlayer nuxt-intlayer @intlayer/vue-i18n @intlayer/sync-json-plugin
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer nuxt-intlayer @intlayer/vue-i18n @intlayer/sync-json-plugin
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer nuxt-intlayer @intlayer/vue-i18n @intlayer/sync-json-plugin
```

```bash packageManager="bun"
bun add intlayer vue-intlayer nuxt-intlayer @intlayer/vue-i18n @intlayer/sync-json-plugin
```

> يمكنك الاحتفاظ بـ `@nuxtjs/i18n` مثبتة بأمان أثناء الترحيل، على الرغم من أنك ستزيلها من تكوين Nuxt قريباً.

</Step>
<Step number={3} title="تكوين Intlayer">

ينشئ أمر `intlayer init` ملف `intlayer.config.ts` بدء. حدثّه ليطابق البيئات المحلية الموجودة لديك وأشر إلى مكوّن `syncJSON` في ملفات الرسائل الخاصة بك:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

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
  plugins: [
    syncJSON({
      // يطابق صيغة ملاصقات vue-i18n: {name}
      format: "vue-i18n",
      source: ({ locale }) => `./locales/${locale}.json`,
      location: "locales",
    }),
  ],
};

export default config;
```

> **`source`** يعيّن بيئة محلية إلى مسار ملف JSON الخاص بها. **`location`** يخبر مراقب Intlayer أي مجلد للبحث عن التغييرات. يضمن الخيار `format: 'vue-i18n'` أن الملاصقات يتم تحليلها بشكل صحيح لـ `vue-i18n`.

</Step>
<Step number={4} title="تحديث تكوين Nuxt">

استبدل مكوّن `@nuxtjs/i18n` بـ `nuxt-intlayer` في `nuxt.config.ts` الخاص بك. يحقن مكوّن Intlayer تلقائياً أسماء module مستعارة، مما يعني أن استدعاءات `import { useI18n } from 'vue-i18n'` الموجودة لديك تُعاد توجيهها بشفافية إلى `@intlayer/vue-i18n`.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // أزل '@nuxtjs/i18n'
  modules: ["nuxt-intlayer"],
});
```

> **لا تحتاج بعد الآن لتعريف كائنات تكوين i18n من Nuxt.** يجمّع Intlayer جميع القواامس في **وقت البناء**، معالجة كشف البيئة المحلية والتوجيه وتحميل القاموس بسلاسة.

</Step>

</Steps>

هذا كل شيء للترحيل السريع. يعمل تطبيق Nuxt الخاص بك الآن على Intlayer مع الاحتفاظ بكل استدعاء `$t` و `useI18n()` سليم.

## الترحيل الكامل

الخطوات أدناه اختيارية ويمكن إنجازها بشكل تدريجي. تفتح مجموعة ميزات Intlayer الكاملة: محرر مرئي، CMS، ملفات محتوى مكتوبة، ترجمة مدفوعة بالذكاء الاصطناعي، والمزيد.

<Steps>
<Step number={5} title="إعادة تسمية الاستيراد الصريحة (اختياري)" isOptional={true}>

يتعامل مكوّنات Intlayer بالفعل مع الأسماء المستعارة على مستوى bundler. إذا كنت تفضل جعل التبعية صريحة في ملفات المصدر الخاصة بك، يمكنك إعادة تسمية الاستيرادات يدويياً:

| قبل                                  | بعد                                            |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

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
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncJSON({
      format: "vue-i18n",
      source: ({ locale }) => `./locales/${locale}.json`,
      location: "locales",
    }),
  ],
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    // provider: "openai",     // افتراضي
    // model: "gpt-5.6-terra",   // افتراضي
  },
};

export default config;
```

> انظر [وثائق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md) لجميع الخيارات المتاحة.

- [وثائق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)

</Step>

</Steps>

## ما يمكنك حذفه بعد الترحيل

بمجرد وضع محول التوافق، يمكن إزالة النموذج التالي:

| الملف / النمط                      | لماذا لم تعد هناك حاجة                                                                                            |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| تكوينات `i18n` في `nuxt.config.ts` | يدير Intlayer التوجيه وتحميل القاموس والبيئات المحلية الافتراضية بناءً على `intlayer.config.ts`.                    |
| `@nuxtjs/i18n` من `package.json`   | استبدل بالكامل بـ `nuxt-intlayer`.                                                                                |
| حزم اللغات JSON (`locales/*.json`) | تُحتاج حزم JSON فقط إذا كنت تستخدم مكوّن `syncJSON` بعد. بمجرد الترحيل إلى ملفات `.content.ts` يمكنك حذف مجلد JSON. |

عندما تكون جاهزاً للمضي أبعد، يكتشف Intlayer **تلقائياً جميع ملفات `.content.ts` و `.content.json` في أي مكان في قاعدة الكود الخاصة بك** (افتراضياً، في أي مكان داخل `./src`). يمكنك وضع ملف `my-component.content.ts` بجانب `MyComponent.vue` مباشرة وسيلتقطه Intlayer في وقت البناء بدون تكوين إضافي، لا استيرادات، لا تسجيل، لا حاجة لملف فهرس مركزي. هذا يجعل دمج الترجمات مع الصفحات والمكونات بدون احتكاك تماماً.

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

## اذهب أبعد

- [محرر Intlayer المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [نظام إدارة المحتوى Intlayer CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_CMS.md)
- [ملحق Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [واجهة سطر الأوامر Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [Intlayer مع Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nuxt.md)
- [Intlayer مع Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+vue.md)
