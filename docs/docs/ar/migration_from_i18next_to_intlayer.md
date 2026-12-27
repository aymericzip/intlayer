---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "الانتقال من i18next إلى Intlayer"
description: "انقل تطبيق JavaScript أو TypeScript من i18next إلى Intlayer خطوة بخطوة، بدءًا بمحوّل @intlayer/i18next حتى لا يتعطل شيء."
keywords:
  - i18next
  - intlayer
  - ترحيل
  - تدويل
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "قراءة ملفات الرسائل عبر قاعدة محتوى بدلًا من إضافة `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "بدء السجل"
author: aymericzip
---

# الترحيل من i18next إلى Intlayer

## لماذا الترحيل من i18next إلى Intlayer؟

<AccordionGroup>
<Accordion header="حجم الحزمة">

حمّل فقط المحتوى الذي تحتاجه كل صفحة، وليس ملفات JSON كاملة. يساعد Intlayer على **تقليل حجم الحزمة والصفحات بما يصل إلى 50%**.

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

هناك استراتيجيتان متكاملتان للترحيل من `i18next` إلى Intlayer:

1. **محول التوافق (موصى به للتطبيقات الموجودة)**: قم بتثبيت `@intlayer/i18next`. تكشف هذه الحزمة عن **نفس API تماماً** من `i18next` ولكن تفوض كل عمل الترجمة إلى Intlayer تحت الغطاء. تحافظ على استدعاءات `i18next.t()` و `i18next.changeLanguage()` و `createInstance()` الموجودة، التغيير الوحيد هو مسار الاستيراد والتهيئة.

2. **الترحيل الكامل**: استبدل تدريجياً APIs من i18next بأدوات Intlayer الأصلية ودمج المحتوى في ملفات `.content.ts`.

يغطي هذا الدليل **الاستراتيجية 1** أولاً (محول التوافق drop-in)، ثم يرشدك عبر الترحيل الكامل الاختياري.

## جدول المحتويات

<TOC/>

## الترحيل السريع

الخطوات التالية هي الحد الأدنى المطلوب لتشغيل تطبيق `i18next` الموجود على Intlayer بدون تغيير الكود.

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

يكتشف الأمر `i18next` ويربط Intlayer خلفها، دون تغيير مكوناتك:

- يثبّت Intlayer ومحوّل `@intlayer/i18next`
- ينقل `i18next` إلى `devDependencies`، لأن المحول يأخذ مكانها في الـ bundle
- ينشئ `intlayer.config.ts` مع [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) تشير إلى ملفات رسائلك الحالية
- يضيف `i18nextVitePlugin` إلى `vite.config.ts`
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
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> أبقِ `i18next` مثبتة: يعلنها المحول كـ peer dependency ويستخدم أنواعها (يكفي `devDependencies`).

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
      // يطابق صيغة ملاصقات i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> يربط **`content`** لغةً بمسار ملف JSON الخاص بها انطلاقًا من جذر المشروع. يراقب Intlayer هذه الملفات أثناء التطوير. يضمن الخيار `format: 'i18next'` تحليل العناصر النائبة مثل `{{name}}` بشكل صحيح.

</Step>
<Step number={4} title="تحديث أسماء Bundler المستعارة (اختياري)">

إذا كنت تستخدم bundler (Vite, Webpack, esbuild)، يمكنك حقن اسم مستعار للملف حتى يتم حل `import ... from 'i18next'` تلقائياً إلى `@intlayer/i18next`. يزيل الحاجة لتغيير الاستيرادات يدويياً في قاعدة الكود الخاصة بك.

