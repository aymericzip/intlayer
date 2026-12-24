---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "ابدأ مع Intlayer: i18n لأي إطار عمل"
description: "ترجم تطبيق Next.js أو React أو Vue أو Svelte أو Angular أو Astro أو خادم Node.js باستخدام Intlayer. اطّلع على شكل الكود، ثم افتح دليل إطار العمل الذي تستخدمه."
keywords:
  - مقدمة
  - البدء
  - Intlayer
  - تطبيق
  - حزم
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "بداية السجل"
author: aymericzip
---

# ابدأ مع Intlayer: i18n لأي إطار عمل

Intlayer مكتبة مفتوحة المصدر للتدويل (i18n) لتطبيقات JavaScript وTypeScript. تصرّح بنص المكوّن في ملف بجانبه، بكل اللغات، ثم تقرؤه باستخدام hook واحد.

## مثال على الاستخدام

![مجلد Home يحتوي على المكوّن Home.tsx وملف المحتوى الخاص به home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

صرّح بنص المكوّن:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      ar: "مرحبا بالعالم",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo",
        "ar": "مرحبا بالعالم"
      }
    }
  }
}
```

ثم اقرأه باستخدام `useIntlayer`:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

أثناء البناء (build)، يحوّل Intlayer ملفات المحتوى إلى قواميس ذات أنواع (typed)، فيكمل المحرر كل حقل تلقائيًا. التفاصيل في [كيف يعمل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/how_works_intlayer.md).

## اختر إطار العمل

يأخذك كل دليل من التثبيت إلى تطبيق متعدد اللغات يعمل فعليًا.

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_tanstack+solid.md)

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_astro_lit.md)

### إعدادات أخرى للواجهة الأمامية

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_storybook.md)

### الواجهة الخلفية (Backend)

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_elysia.md)

## لماذا تختار Intlayer مقارنة بالبدائل الأخرى؟

مع كتالوج JSON مركزي، كثيرًا ما تنزّل الصفحة نصوص صفحات أخرى ولغات أخرى. يجمّع Intlayer المحتوى لكل مكوّن على حدة: تحصل الصفحة على نصوص المكوّنات التي تستخدمها، وتحصرها [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md) في اللغة الحالية. ويمكنك أيضًا نقل مجلد ميزة أو حذفه مع نصوصه، ويجد وكيل الذكاء الاصطناعي الاثنين في المكان نفسه.

![حجم المكتبة على Next.js بضغط gzip: ‏5.2 KiB لـ next-intlayer، و12.2 لـ lingui، و13.2 لـ next-intl، و21.3 لـ next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

راجع [قياس الأداء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md) لبقية أطر العمل، و[لماذا Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/interest_of_intlayer.md) لمقارنة ميزة بميزة.

## الميزات الرئيسية

| ما تريد فعله                                                        | استخدم                                                                                                                                                                                        |
| :------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| السماح للمترجمين بتعديل النص مباشرة داخل التطبيق                    | [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)                                                                                      |
| تغيير المحتوى دون نشر جديد                                          | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)                                                                                           |
| ترجمة المحتوى الناقص باستخدام نموذج LLM الذي تختاره                 | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)                                                                                              |
| العثور على الترجمات الناقصة محليًا أو في CI                          | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/testing.md)                                                                                               |
| استخراج النص من المكوّنات الموجودة                                   | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) |
| الاحتفاظ بواجهة API الخاصة بـ `i18next` أو `next-intl` أو `vue-i18n` | [محوّلات compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)                                                                                                 |
| الانتقال إلى ملف المحتوى ومعاينة الترجمات في بيئة التطوير (IDE)      | [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)              |
| تزويد وكيل الذكاء الاصطناعي بالتوثيق والأوامر                         | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md), [مهارات الوكيل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)            |
| اكتشاف النص المكتوب مباشرة في الكود (hardcoded)                     | [إضافة ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/eslint.md)                                                                                                       |
| ضبط اللغات والتوجيه، أو البحث عن أمر                                | [الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)                 |

| المحرر المرئي                                                                                                                                                                          | `npx intlayer fill`                                                                                                                                           |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![المحرر المرئي: نص محدد داخل التطبيق، مع قيمه بالإنجليزية والفرنسية والإسبانية في لوحة جانبية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![الأمر npx intlayer fill يترجم عنوانًا إلى الإنجليزية والفرنسية والإسبانية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## أنواع المحتوى

يمكن أن يحتوي حقل في [ملف المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md) على أكثر من ترجمة:

- [البدء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)
- [الترجمة (Translation)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/translation.md)
- [الجمع (Plural)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)
- [الاختيار (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/select.md)
- [التعداد (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/enumeration.md)
- [الشرط (Condition)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/condition.md)
- [الجنس (Gender)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)
- [الإدراج (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)
- [تضمين الملفات (File Embeddings)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/file.md)
- [التداخل (Nesting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/nesting.md)
- [ماركداون (Markdown)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/html.md)
- [جلب الدوال (Function Fetching)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/function_fetching.md)
- [التحقق بالمخططات (Schema)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/schema.md)

## المساهمة والملاحظات

هل وجدت خطأً أو دليلًا ناقصًا؟ افتح issue أو pull request على [GitHub](https://github.com/aymericzip/intlayer).

## الأسئلة الشائعة

<FAQ>

<Question title="كم يضيف i18n إلى حجم حزمة (bundle) تطبيقي؟">

على Next.js، يبلغ حجم المكتبة 5.2 KB بضغط gzip، مقابل 13.2 KB لـ `next-intl` و21.3 KB لـ `next-i18next` ([قياس أداء Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md)). والباقي هو نصوصك: حمّل لغة واحدة في كل مرة باستخدام [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md)، وأزل الحقول غير المستخدمة بخيار `purge` ([تحسين الحزمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)).

</Question>
<Question title="هل يمكنني الترحيل من i18next أو next-intl أو react-i18next دون إعادة كتابة مكوناتي؟">

نعم. توفّر [محوّلات compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md) واجهة API نفسها التي توفّرها `i18next` و`react-i18next` و`next-i18next` و`next-intl` و`use-intl` و`react-intl` و`vue-i18n` و`Lingui`، لكنها تقرأ قواميس Intlayer. وتبقى مكوّناتك كما هي. وللانتقال تدريجيًا إلى `useIntlayer`، اتبع [أدلة الترحيل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration.md).

</Question>
<Question title="هل يمكنني الاحتفاظ بملفات الترجمة JSON الموجودة لدي؟">

نعم. وجّه [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) إلى ملفات JSON أو gettext PO لديك، فيقرؤها Intlayer ويكتبها في مكانها. في الإصدار v9، استخدم إضافتي [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) و[sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md). ويمكن أيضًا تقسيم ملفات `.content` [حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md).

</Question>
<Question title="هل يجب أن أنقل المحتوى الخاص بي مفتاحًا تلو الآخر؟">

لا. يستخرج [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md) النص من مكوّناتك ويكتب ملف `.content` بجانب كل منها. ويفعل [المترجم البرمجي (Compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) الشيء نفسه عند كل بناء. أما النص الذي لا يوجد إلا وقت التشغيل، مثل رسائل API، فيجب التصريح به.

</Question>
<Question title="ما هي الحلول المختلفة المتاحة لتدويل تطبيقات JavaScript؟">

| النهج                  | المكتبات                                                                | المقايضة                                                                                        |
| :--------------------- | :---------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| كتالوجات وقت التشغيل   | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | ناضجة، لكنها بلا أنواع افتراضيًا وتُحمَّل بكامل الـ namespace                                        |
| رسائل مجمّعة وقت البناء | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | حزم أخف وبعض الأنواع، لكن الكتالوجات تبقى مركزية. تحتاج `next-intl` إلى خطوة الاستخراج الخاصة بها |
| محتوى لكل مكوّن         | `Intlayer`                                                              | تعتمد الأنواع وtree shaking وأدوات التحرير على ملفات المحتوى نفسها                               |

راجع [لماذا Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/interest_of_intlayer.md) للمقارنة المفصّلة.

</Question>
<Question title="كيف أترجم تطبيقي تلقائياً بالذكاء الاصطناعي؟">

شغّل [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md). يترجم الأمر المحتوى الناقص باستخدام مزوّد الذكاء الاصطناعي ومفتاح API الخاصين بك. في [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md)، أضف `--git-diff` لترجمة ما تغيّر في الفرع فقط.

</Question>
<Question title="كيف أجد الترجمات المفقودة؟">

شغّل `npx intlayer test`. يفشل الأمر عندما تكون إحدى اللغات غير مكتملة، فيستطيع CI منع الدمج. راجع [اختبار المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/testing.md).

</Question>
<Question title="هل يجب علي تضمين اللغة في عنوان URL؟">

لا. يقبل `routing.mode` القيم `"prefix-no-default"` (الافتراضية: `/about` و`/fr/about`) و`"prefix-all"` و`"no-prefix"` و`"search-params"`. ويمكن أن يكون لكل لغة [نطاقها الخاص](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/custom_domains.md). وفي جميع الحالات، ينشئ `getMultilingualUrls` روابط `hreflang`. راجع [الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

</Question>
<Question title="كيف يمكن للمترجمين ومحرري المحتوى العمل دون لمس الكود؟">

في [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)، ينقرون على نص في التطبيق قيد التشغيل، ويُكتب التغيير في ملفات المحتوى لديك. وفي [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)، يُدار المحتوى خارج الكود، ويحدّث [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md) التطبيق دون نشر.

</Question>
<Question title="هل Intlayer مفتوح المصدر ومجاني؟">

نعم، بموجب ترخيص Apache 2.0، بما في ذلك المشاريع التجارية. ويشمل ذلك المكتبة وCLI والمترجم البرمجي والمحرر المرئي. أما Intlayer Studio المستضاف فهو خدمة مدفوعة اختيارية، ويمكنك [استضافته بنفسك](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md).

</Question>

</FAQ>
