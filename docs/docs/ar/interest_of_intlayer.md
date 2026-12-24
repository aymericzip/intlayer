---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "لماذا Intlayer؟ مزاياه مقارنة بمكتبات i18n الأخرى"
description: اكتشف فوائد ومزايا استخدام Intlayer في مشاريعك. افهم لماذا يبرز Intlayer بين الأطر الأخرى.
keywords:
  - فوائد
  - مزايا
  - Intlayer
  - إطار عمل
  - مقارنة
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "أضف لماذا Intlayer على قسم البدائل"
  - version: 7.3.1
    date: 2025-11-27
    changes: "إصدار المترجم"
  - version: 5.8.0
    date: 2025-08-19
    changes: "تحديث الجدول المقارن"
  - version: 5.5.10
    date: 2025-06-29
    changes: "البداية التاريخية"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# لماذا يجب عليك التفكير في Intlayer؟

<iframe title="كل شيء عن i18n: الدليل الكامل لتدويل الويب" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## ما هو Intlayer؟

**Intlayer** هي مكتبة تدويل (i18n) مصممة خصيصًا لمطوري JavaScript. تسمح بإعلان محتواك في أي مكان في الكود الخاص بك. تحول إعلانات المحتوى متعدد اللغات إلى قواميس منظمة يمكن دمجها بسهولة في الكود الخاص بك. باستخدام TypeScript، تجعل **Intlayer** تطويرك أقوى وأكثر كفاءة.

## لماذا تختار Intlayer مقارنة بالبدائل الأخرى؟

مقارنةً بـ `next-intl` أو `i18next`، يأتي Intlayer بهذه التحسينات مدمجة:

<AccordionGroup>
<Accordion header="حجم الحزمة">

تحمّل الصفحة المحتوى الذي تستخدمه فقط، لا ملفات JSON كاملة. وهذا **يقلل حجم الحزمة والصفحات بنسبة تصل إلى 50%**.