**لـ Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` يغلف مكوّن `intlayer()` من `vite-intlayer` ويضيف
> اسم مستعار `i18next` → `@intlayer/i18next` لك. يجمّع المكوّن العادي `intlayer()`
> من `vite-intlayer` القواامس ولكن **لا** يضيف هذا الاسم المستعار، يمكنك حينها
> إعادة تسمية الاستيرادات إلى `@intlayer/i18next` يدويياً (انظر الخطوة التالية).

</Step>

</Steps>

هذا كل شيء للترحيل السريع. يعمل التطبيق الخاص بك الآن على Intlayer مع الاحتفاظ بكل استيراد API وـ `i18next` كما هي.

## الترحيل الكامل

الخطوات أدناه اختيارية ويمكن إنجازها بشكل تدريجي. تفتح مجموعة ميزات Intlayer الكاملة: محرر مرئي، Intlayer Studio، ملفات محتوى مكتوبة، ترجمة مدفوعة بالذكاء الاصطناعي، والمزيد.

<Steps>
<Step number={5} title="إعادة تسمية الاستيراد الصريحة (اختياري)" isOptional={true}>

إذا كنت تفضل جعل التبعية صريحة في ملفات المصدر الخاصة بك، أو إذا لم تكن تستخدم مكوّن bundler لتحويل الاستيرادات، يمكنك إعادة تسمية الاستيرادات يدويياً:

| قبل                                        | بعد                                                  |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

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
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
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

بمجرد وضع محول التوافق، يمكن إزالة نموذج `i18next` التالي:

| الملف / النمط                      | لماذا لم تعد هناك حاجة                                                                                                                    |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| استدعاءات `i18next.init()`         | يهيّئ Intlayer كل شيء تلقائياً؛ لا توجد خطوة تحميل runtime. أبقِ الاستدعاء الذي يضبط خيارات مثل `defaultNS` أو `interpolation`: المحول يطبقها. |
| `i18next.use(...)`                 | لا يستخدم Intlayer مكوّنات i18next أو backends أو كاشفات اللغات.                                                                            |
| حزم اللغات JSON (`locales/*.json`) | تحتاج إلى حزم JSON فقط ما دامت قاعدة المحتوى تقرأها. بعد الترحيل إلى ملفات `.content.ts`، يمكنك حذف مجلد JSON.                            |

وأبعد من ذلك، **يكتشف Intlayer كل ملفات `.content.ts` و `.content.json`** في قاعدة شيفرتك (في أي مكان في المشروع، باستثناء `node_modules` ومخرجات البناء). ضع `my-component.content.ts` بجوار `my-component.ts` وسيُلتقط وقت البناء: دون إعداد أو استيراد أو تسجيل أو فهرس مركزي.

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

<Question title="ما الذي يحل محل i18next-browser-languagedetector وi18next-http-backend بعد الترحيل؟">

لا يلزم تحميل أي شيء عبر HTTP: يصرّف Intlayer قواميسك في وقت البناء. أما اكتشاف اللغة فمختلف. يبدأ مثيل `@intlayer/i18next` من `lng`، أو من `defaultLocale`، ولا يشغّل أي كاشف. اقرأ لغة الزائر بنفسك ومرّرها إلى `i18next.changeLanguage()`.

</Question>

<Question title="لماذا يتم تجاهل الـ resources الممرَّرة إلى i18next.init() بعد الترحيل؟">

يقرأ المحوّل الرسائل من قواميس Intlayer المصرَّفة، لذا يتجاهل `resources` الممرَّرة إلى `init()` أو `createInstance()` ويطبع تحذيرًا. وجّه قاعدة محتوى إلى ملفات JSON التي كانت تغذي `resources`، ثم احذف الخيار. وأبقِ بقية استدعاء `init()`، مثل `defaultNS` أو `interpolation`.

</Question>

<Question title="كيف تقابل فضاءات أسماء i18next قواميس Intlayer؟">

يصبح كل فضاء أسماء قاموسًا واحدًا، لذا يقرأ `t('common:title')` الحقل `title` من قاموس `common`. مع ملف لكل فضاء أسماء، استخدم مسارًا مثل `./src/locales/{{locale}}/{{key}}.json`. ومع كل فضاءات الأسماء كمفاتيح في المستوى الأول من ملف واحد لكل لغة، أبقِ `splitKeys: true`. راجع [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md).

</Question>

<Question title="هل يمكنني ترحيل backend بـ Node.js من i18next دون أداة حزم؟">

نعم. لا توجد أداة حزم لعمل alias للاستيرادات، فأعد تسمية `from 'i18next'` إلى `from '@intlayer/i18next'` في ملفات الخادم، وشغّل `npx intlayer build` قبل تشغيل الخادم حتى تكون القواميس موجودة. في معالجات الطلبات، يحصر `i18next.getFixedT(locale)` اللغة في طلب واحد.

</Question>

</FAQ>

## اذهب أبعد

- [محرر Intlayer المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [ملحق Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [واجهة سطر الأوامر Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
