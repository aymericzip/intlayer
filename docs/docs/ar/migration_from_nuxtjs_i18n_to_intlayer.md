---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "الانتقال من @nuxtjs/i18n إلى Intlayer"
description: "انقل تطبيق Nuxt من @nuxtjs/i18n إلى Intlayer خطوة بخطوة، بدءًا بمحوّل @intlayer/nuxtjs-i18n حتى لا يتعطل شيء."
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
  - version: 10.0.0
    date: 2026-12-19
    changes: "قراءة ملفات الرسائل عبر قاعدة محتوى بدلًا من إضافة `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "بدء السجل"
author: aymericzip
---

# الترحيل من @nuxtjs/i18n إلى Intlayer

## لماذا الترحيل من @nuxtjs/i18n إلى Intlayer؟

<AccordionGroup>
<Accordion header="حجم الحزمة">

حمّل فقط المحتوى الذي تحتاجه كل صفحة، لا ملفات JSON كاملة. يساعد Intlayer على **تقليل حجم الحزمة والصفحات بما يصل إلى 50%**.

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

نظراً لأن `@nuxtjs/i18n` يعمل بواسطة `vue-i18n` تحت الغطاء، هناك استراتيجيتان متكاملتان للترحيل إلى Intlayer:

1. **محول التوافق (موصى به للتطبيقات الحالية)**: ثبّت `@intlayer/nuxtjs-i18n`، الذي يتضمن `@intlayer/vue-i18n` و`nuxt-intlayer`. يوفّر **نفس واجهة برمجة التطبيقات** التي يوفرها `@nuxtjs/i18n` لكنه يترجم عبر Intlayer. تبقى `$t` و`useI18n()` وتوجيه Nuxt كما هي؛ يتغير المكوّن (module) فقط.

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

- يثبّت Intlayer ومحوّل `@intlayer/nuxtjs-i18n`
- ينقل `@nuxtjs/i18n` إلى `devDependencies`، لأن المحول يأخذ مكانها في الـ bundle
- ينشئ `intlayer.config.ts` مع [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) تشير إلى ملفات رسائلك الحالية
- يضيف الوحدة `@intlayer/nuxtjs-i18n` إلى `nuxt.config.ts`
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
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> يتضمن `@intlayer/nuxtjs-i18n` كلًا من `nuxt-intlayer` و`@intlayer/vue-i18n`. يمكن أن يبقى `@nuxtjs/i18n` مثبتًا (`devDependencies`) بعد إزالته من إعدادات Nuxt.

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
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> يربط **`content`** لغةً بمسار ملف JSON الخاص بها انطلاقًا من جذر المشروع. يراقب Intlayer هذه الملفات أثناء التطوير. يضمن الخيار `format: 'vue-i18n'` تحليل العناصر النائبة لـ `vue-i18n` بشكل صحيح.

</Step>
<Step number={4} title="تحديث تكوين Nuxt">

استبدل المكوّن `@nuxtjs/i18n` بالمكوّن `@intlayer/nuxtjs-i18n` في `nuxt.config.ts`. يقوم بتثبيت `nuxt-intlayer`، ويوفّر `$t` و`<NuxtLinkLocale>`، ويستورد تلقائيًا `useI18n()` و`useLocalePath()` وبقية الـ composables، وينشئ الاسم المستعار `#i18n`.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // يحل محل "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **لا توجد إعدادات i18n لصيانتها.** تُترجَم القواميس في **وقت البناء**. تأتي اللغات واللغة الافتراضية والتوجيه من `intlayer.config.ts` (يحل `routing.mode` محل `strategy`)؛ ويُتجاهل أي مفتاح `i18n` متبقٍّ.

</Step>

</Steps>

هذا كل شيء للترحيل السريع. يعمل تطبيق Nuxt الخاص بك الآن على Intlayer مع الاحتفاظ بكل استدعاء `$t` و `useI18n()` سليم.

## الترحيل الكامل