![حجم JavaScript المنزّل لكل صفحة مع 13 إعداد i18n لـ Next.js، بوضعي static و scoped dynamic: من 145.2 كيلوبايت مع next-intlayer إلى 281.4 كيلوبايت مع tolgee، مقابل 144.3 كيلوبايت بدون i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="قابلية الصيانة">

يُقسَّم المحتوى حسب الميزة، ما **يسهّل صيانة** التطبيقات الكبيرة: انسخ مجلد ميزة أو احذفه دون مراجعة المحتوى كله. كما أن Intlayer **مكتوب الأنواع بالكامل**، فيبقى المحتوى دقيقًا.

</Accordion>
<Accordion header="وكلاء الذكاء الاصطناعي (AI Agents)">

وضع المحتوى بجانب المكونات **يقلل السياق** الذي يحتاجه النموذج اللغوي الكبير (LLM). كما تتوفر لوكلاء الذكاء الاصطناعي **CLI** لكشف الترجمات المفقودة، و**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**، و**[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)**، و**[مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)
- [مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)

</Accordion>
<Accordion header="ميزة">

ميزات لا تتوفر في حلول i18n الأخرى: [دعم Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)، و[جلب المحتوى الخارجي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/function_fetching.md)، و[تحميل محتوى الملفات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/file.md)، و[التحديث المباشر للمحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/live.md)، و[المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) والمزيد.

- [دعم Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)
- [جلب المحتوى الخارجي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/function_fetching.md)
- [تحميل محتوى الملف](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/file.md)
- [التحديث المباشر للمحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/live.md)
- [محرر مرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)

</Accordion>
<Accordion header="الأتمتة وتكامل CI/CD">

ترجم في مسار CI/CD باستخدام أي LLM تختاره، وبسعر مزود الذكاء الاصطناعي لديك. يستخرج **المترجم البرمجي (Compiler)** المحتوى تلقائيًا، ويساعدك [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md) على **الترجمة في الخلفية**.

- [منصة ويب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
<Accordion header="الأداء الفائق">

قد يضر ربط ملفات JSON الضخمة بالمكونات بالأداء والتفاعلية. يحسّن Intlayer تحميل المحتوى وقت البناء.

</Accordion>
<Accordion header="تمكين الفرق غير التقنية (Non-Developers)">

يتيح **[المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)** المستضاف ذاتيًا و**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)** للمترجمين وكتّاب المحتوى وأعضاء الفريق إدارة المحتوى في **الوقت الفعلي**. ويُخزَّن المحتوى محليًا أو عن بُعد أو كليهما.

- [المحرّر المرئي في Intlayer: عدّل المحتوى في سياقه](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
<Accordion header="تصميم الإطار المتقاطع">

هل تستخدم عدة أطر (React وReact Native وVue وAngular وSvelte وغيرها)؟ يمنحك Intlayer **صيغة وتنفيذًا موحدين عبر أطر الواجهة الأمامية الرئيسية**، ويمكنك مشاركة إعلانات المحتوى بين نظام التصميم والتطبيقات والواجهة الخلفية.

</Accordion>
</AccordionGroup>
---

## لماذا تم إنشاء Intlayer؟

يحل Intlayer مشكلة مشتركة في مكتبات i18n الشائعة مثل `next-intl` و`react-i18next` و`react-intl` و`next-i18next` و`vue-i18n`: فهي تدير المحتوى في مكان مركزي واحد. مثال:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

أو هنا باستخدام namespaces:

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

تبطئ هذه البنية التطوير وتجعل صيانة قاعدة الكود أصعب:

1. **لأي مكون جديد تقوم بإنشاؤه، يجب عليك:**
   - إنشاء مورد/namespace جديد في مجلد `locales`
   - تذكر استيراد namespace الجديد في صفحتك
   - ترجمة محتواك (غالباً ما يتم يدويًا عبر النسخ واللصق من موفري الذكاء الاصطناعي)

2. **لأي تغيير تجريه على مكوناتك، يجب عليك:**
   - البحث عن المورد/namespace المرتبط (بعيد عن المكون)
   - ترجمة محتواك
   - التأكد من أن محتواك محدّث لأي لغة
   - التحقق من عدم تضمن namespace الخاص بك مفاتيح/قيم غير مستخدمة
   - التأكد من أن بنية ملفات JSON الخاصة بك متطابقة لجميع اللغات

كثيرًا ما تضيف المشاريع الاحترافية منصة توطين لإدارة الترجمات، وتزداد كلفتها مع نمو المشروع.

يقسم Intlayer المحتوى لكل مكوّن ويبقيه بجانبه، كما نفعل غالبًا مع CSS (`styled-components`) والأنواع والتوثيق (`storybook`) واختبارات الوحدة (`jest`).

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      ar: "مرحبا بالعالم",
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

يتيح لك هذا النهج:

1. **زيادة سرعة التطوير**
   - يمكن إنشاء ملفات `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` باستخدام امتداد VSCode
   - أدوات إكمال الذكاء الاصطناعي في محررك (مثل GitHub Copilot) يمكنها مساعدتك في التصريح عن محتواك، مما يقلل النسخ واللصق

2. **تنظيف codebase الخاص بك**
   - تقليل التعقيد
   - زيادة قابلية الصيانة

3. **نسخ مكوناتك والمحتوى المرتبط بها بسهولة أكبر (مثال: مكونات تسجيل الدخول/التسجيل، إلخ)**
   - عن طريق تحديد خطر التأثير على محتوى المكونات الأخرى
   - عن طريق نسخ ولصق محتواك من تطبيق إلى آخر بدون تبعيات خارجية

4. **تجنب تلويث codebase الخاص بك بمفاتيح/قيم غير مستخدمة للمكونات غير المستخدمة**
   - إذا لم تستخدم مكوناً، فلن يستورد Intlayer المحتوى المرتبط به
   - إذا حذفت مكوناً، ستتذكر بسهولة أكبر إزالة المحتوى المرتبط به حيث سيكون موجوداً في نفس المجلد

5. **تقليل تكلفة الاستدلال لوكلاء الذكاء الاصطناعي للتصريح عن محتواك متعدد اللغات**
   - لن يضطر وكيل الذكاء الاصطناعي إلى مسح codebase الخاص بك بالكامل لمعرفة مكان تطبيق محتواك
   - يمكن إجراء الترجمات بسهولة من خلال أدوات إكمال الذكاء الاصطناعي في محررك (مثل GitHub Copilot)

6. **تحسين أداء التحميل**
   - إذا تم تحميل مكون بشكل كسول (lazy-loaded)، فسيتم تحميل المحتوى المرتبط به في نفس الوقت

> لفهم أصل هذه المكتبات، اقرأ تاريخ i18n في JavaScript.

- [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md)

## الميزات الإضافية لـ Intlayer

| الميزة                                                                                                                          | الوصف                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **دعم الأطر المتقاطعة**<br><br>يعمل مع جميع الأطر والمكتبات الرئيسية، ومنها Next.js وReact وVite وVue.js وNuxt وPreact وExpress وغيرها.                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **إدارة المحتوى المدعومة بـ JavaScript**<br><br>عرّف محتواك وأدره بمرونة JavaScript. <br><br> - [إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                                       |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **المترجم**<br><br>يستخرج المحتوى من مكوناتك ويولّد ملفات القواميس.<br><br> - [المترجم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **ملف إعلان المحتوى لكل لغة**<br><br>أعلن المحتوى مرة واحدة، قبل التوليد التلقائي، لتطوّر أسرع.<br><br> - [ملف إعلان المحتوى لكل لغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md)                                                                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **بيئة آمنة من حيث النوع**<br><br>يلتقط TypeScript أخطاء المحتوى والكود، ويقدم IDE الإكمال التلقائي.<br><br> - [تكوين TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **إعداد مبسط**<br><br>ابدأ بإعداد بسيط جدًا. التدويل والتوجيه والذكاء الاصطناعي والبناء ومعالجة المحتوى قابلة للضبط. <br><br> - [استكشف تكامل Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **استرجاع المحتوى المبسط**<br><br>يعيد hook واحد كل محتواك، دون استدعاء `t` لكل نص.<br><br> - [تكامل React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **تطبيق مكون الخادم المتسق**<br><br>تستخدم مكونات العميل ومكونات خادم Next.js الكود نفسه، دون تمرير دالة `t`. <br><br> - [مكونات الخادم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **قاعدة أكواد منظمة**<br><br>مكوّن واحد = قاموس واحد في المجلد نفسه، فيسهل العثور على الترجمات وصيانتها. <br><br> - [كيف يعمل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **التوجيه المحسّن**<br><br>دعم كامل للتوجيه، بما فيه البنى المعقدة، في Next.js وReact وVite وVue.js وغيرها.<br><br> - [استكشف تكامل Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **دعم Markdown**<br><br>استورد ملفات محلية وMarkdown عن بُعد لصفحات متعددة اللغات مثل سياسات الخصوصية أو التوثيق، واقرأ بيانات Markdown الوصفية في الكود.<br><br> - [ملفات المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/file.md)                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **محرر مرئي مجاني وIntlayer Studio**<br><br>يستخدم كتّاب المحتوى محررًا مرئيًا مجانيًا وIntlayer Studio دون منصة توطين. زامن المحتوى عبر Git، أو انقله جزئيًا أو كليًا إلى Intlayer Studio.<br><br> - [محرر Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) <br> - [نظام إدارة المحتوى Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **محتوى قابل للاستبدال**<br><br>يحمّل المحتوى لكل مكوّن ويستبعد غير المستخدم من الحزمة. يدعم التحميل الكسول. <br><br> - [تحسين بناء التطبيق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **العرض الثابت**<br><br>لا يمنع العرض الثابت. <br><br> - [تكامل Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **الترجمة المدعومة بالذكاء الاصطناعي**<br><br>ترجم موقعك إلى 231 لغة بنقرة واحدة، مع مزود الذكاء الاصطناعي ومفتاح API الخاصين بك. <br><br> - [تكامل CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md) <br> - [واجهة سطر الأوامر Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md) <br> - [الملء التلقائي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/autoFill.md)                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **تكامل خادم MCP**<br><br>خادم MCP (Model Context Protocol) لإدارة المحتوى وسير عمل i18n من داخل IDE. <br><br> - [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                                       |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **امتداد VSCode**<br><br>أدر المحتوى والترجمات، وابنِ القواميس، وترجم والمزيد. <br><br> - [امتداد VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **التشغيل المتبادل**<br><br>يعمل مع react-i18next وnext-i18next وnext-intl وreact-intl. <br><br> - [Intlayer و react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/intlayer_with_react-intl.md) <br> - [Intlayer و next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/intlayer_with_next-intl.md) <br> - [Intlayer و next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/intlayer_with_next-i18next.md) <br> - [محوّلات التوافق في Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md) |
| اختبار الترجمات المفقودة (CLI/CI)                                                                                               | ✅ CLI: npx intlayer content test (CI-friendly audit)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

## مقارنة Intlayer مع الحلول الأخرى

| الميزة                                        | `intlayer`                                                                                                                        | `react-i18next`                                                                             | `react-intl` (FormatJS)                                                                                        | `lingui`                                                 | `next-intl`                                                  | `next-i18next`                                                                              | `vue-i18n`                                                        |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **الترجمات بالقرب من المكونات**               | ✅ نعم، المحتوى متجاور مع كل مكون                                                                                                 | ❌ لا                                                                                        | ❌ لا                                                                                                           | ❌ لا                                                     | ❌ لا                                                         | ❌ لا                                                                                        | ✅ نعم - باستخدام `Single File Components` (SFCs)                 |
| **تكامل TypeScript**                          | ✅ متقدم، أنواع صارمة تم إنشاؤها تلقائياً                                                                                          | ⚠️ أساسي؛ إعدادات إضافية للأمان                                                              | ✅ جيد، لكن أقل صرامة                                                                                          | ⚠️ الأنواع، يحتاج إعدادات                                 | ✅ جيد                                                       | ⚠️ أساسي                                                                                    | ✅ جيد (الأنواع متاحة؛ سلامة المفاتيح تحتاج إعدادات)                |
| **كشف الترجمات المفقودة**                     | ✅ خطأ TypeScript وتحذير/خطأ وقت البناء                                                                                           | ⚠️ في الغالب سلاسل احتياطية في وقت التشغيل                                                   | ⚠️ سلاسل احتياطية                                                                                               | ⚠️ يحتاج إعدادات إضافية                                  | ⚠️ احتياطي في وقت التشغيل                                    | ⚠️ احتياطي في وقت التشغيل                                                                   | ⚠️ احتياطي/تحذيرات في وقت التشغيل (قابلة للتكوين)                 |
| **المحتوى الغني (JSX/Markdown/المكونات)**     | ✅ دعم مباشر                                                                                                                      | ⚠️ محدود / الاستيفاء فقط                                                                     | ⚠️ بناء جملة ICU، ليس JSX حقيقي                                                                                | ⚠️ محدود                                                 | ❌ غير مصمم للعقد الغنية                                     | ⚠️ محدود                                                                                    | ⚠️ محدود (المكونات عبر `<i18n-t>`، Markdown عبر المكونات الإضافية) |
| **الترجمة المدعومة بالذكاء الاصطناعي**         | ✅ نعم، يدعم موفرين ذكاء اصطناعي متعددين. قابل للاستخدام باستخدام مفاتيح API الخاصة بك. يأخذ في الاعتبار سياق التطبيق ونطاق المحتوى | ❌ لا                                                                                        | ❌ لا                                                                                                           | ❌ لا                                                     | ❌ لا                                                         | ❌ لا                                                                                        | ❌ لا                                                              |
| **محرر مرئي**                                 | ✅ نعم، محرر مرئي محلي + Intlayer Studio اختياري؛ يمكن تخارج محتوى codebase؛ قابل للتضمين                                         | ❌ لا / متاح عبر منصات التوطين الخارجية                                                      | ❌ لا / متاح عبر منصات التوطين الخارجية                                                                         | ❌ لا / متاح عبر منصات التوطين الخارجية                   | ❌ لا / متاح عبر منصات التوطين الخارجية                       | ❌ لا / متاح عبر منصات التوطين الخارجية                                                      | ❌ لا / متاح عبر منصات التوطين الخارجية                            |
| **التوجيه المترجم**                           | ✅ نعم، يدعم المسارات المترجمة في الوقت الفعلي (يعمل مع Next.js و Vite)                                                           | ⚠️ لا يوجد دعم مدمج، يتطلب مكونات إضافية (مثل `next-i18next`) أو إعدادات موجه مخصصة          | ❌ لا، فقط تنسيق الرسالة، يجب أن يكون التوجيه يدوياً                                                             | ⚠️ لا يوجد دعم مدمج، يتطلب مكونات إضافية أو إعدادات يدوية | ✅ مدمج، App Router يدعم قطاع `[locale]`                     | ✅ مدمج                                                                                     | ❌ غير مقدم (Nuxt i18n يوفره)                                     |
| **توليد المسار الديناميكي**                   | ✅ نعم                                                                                                                            | ⚠️ مكون إضافي/نظام بيئي أو إعدادات يدوية                                                    | ❌ غير مقدم                                                                                                    | ⚠️ مكون إضافي/يدوي                                       | ✅ نعم                                                       | ✅ نعم                                                                                      | ❌ غير مقدم (Nuxt i18n يوفره)                                     |
| **الجمع بين الكلمات**                         | ✅ `plural()` (CLDR), `enu()`                                                                                                     | ✅ قابلة للتكوين (مكونات إضافية مثل i18next-icu)                                            | ✅ (ICU)                                                                                                       | ✅ (ICU/messageformat)                                   | ✅ جيد                                                       | ✅ جيد                                                                                      | ✅ قواعد جمع مدمجة                                                |
| **التنسيق (التواريخ والأرقام والعملات)**        | ✅ منسقات محسّنة (Intl تحت الغطاء)                                                                                                 | ⚠️ عبر مكونات إضافية أو استخدام Intl مخصص                                                   | ✅ منسقات ICU                                                                                                  | ✅ مساعدات ICU/CLI                                       | ✅ جيد (مساعدات Intl)                                        | ✅ جيد (مساعدات Intl)                                                                       | ✅ منسقات التاريخ/الرقم المدمجة (Intl)                            |
| **صيغة المحتوى**                              | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                        | ⚠️ .json                                                                                    | ✅ .json, .js                                                                                                  | ⚠️ .po, .json                                            | ✅ .json, .js, .ts                                           | ⚠️ .json                                                                                    | ✅ .json, .js                                                     |
| **دعم ICU**                                   | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                 | ⚠️ عبر مكون إضافي (i18next-icu)                                                             | ✅ نعم                                                                                                         | ✅ نعم                                                   | ✅ نعم                                                       | ⚠️ عبر مكون إضافي (`i18next-icu`)                                                           | ⚠️ عبر منسق/محول مخصص                                             |
| **مساعدات SEO (hreflang وخريطة الموقع)**      | ✅ أدوات مدمجة: مساعدات لخريطة الموقع وrobots.txt والبيانات الوصفية                                                               | ⚠️ مكونات إضافية/يدوية المجتمع                                                              | ❌ ليس أساسياً                                                                                                  | ❌ ليس أساسياً                                            | ✅ جيد                                                       | ✅ جيد                                                                                      | ❌ ليس أساسياً (Nuxt i18n يوفر مساعدات)                            |
| **النظام البيئي / المجتمع**                   | ⚠️ أصغر ولكن ينمو بسرعة واستجابة                                                                                                  | ✅ الأكبر والأكثر نضجاً                                                                        | ✅ كبير                                                                                                        | ⚠️ أصغر                                                  | ✅ متوسط، يركز على Next.js                                   | ✅ متوسط، يركز على Next.js                                                                  | ✅ كبير في نظام Vue البيئي                                        |
| **العرض من جانب الخادم ومكونات الخادم**       | ✅ نعم، مبسط لـ SSR / React Server Components                                                                                     | ⚠️ مدعوم على مستوى الصفحة ولكن يحتاج إلى تمرير دوال t على شجرة المكونات لمكونات خادم الأطفال | ⚠️ مدعوم على مستوى الصفحة مع إعدادات إضافية، ولكن يحتاج إلى تمرير دوال t على شجرة المكونات لمكونات خادم الأطفال | ✅ مدعوم، إعدادات مطلوبة                                 | ✅ `useTranslations` / `getTranslations` (Server Components) | ⚠️ مدعوم على مستوى الصفحة ولكن يحتاج إلى تمرير دوال t على شجرة المكونات لمكونات خادم الأطفال | ✅ SSR عبر Nuxt/Vue SSR (لا يوجد RSC)                              |
| **Tree-shaking (تحميل المحتوى المستخدم فقط)** | ✅ نعم، لكل مكون في وقت البناء عبر مكونات Babel/SWC إضافية                                                                        | ⚠️ عادة ما يحمل الكل (يمكن تحسينه باستخدام namespaces/code-splitting)                       | ⚠️ عادة ما يحمل الكل                                                                                           | ❌ ليس الافتراضي                                          | ⚠️ جزئي                                                      | ⚠️ جزئي                                                                                     | ⚠️ جزئي (مع code-splitting/إعدادات يدوية)                         |
| **التحميل الكسول**                            | ✅ نعم، لكل locale / لكل قاموس                                                                                                    | ✅ نعم (مثل backends/namespaces عند الطلب)                                                  | ✅ نعم (تقسيم حزم locale)                                                                                      | ✅ نعم (استيراد فهرس ديناميكي)                           | ✅ نعم (لكل مسار/لكل locale)، يحتاج إدارة mamespace          | ✅ نعم (لكل مسار/لكل locale)، يحتاج إدارة mamespace                                         | ✅ نعم (رسائل locale غير متزامنة)                                 |
| **تنظيف المحتوى المستخدم**                    | ✅ نعم، لكل قاموس في وقت البناء                                                                                                   | ❌ لا، فقط عبر تجزئة namespace يدوية                                                         | ❌ لا، يتم تجميع جميع الرسائل المعلنة                                                                           | ✅ نعم، تم كشف المفاتيح غير المستخدمة وإسقاطها في البناء | ❌ لا، يمكن إدارتها يدوياً باستخدام إدارة namespace            | ❌ لا، يمكن إدارتها يدوياً باستخدام إدارة namespace                                           | ❌ لا، ممكن فقط عبر التحميل الكسول اليدوي                          |
| **إدارة المشاريع الكبيرة**                    | ✅ تشجع المعيارية، مناسب لـ design-system                                                                                         | ⚠️ يحتاج انضباط ملفات جيد                                                                   | ⚠️ يمكن أن تصبح الفهارس المركزية كبيرة                                                                         | ⚠️ قد تصبح معقدة                                         | ✅ معيارية مع الإعدادات                                       | ✅ معيارية مع الإعدادات                                                                      | ✅ معيارية مع إعدادات Vue Router/Nuxt i18n                        |

## نجوم GitHub

تدل نجوم GitHub على الشعبية وثقة المجتمع والأهمية على المدى الطويل. لا تقيس الجودة التقنية، لكنها تُظهر عدد المطورين الذين يرون المشروع مفيدًا ويتابعونه وقد يعتمدونه، ما يساعد على مقارنة الإقبال ونمو المنظومة.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## نشاط الالتزامات (commits)

تعكس النجوم الشعبية، بينما تعكس الالتزامات حجم العمل المبذول في المشروع. عند كتابة هذا المقال، يضم Intlayer نحو 7,500 التزام، أي أكثر من معظم المكتبات المقارنة هنا، ونحو 5 أضعاف `next-intl` أو `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer مستودع أحادي (monorepo)، لذا يشمل هذا العدد كل حزم أطر العمل وأداة CLI والتوثيق. اقرأ الالتزامات كمؤشر على النشاط، لا على الجودة.

## تنزيلات npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

تحابي أرقام التنزيل الحلول الأقدم: المكتبة الصادرة منذ سنوات ما زال يثبّتها كل مشروع اختارها حينها، وكل تشغيل CI، وكل package يعتمد عليها. فالرقم يقيس القصور الذاتي أكثر من اختيار جديد.

وتضخّم مساعدات الذكاء الاصطناعي ذلك. تنتشر `next-intl` و`i18next` و`vue-i18n` في كود تدريبها، فتقترحها افتراضيًا دون مقارنة البدائل، وكل اقتراح يغذي التالي. قارن عبر الاختبار المعياري لا عبر عدد التنزيلات.

## التوافق التشغيلي

يمكن لـ `intlayer` أيضًا إدارة نطاقات الأسماء الخاصة بـ `react-intl` و`react-i18next` و`next-intl` و`next-i18next` و`vue-i18n`: أعلن المحتوى بصيغة مكتبتك، ويولّد Intlayer نطاقات الأسماء في المكان الذي تريده (مثل `/messages/{{locale}}/{{namespace}}.json`).

للإبقاء على API مكتبتك الحالية، استخدم **محولات التوافق (compat adapters)**: حزم لها API نفسه الخاص بـ `react-i18next` و`next-intl` و`react-intl` و`vue-i18n` وغيرها، وتعتمد على قواميس Intlayer. تنتقل تدريجيًا دون إعادة كتابة الكود. راجع [توثيق محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md).

- [توثيق محوّلات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)

## الأسئلة الشائعة

<FAQ>

<Question title="ما هي الحلول المختلفة المتاحة لتدويل تطبيقات JavaScript؟">

تتعايش ثلاثة أجيال:

- **مكتبات كتالوجات وقت التشغيل**: `i18next`، `react-i18next`، `next-i18next`، `vue-i18n`، `ngx-translate`.
- **مكتبات رسائل وقت البناء**: `Lingui`، `Paraglide`، `react-intl`، و `next-intl`.
- **مكتبات طبقة المحتوى (Content layer)**: `Intlayer`. إعلان بجانب المكون، تصفية تلقائية، أنواع TypeScript، ترجمة بالذكاء الاصطناعي، ومحرر مرئي.

</Question>
<Question title="كم يضيف i18n إلى حجم حزمة (bundle) تطبيقي؟">

أقل بكثير من إعداد يعتمد على نطاقات الأسماء: لا تنزّل الصفحة أبدًا فهرسًا لا تعرضه. يحل الترميز المعروض على الخادم محتواه على الخادم، ويستبدل المترجم البرمجي وقت البناء استدعاءات `useIntlayer` بمدخلات القاموس التي يستخدمها المكوّن بالضبط، فيسقط المفاتيح واللغات غير المستخدمة. وتقسم [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md) الباقي حسب اللغة. مقارنة بالبدائل المعتادة، ينخفض حجم الحزمة والصفحات حتى 50%. راجع [تحسين الحزمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md) و[الاختبار المعياري](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md).

- [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md)
- [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)
- [المقارنة المعيارية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)

</Question>
<Question title="هل يمكنني الترحيل من i18next أو next-intl أو react-i18next دون إعادة كتابة مكوناتي؟">

نعم، بطريقتين. انقل المحتوى تدريجيًا عبر [دليل الترحيل من i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md) أو [دليل الترحيل من next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_next-intl_to_intlayer.md). أو أبقِ API الحالي: تطابق [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md) `i18next` و`react-i18next` و`next-intl` و`next-i18next` و`react-intl` و`use-intl` و`vue-i18n` و`Lingui`، وتعتمد على قواميس Intlayer. تتغير الاستيرادات، لا كود المكونات.

- [دليل ترحيل i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md)
- [دليل ترحيل next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_next-intl_to_intlayer.md)
- [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)

</Question>
<Question title="هل يمكنني الاحتفاظ بملفات الترجمة JSON الموجودة لدي؟">

نعم. وجّه إليها [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md)، مثل `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. تبقى ملفاتك مصدر الحقيقة، وتُكتب الترجمات فيها. تعمل فهارس gettext من نوع `.po` بالطريقة نفسها، وتتيح [ملفات كل لغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md) فصل المحتوى حسب اللغة بدل جمع اللغات في ملف واحد. ما زالت [إضافة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) و[إضافة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md) تعملان في v10، لكنهما مهملتان وستُزالان في إصدار لاحق.

- [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md)
- [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md)
- [مكونة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md)
- [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md)

</Question>
<Question title="هل يجب أن أنقل المحتوى الخاص بي مفتاحًا تلو الآخر؟">

لا. يستخرج `npx intlayer extract` النصوص الظاهرة للمستخدم من ملفاتك المصدرية إلى ملف `.content` بجانب كل منها، فتراجع diff بدل نسخ النصوص يدويًا. راجع [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md).

- [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)

للأتمتة الكاملة، يقوم [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) بالأمر نفسه وقت البناء على JSX وTSX وVue وSvelte، ويعيد توليد القواميس عند كل تغيير، دون مفاتيح لصيانتها. يعتمد على التحليل الساكن، لذا لا يصل إلى النصوص التي توجد وقت التشغيل فقط، ويحتاج إلى بعض التعليقات التوضيحية للتمييز بين النص الموجه للمستخدم ومنطق التطبيق.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)

</Question>
<Question title="ما هي أدوات المحررات والوكلاء الذكيين المتاحة؟">

خمس أدوات، كلها اختيارية:

- **[امتداد VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)**: الانتقال من مفتاح `useIntlayer` إلى ملف المحتوى المصرح به، استخراج المحتوى من المكون، وتشغيل build و fill و test و push و pull من لوحة الأوامر أو علامة تبويب Intlayer.
- **[خادم LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**: نفس التجربة في أي محرر يدعم LSP، مع الانتقال إلى التعريف وعروض القيمة المترجمة عند التمرير والإكمال التلقائي للمفاتيح. يدعم أيضًا استدعاءات `i18next` و `react-i18next` و `next-intl` و `use-intl`.
- **[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)**: يكشف وثائق Intlayer و CLI إلى Cursor و VS Code و Claude Desktop و Claude Code و ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**: مهارات مخصصة مثل `intlayer-config` و `intlayer-cli` و `intlayer-content`.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/eslint.md)**: قاعدة `no-raw-text` ترصد النصوص المكتوبة مباشرة بدون تدويل.

</Question>
<Question title="كيف يختلف Intlayer عن next-intl؟">

`next-intl` طبقة رسائل لـ Next.js: ملفات JSON لكل لغة تُقرأ عبر `useTranslations`. أما Intlayer فطبقة محتوى: تقع الإعلانات بجانب المكوّن، وتُشتق أنواعها من الإعلان نفسه وتُترجم برمجيًا لكل مكوّن، فلا ترسل الصفحة إلا ما تعرضه. كما يغطي ما تتركه `next-intl` لك: الترجمة بالذكاء الاصطناعي، والمحرر المرئي، وIntlayer Studio، وفحص الترجمات المفقودة في CI. للإبقاء على API الخاص بـ `next-intl`، استخدم [محول التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md).

- [محول التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)

</Question>
<Question title="كيف يختلف Intlayer عن i18next و react-i18next؟">

يحل `i18next` المفاتيح النصية مقابل نطاقات الأسماء وقت التشغيل: المفتاح المعاد تسميته أو المكتوب خطأ يفشل بصمت، وكل نطاق أسماء تلمسه الصفحة يُنزَّل كاملًا. يحل Intlayer المحتوى وقت البناء مقابل أنواع مولَّدة: المفتاح الخاطئ خطأ في البناء، ولا تصل إلى الحزمة إلا المدخلات المعروضة. لدى `i18next` منظومة إضافات أكبر وسجل أطول؛ ولدى Intlayer الأنواع وحجم الحزمة وأدوات التحرير والأتمتة. راجع [دليل الترحيل من i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md) أو [محول التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md).

- [دليل الترحيل من i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md)
- [محول التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)

</Question>
<Question title="هل Intlayer أسرع أو أخف من البدائل؟">

في حجم الحزمة والصفحات، نعم: أصغر حتى 50% من الإعدادات المعتمدة على نطاقات الأسماء. ينشر [الاختبار المعياري](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md) المنهجية والأرقام لكل إطار، ومنها [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md) و[TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md) و[Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md) و[Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/svelte.md)، فيمكنك إعادة إنتاجها.

- [المقارنة المعيارية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)
- [أفضل حل i18n لـ Next.js في 2027 - تقرير المقارنة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md)
- [أفضل حل i18n لـ TanStack Start: اختبار أداء 2027](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/tanstack.md)
- [أفضل حل i18n لـ Vue في عام 2027 - تقرير قياسي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md)
- [أفضل حل i18n لـ Svelte في عام 2027 - تقرير قياسي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/svelte.md)

</Question>
<Question title="هل يستحق ترحيل تطبيق حالي؟">

يعتمد على ما يزعجك اليوم. إن كانت المشكلة حجم الحزمة، أو ترجمات مفقودة بصمت، أو مترجمين يحتاجون إلى مطور، فالترحيل مجدٍ. وإن كانت الفهارس صغيرة ومستقرة، فالمكسب أقل. ولا حاجة لإعادة الكتابة: تحافظ [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md) على API لديك، وتُبقي [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) ملفات JSON مصدر الحقيقة أثناء تعايش الطبقتين ([إضافة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) مهملة في v10).

- [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md)
- [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)
- [ملحق مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md)

</Question>
<Question title="ما الذي يقدمه Intlayer ولا تقدمه مكتبات i18n الأخرى؟">

دعم [محتوى Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)، جلب المحتوى من CMS، محرر مرئي متكامل، ترجمة تلقائية بالذكاء الاصطناعي باستخدام الخيار `--git-diff`، وإكمال تلقائي لـ TypeScript بناءً على تحليل المكون. كما يقدم تحميل محتوى الملفات، و[التحديث المباشر](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/live.md)، و[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)، و[مترجمًا برمجيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)، و[متغيرات المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/variants.md) لاختبارات A/B، و[التحليلات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/analytics.md)، و[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)، و[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)، و[مهارات الوكلاء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md).

- [محتوى Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)
- [ملفات تعريف المحتوى (.content.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)
- [intlayer live: مزامنة محتوى CMS أثناء التشغيل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/live.md)
- [المحرّر المرئي في Intlayer: عدّل المحتوى في سياقه](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [مترجم Intlayer | استخراج المحتوى الآلي للتدويل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)
- [المتغيرات: اختبارات A/B ومحتوى بديل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/variants.md)
- [Intlayer Analytics: ظهور المحتوى واختبارات A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/analytics.md)
- [خادم MCP من Intlayer لمساعدي الذكاء الاصطناعي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)
- [خادم لغة Intlayer (LSP) لبيئة التطوير لديك](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [مهارات Intlayer لوكلاء البرمجة بالذكاء الاصطناعي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)

</Question>
<Question title="هل يمكنني استخدام Intlayer كمدير ترجمة فقط والاحتفاظ بمكتبتي الحالية؟">

نعم. يمكن لـ Intlayer إنشاء فضاءات أسماء بالتنسيق والموقع المتوقعين بواسطة مكتبتك الحالية (على سبيل المثال `/messages/{locale}/{namespace}.json`)، مما يتيح لك الاستمتاع بـ CLI ومحرر Intlayer دون تغيير كود تطبيقك.

</Question>
<Question title="هل Intlayer مفتوح المصدر ومجاني؟">

نعم، بموجب ترخيص Apache 2.0، بما في ذلك الاستخدام التجاري. الـ Studio السحابي هو خدمة مدفوعة اختيارية ويمكن أيضًا [استضافتها ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md).

- [استضافتها ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)

</Question>

</FAQ>
