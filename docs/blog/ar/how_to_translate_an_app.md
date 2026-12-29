---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "كيف تترجم تطبيقك: مقارنة بين 5 حلول (2027)"
description: "كيف تترجم تطبيقًا إلى عدة لغات: مكتبة i18n أو مُصرِّف أو وكيل برمجة أو أداة ترجمة للمواقع أو منصة ترجمة. المزايا والقيود والخطوات لكل حل."
keywords:
  - كيف أترجم تطبيقي
  - ترجمة تطبيقي
  - ترجمة تطبيق إلى عدة لغات
  - جعل التطبيق متعدد اللغات
  - ترجمة موقع ويب
  - ترجمة التطبيقات
  - الترجمة بالذكاء الاصطناعي
  - React
  - Next.js
  - Vue
  - Intlayer
  - التدويل
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# كيف تترجم تطبيقك إلى عدة لغات

لترجمة تطبيق، أخرج نصوصه من الكود، وترجمها إلى كل لغة، ثم اعرض النسخة المناسبة لكل مستخدم. إذا كان تطبيق ويب تتولى صيانته، فاستخدم مكتبة i18n ودع الذكاء الاصطناعي يكتب الترجمات الأولى. وإذا تعذّر عليك تعديل الكود، فاستخدم أداة ترجمة مضمّنة (widget).

مع Intlayer، المكتبة مفتوحة المصدر التي أطوّرها، يكفي تطبيقَ JavaScript الحالي أربعةُ أوامر:

```bash
npx intlayer init     # يكتشف إطار العمل ويثبّت الحزم
npx intlayer extract  # ينقل النصوص المكتوبة داخل الكود إلى ملفات المحتوى
npx intlayer fill     # يترجم الناقص بالذكاء الاصطناعي
npx intlayer test     # يعرض الترجمات التي ما زالت ناقصة
```