الخطوات أدناه اختيارية ويمكن إنجازها بشكل تدريجي. تفتح مجموعة ميزات Intlayer الكاملة: محرر مرئي، Intlayer Studio، ملفات محتوى مكتوبة، ترجمة مدفوعة بالذكاء الاصطناعي، والمزيد.

<Steps>
<Step number={5} title="إعادة تسمية الاستيراد الصريحة (اختياري)" isOptional={true}>

ينشئ المكوّن الاسم المستعار `#i18n` ويستورد `useI18n()` تلقائيًا، لكنه **لا** ينشئ اسمًا مستعارًا لـ `vue-i18n`. إذا كانت ملفاتك تستورد من `vue-i18n`، فأعد تسمية تلك الاستيرادات:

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
      content: ({ locale }) => `./locales/${locale}.json`,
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

بمجرد وضع محول التوافق، يمكن إزالة النموذج التالي:

| الملف / النمط                      | لماذا لم تعد هناك حاجة                                                                                         |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| تكوينات `i18n` في `nuxt.config.ts` | يتجاهلها المكوّن: تأتي اللغات واللغة الافتراضية والتوجيه من `intlayer.config.ts`.                                |
| `@nuxtjs/i18n` من `package.json`   | يحل محله `@intlayer/nuxtjs-i18n`. مجرد peer dependency اختيارية من أجل أنواعه.                                 |
| حزم اللغات JSON (`locales/*.json`) | تحتاج إلى حزم JSON فقط ما دامت قاعدة المحتوى تقرأها. بعد الترحيل إلى ملفات `.content.ts`، يمكنك حذف مجلد JSON. |

وأبعد من ذلك، **يكتشف Intlayer كل ملفات `.content.ts` و `.content.json`** في قاعدة شيفرتك (في أي مكان من المشروع افتراضيًا، باستثناء `node_modules` ومخرجات البناء). ضع `my-component.content.ts` بجوار `MyComponent.vue` وسيُلتقط وقت البناء: دون إعداد أو استيراد أو تسجيل أو فهرس مركزي.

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

يضيفها مكوّن Nuxt بالفعل إلى tsconfig الذي يولّده Nuxt.

## تكوين Git

أضف مجلد Intlayer المُنتج إلى `.gitignore` الخاص بك:

```plaintext fileName=".gitignore"
# تجاهل الملفات المُنتجة بواسطة Intlayer
.intlayer
```

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أحوّل خيار strategy في @nuxtjs/i18n إلى Intlayer؟">

اضبط `routing.mode` في `intlayer.config.ts`: تصبح `prefix_except_default` هي `'prefix-no-default'` (الافتراضية)، وتصبح `prefix` هي `'prefix-all'`، وتصبح `no_prefix` هي `'no-prefix'`. لا يوجد مكافئ لـ `prefix_and_default`، فخطط لعمليات إعادة توجيه إذا كنت تعتمد عليها.

</Question>

<Question title="هل يحتفظ الزوار بتفضيل لغتهم بعد ترك @nuxtjs/i18n؟">

ليس افتراضيًا. يخزّنه `@nuxtjs/i18n` عادةً في ملف تعريف الارتباط `i18n_redirected`، ويقرأ Intlayer `INTLAYER_LOCALE`. لاحترام ملفات تعريف الارتباط الموجودة، سمّ ملفك في الإعدادات: `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`. استخدم اسمك الخاص إذا كنت قد غيّرت `cookieKey`.

</Question>

<Question title="هل يجب أن أغيّر استيرادات #i18n وvue-i18n في Nuxt؟">

تستمر استيرادات `#i18n` في العمل: تنشئ الوحدة alias لها، وتستورد تلقائيًا `useI18n()` و`useLocalePath()` و`useSwitchLocalePath()`. لكنها لا تنشئ alias لـ `vue-i18n`، فأعد تسمية أي استيراد مباشر من `vue-i18n` إلى `@intlayer/vue-i18n`.

</Question>

</FAQ>

## اذهب أبعد

- [محرر Intlayer المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [ملحق Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [واجهة سطر الأوامر Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [Intlayer مع Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nuxt.md)
- [Intlayer مع Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+vue.md)