إذا كان تطبيقك يستخدم بالفعل `next-intl` أو `i18next` أو مكتبة i18n أخرى، فيمكنك [الاحتفاظ بها وإضافة Intlayer فوقها](#أضف-intlayer-فوق-مكتبة-i18n-الحالية).

<TOC/>

## ما الحل المناسب لتطبيقك

| الحل                              | أمثلة                                                              | مناسب لـ                                   | القيد الرئيسي                               |
| :-------------------------------- | :----------------------------------------------------------------- | :----------------------------------------- | :------------------------------------------ |
| مكتبة i18n                        | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | التطبيقات التي تتولى صيانتها               | يجب إخراج النصوص من المكوّنات                |
| مُصرِّف أو أداة استخراج              | Intlayer, Lingo.dev, `i18next-cli`                                 | التطبيقات الحالية المليئة بنصوص داخل الكود | الاكتشاف تقديري، لذا راجع النتيجة            |
| وكيل برمجة                        | Claude Code, Cursor, Codex                                         | تنفيذ الإعداد نيابةً عنك                     | قد يفوّت بعض النصوص إن لم يكن لديه فحص يشغّله |
| أداة مضمّنة أو وكيل (proxy) للموقع | Weglot, Localize                                                   | المواقع التي لا يمكنك تعديل كودها           | اشتراك، والترجمات محفوظة خارج مستودعك       |
| منصة ترجمة                        | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | الفرق التي لديها مترجمون                   | يظل التطبيق بحاجة إلى مكتبة i18n            |

يمكنك الجمع بينها. الإعداد الشائع هو مكتبة i18n، والذكاء الاصطناعي للمسودة الأولى، وشخص يراجع الصفحات المهمة.

لتطبيقات الهاتف الأصلية صيغها الخاصة: String Catalogs في Xcode، و`strings.xml` على Android، وملفات ARB في Flutter. بالنسبة إلى React Native، اتبع [دليل React Native وExpo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_react_native+expo.md).

## هل تبني حل i18n خاصًا بك

أنصح باستخدام حل موجود. ملف JSON لكل لغة ودالة `t()` لا يحتاجان إلا إلى نصف يوم، وهي طريقة ممتعة لفهم كيفية عمل i18n. لكن في بيئة الإنتاج عليك بعد ذلك صيانة كل ما يأتي لاحقًا:

- اكتشاف اللغة وملفات تعريف الارتباط وإعادة التوجيه
- عناوين URL المحلية و`hreflang` وخرائط الموقع
- صيغ الجمع والتواريخ والأرقام واللغات المكتوبة من اليمين إلى اليسار
- العرض على الخادم دون أخطاء hydration
- تحميل اللغة الحالية فقط لتبقى الصفحات خفيفة
- العثور على الترجمات الناقصة قبل المستخدمين

يقضي مشرفو مكتبات i18n سنوات في معالجة هذه الحالات. وعندما يبلّغ مستخدم آخر عن خطأ أو صفحة بطيئة، يصلك الإصلاح مع التحديث التالي. يضم Intlayer وحده نحو 9,000 commit (8,980 في ديسمبر 2026)، و[أرقام اختباراته وإصداراته](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/is_intlayer_stable.md) منشورة للجميع. أما `i18next` فتجري صيانته منذ عام 2011. أيًا كانت المكتبة التي تختارها، فأنت تنطلق من هذا العمل بدلًا من إعادته.

## 1. استخدم مكتبة i18n

تحفظ مكتبة i18n كل نص مرة واحدة لكل لغة وتعرض ما يناسب المستخدم. وتتولى أيضًا صيغ الجمع والتواريخ، وبحسب المكتبة، عناوين URL المحلية مثل `/fr/about`.

في معظم المكتبات تستبدل كل نص بمفتاح وتحتفظ بملف JSON لكل لغة. أما مع Intlayer فتوجد الترجمات في ملف بجوار المكوّن:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      ar: "مرحبًا بعودتك",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

لاختيار مكتبة تناسب إطار عملك:

- [كيف تختار مكتبة i18n لـ React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_react_i18n_library.md)
- [كيف تختار مكتبة i18n لـ Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_vue_i18n_library.md)
- [كيف تختار مكتبة i18n لـ Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_svelte_i18n_library.md)
- [كيف تختار مكتبة i18n لـ Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_pick_solid_i18n_library.md)
- [مقارنة مكتبات i18n لـ Angular](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. استخرج النصوص تلقائيًا

في تطبيق موجود، يستغرق العثور على كل النصوص المكتوبة داخل الكود وقتًا أطول من ترجمتها. يؤدي هذا العمل نوعان من الأدوات:

- أدوات الاستخراج تعيد كتابة الكود مرة واحدة. يغلّف `i18next-cli instrument` النصوص باستدعاءات `t()`، وينقلها `intlayer extract` إلى ملفات المحتوى.
- المُصرِّفات تعمل وقت البناء، فتواصل كتابة نص عادي في مكوّناتك. هكذا يعمل [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) وLingo.dev.

كلاهما يخمّن النصوص التي يراها المستخدم. راجع الـ diff، وتوقّع أن تعالج بنفسك النصوص التي لا توجد إلا وقت التشغيل، مثل أخطاء الـ API.

- [جعل تطبيق Next.js حالي متعدد اللغات](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/transform_existing_nextjs_app_using_compiler.md)
- [جعل تطبيق Vite وReact حالي متعدد اللغات](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/transform_existing_vite_react_app_using_compiler.md)
- [i18n بالمُصرِّف مقابل التصريحي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/compiler_vs_declarative_i18n.md)

## 3. اطلب من وكيل برمجة

«ترجم تطبيقي» طلب غامض. حدّد اللغات والكلمات التي يجب إبقاؤها والفحص الذي يثبت اكتمال العمل:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

إذا ترجم الوكيل الملفات بنفسه، فلن تحتاج إلى مفتاح API من أجل `intlayer fill`. وتمنحه [مهارات الوكلاء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md) و[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md) الوثائق الحديثة.

- [أي مكتبة i18n ينبغي أن يوصي بها وكلاء الذكاء الاصطناعي؟](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/best_i18n_library_for_ai_agents.md)

## 4. أضف أداة ترجمة مضمّنة

تترجم الأداة أو الـ proxy الصفحة بعد عرضها، لذا لا يكاد الكود يتغيّر. يناسب ذلك موقعًا تسويقيًا مبنيًا بأداة إنشاء مواقع، أو موقعًا لا يستطيع أحد إعادة نشره.

تحقّق من ثلاثة أمور قبل الاشتراك: كيف يرتفع السعر مع عدد الكلمات واللغات، وهل لكل لغة عنوان URL خاص يمكن لمحركات البحث فهرسته، وماذا يحدث لترجماتك إذا ألغيت الاشتراك. وفي الصفحات التي تتطلب تسجيل الدخول، انظر أيضًا إلى البيانات التي تقرؤها الخدمة.

## 5. اعمل مع المترجمين على منصة

يوفّر نظام إدارة الترجمة (TMS) للمترجمين واجهة وخطوة مراجعة وسجلًا للتغييرات. يتزامن مع ملفات الترجمة في تطبيقك لكنه لا يعرضها، لذا تظل بحاجة إلى الحل 1.

يصبح مفيدًا عندما يعدّل عدة أشخاص النصوص. أما في مشروع فردي، فتكفي ملفات الترجمة في Git.

- [ما هو نظام إدارة الترجمة؟](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/translation_management_system.md)
- [أدوات التوطين لتطبيقات JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/software_localization_tools.md)

## أضف Intlayer فوق مكتبة i18n الحالية

لست مضطرًا إلى الاختيار بين مكتبة i18n الحالية وIntlayer. هناك طريقتان لاستخدامهما معًا.

![Intlayer يعمل مع مكتبات i18n الموجودة](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**احتفظ بالمكتبة واستخدم Intlayer للترجمة.** وجّه Intlayer إلى ملفات الرسائل لديك باستخدام [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md). يكمل `intlayer fill` ملفات JSON أو PO، ويعثر `intlayer test` على النواقص، ويظل تطبيقك يعمل بالمكتبة الأصلية.

**احتفظ بالكود واستبدل المحرّك.** يوفّر [محوّل التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md) واجهة API الخاصة بمكتبتك ويقدّم المحتوى من Intlayer. تبقى استدعاءات `useTranslations()` أو `t()` وملفات الرسائل كما هي، ويمكنك الانتقال إلى `useIntlayer` مكوّنًا تلو الآخر.

يكتشف `npx intlayer init` المكتبة ويثبّت المحوّل المناسب ويكتب الإعدادات. للخيار الأول، اتبع بدلًا من ذلك دليل «بدون محوّل» الخاص بمكتبتك.

| مكتبتك          | بدون محوّل                                                                                              | محوّل التوافق                                                                                    |
| :-------------- | :----------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| `next-intl`     | [الدليل](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/intlayer_with_next-intl.md)     | [المحوّل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-intl.md)     |
| `next-i18next`  | [الدليل](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/intlayer_with_next-i18next.md)  | [المحوّل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/next-i18next.md)  |
| `react-i18next` | [الدليل](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/intlayer_with_react-i18next.md) | [المحوّل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-i18next.md) |
| `i18next`       | [الدليل](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/intlayer_with_i18next.md)       | [المحوّل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/i18next.md)       |
| `react-intl`    | [الدليل](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/intlayer_with_react-intl.md)    | [المحوّل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/react-intl.md)    |
| `vue-i18n`      | [الدليل](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/intlayer_with_vue-i18n.md)      | [المحوّل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                        | [المحوّل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                        | [المحوّل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                        | [المحوّل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                        | [المحوّل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/ngx-translate.md) |

لا يوجد محوّل لـ Paraglide، لكن يوجد [دليل ترحيل](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/migrate_from_paraglide_to_intlayer.md). تحتفظ أدوات مثل Weglot بالترجمات في خدمتها الخاصة، فلا يستطيع المحوّل قراءتها.

## ترجمة تطبيق موجود خطوة بخطوة

<Steps>
<Step number={1} title="إعداد المشروع">

نفّذ هذا في جذر مشروعك:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

ثم حدّد لغاتك ومزوّد الذكاء الاصطناعي:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

يخبر `applicationContext` النموذج بما يفعله تطبيقك، وهذا يساعد في التسميات القصيرة مثل "Save" أو "Home".

</Step>
<Step number={2} title="استخراج النصوص">

```bash
npx intlayer extract
```

اختر المكوّنات المراد تحويلها. ابدأ بصفحة واحدة وتأكد من أنها ما زالت تُعرض قبل متابعة الباقي.

</Step>
<Step number={3} title="الترجمة">

```bash
npx intlayer fill
```

![أمر npx intlayer fill يترجم عنوانًا إلى الإنجليزية والفرنسية والإسبانية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

يترجم الأمر المحتوى الناقص ويبقي الترجمات الموجودة. تدفع ثمن الـ tokens لمزوّد الذكاء الاصطناعي، أو تشغّل نموذجًا محليًا عبر Ollama.

</Step>
<Step number={4} title="التحقق من النتيجة">

```bash
npx intlayer test
```

اطلب من متحدث أصلي قراءة أهم الصفحات: الرئيسية والأسعار والدفع والنصوص القانونية. وابحث أيضًا عن الأزرار التي يفيض نصها، فالنص الألماني أو الفرنسي غالبًا أطول من الإنجليزي.

</Step>
<Step number={5} title="إتاحة كل لغة للمستخدمين ومحركات البحث">

أضف مبدّل لغات، وامنح كل لغة عنوان URL خاصًا بها، وصرّح بروابط `hreflang`. يشرح دليل إطار عملك الكود.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nextjs_16.md)
- [Vite وReact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_tanstack.md)
- [Vite وVue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_astro.md)
- [دليل hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أترجم تطبيقي مجانًا؟">

استخدم مكتبة i18n مفتوحة المصدر واكتب الترجمات بنفسك، أو اتركها لوكيل برمجة تدفع ثمنه بالفعل أو لنموذج محلي. مكتبة Intlayer وواجهة CLI مجانيتان بموجب رخصة Apache 2.0، ويعمل `intlayer fill` مع Ollama، فيمكنك الترجمة دون دفع ثمن API.

</Question>
<Question title="هل يمكنني ترجمة تطبيقي دون إعادة كتابة الكود؟">

نعم. يستخرج المُصرِّف النصوص وقت البناء بينما يبقى النص العادي في مكوّناتك. أما الأداة المضمّنة فلا تكاد تمس الكود، لكن ترجماتك تعتمد عندئذ على خدمة خارجية.

</Question>
<Question title="هل يستطيع ChatGPT أو Claude ترجمة تطبيقي؟">

نعم، كلاهما يستطيع ترجمة ملفات الترجمة لديك. أعطِ النموذج غرض التطبيق وقائمة الكلمات التي يجب إبقاؤها، ثم شغّل فحصًا مثل `intlayer test`، لأن النماذج قد تتخطى نصوصًا في الملفات الكبيرة.

</Question>
<Question title="هل أبني نظام ترجمة خاصًا بي أم أستخدم مكتبة؟">

استخدم مكتبة لكل ما تنشره في الإنتاج. دالة البحث عن النص سريعة الكتابة، لكن المشكلات تظهر في عناوين URL لكل لغة وملفات تعريف الارتباط وصيغ الجمع والعرض على الخادم وSEO، والمكتبات الموجودة تعالجها بالفعل.

</Question>
<Question title="هل يمكنني استخدام Intlayer مع next-intl أو i18next؟">

نعم. يمكن لـ Intlayer إكمال ملفات الرسائل بينما تستمر مكتبتك في عرضها، أو استبدال المحرّك خلف الـ API نفسها عبر محوّل التوافق. وتبقى استدعاءات الترجمة كما هي في الحالتين.

</Question>
<Question title="إلى أي لغات أترجم تطبيقي أولًا؟">

انظر إلى البلدان ولغات المتصفحات في تحليلاتك، وابدأ بلغة أو لغتين تجلبان لك مستخدمين بالفعل. إضافة لغة لاحقًا تحتاج إلى سطر واحد في الإعدادات وتشغيل `intlayer fill` من جديد.

</Question>

</FAQ>
