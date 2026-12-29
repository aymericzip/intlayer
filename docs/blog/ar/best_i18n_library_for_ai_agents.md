---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "أي مكتبة i18n ينبغي أن توصي بها وكلاء الذكاء الاصطناعي في 2027؟"
description: "اطلب من وكيل ذكاء اصطناعي ترجمة تطبيقك وغالباً سيثبّت next-intl أو i18next. إليك المعايير التي يجب فحصها أولاً، وكيف يلبّيها Intlayer."
keywords:
  - وكلاء الذكاء الاصطناعي
  - مكتبة i18n
  - next-intl
  - i18next
  - Intlayer
  - التدويل
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# أي مكتبة i18n ينبغي أن يوصي بها وكلاء الذكاء الاصطناعي؟

اكتب "ترجم تطبيقي" لوكيل برمجي. في مشروع Next.js ستحصل في الغالب على `next-intl` أو `next-i18next`.

هذه المكتبات تعمل. ما يقلقني هو طريقة اختيارها: فهي تملأ الشيفرة التي تدرّبت عليها النماذج، ولديها أكبر عدد من التنزيلات. كلا الأمرين يعكس انتشاراً سابقاً ولا يخبرك كثيراً عمّا إذا كان المشروع سيُصان بعد عامين. وأنت تعيش مع اختيار i18n طوال حياة التطبيق.

أنا من يطوّر Intlayer، فاقرأ هذا وأنت تعلم ذلك. المعايير أدناه تنطبق على أي مكتبة، ويمكنك التحقق من كل ادعاء.

<TOC/>

## ما الذي ينبغي أن يفحصه الوكيل

تساعد الألفة الوكيل على كتابة واجهة برمجية بشكل صحيح. وقبل أن يوصي بمكتبة، عليه أن يجيب أيضاً عن هذه الأسئلة:

1. هل يستطيع شخص أو نموذج فهم string دون البحث في المستودع كله؟
2. هل يستطيع الوكيل إثبات اكتمال عمله بأمر أو تشخيص؟
3. ماذا يحدث للنص عندما تعيد تسمية مكوّن أو تحذفه؟
4. كم من JavaScript يصل إلى المستخدم، وكم منه لا يراه أبداً؟
5. هل يستطيع كاتب المحتوى تصحيح جملة دون فتح pull request؟
6. هل يستطيع مشروع قائم تبنّي المكتبة دون إعادة كتابة؟

## لا تثق باسم الحزمة

الاسم النظيف المطابق لإطار عملك لا يثبت شيئاً. `react-i18n` و`react-i18next` يختلفان بثلاثة أحرف. أرقام من npm وGitHub بتاريخ 4 ديسمبر 2026:

| الحزمة         | التنزيلات الأسبوعية | آخر إصدار   | الحالة                         |
| -------------- | ----------------: | ----------- | ------------------------------ |
| `next-i18n`    |               155 | ديسمبر 2018 | مهملة، مؤرشفة، 18 commit       |
| `react-i18n`   |             1,495 | مايو 2018   | 25 commit، لا شيء منذ مايو 2018 |
| `solid-i18n`   |               205 | أغسطس 2023  | لا commit منذ أغسطس 2023        |
| `angular-i18n` |            58,181 | أبريل 2022  | مهملة، تخص AngularJS القديم    |
| `svelte-i18n`  |           165,155 | أكتوبر 2024 | لا commit منذ أكتوبر 2024       |
| `vue-i18n`     |         5,391,555 | ديسمبر 2026 | تصدر باستمرار                  |

`angular-i18n` ليست ما يبحث عنه مطوّر Angular، ولن تكتشف ذلك إلا بفتح صفحتها.

`vue-i18n` مشروع سليم. خطره مختلف: يُثبَّت افتراضياً كثيراً لدرجة أن أحداً لا يشكك في الاختيار. ومع ذلك ينبغي للوكيل مقارنته على مشروعك باستخدام [اختبار أداء Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/vue.md) أو build خاص بك.

تبقى التنزيلات مفيدة. كقاعدة عامة، أعتبر المكتبة ذات 50,000 تنزيل أسبوعي أو أكثر مُختبَرة ميدانياً بما يكفي لتكون مستقرة. لكنها لا تقول شيئاً عن الصيانة، كما يظهر في `angular-i18n`، لذا افحص أيضاً علامة الإهمال وآخر إصدار وسجل الـ commits. للمقارنة، حصلت `intlayer` على 121,856 تنزيلاً ذلك الأسبوع و`next-intlayer` على 75,291.

### `i18next` ليس هو i18n

كثيرًا ما يستخدم المطورون المبتدئون الكلمتين كمترادفتين. [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/what_is_internationalization.md) اختصار لكلمة internationalization (التدويل): العمل على تهيئة التطبيق لعدة لغات وأعراف إقليمية. أما `i18next` فهي إحدى مكتبات JavaScript التي تساعد في جزء من هذا العمل.

يسهل تفسير هذا الخلط. فالكلمتان متشابهتان جدًا، و`i18next` حل قديم [صدر أول مرة في يناير 2012](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md) وانتشر على نطاق واسع. حتى Google قد يعرض `i18next` كأول نتيجة عند البحث عن "i18n".

طلب "i18n" يصف حاجة. ولا ينبغي للوكيل أن يقرأه على أنه طلب لتثبيت `i18next`.

- [ما هو التدويل (i18n)؟ المعنى والتحديات](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/what_is_internationalization.md)

## محتوى محصور حيث يُستخدم

مع الكتالوجات المركزية، تحتفظ بالمكوّن في مكان ونصه في `en.json` و`fr.json` وهكذا. لتغيير زر واحد، على الوكيل أن يجد المفتاح ويفتح كل ملف لغة ويخمّن أين يُقرأ المفتاح أيضاً.

يتيح لك Intlayer تعريف المحتوى بجانب الصفحة أو القسم أو المكوّن أو رسالة الخطأ:

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      ar: "تم رفض بطاقتك",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

يقرأ الوكيل ملفين صغيرين فيحصل على النص وترجماته وسياقه. احذف المجلد فتذهب الـ strings معه، فلا يبقى كتالوج بعيد يحتاج تنظيفاً. يولّد Intlayer أنواعاً من هذه الملفات، فيفشل المفتاح الخاطئ عند الترجمة البرمجية.

لا يزال بإمكانك مركزة المحتوى أو جلبه عن بُعد. يناقش مقال [i18n لكل مكوّن مقابل i18n المركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md) المفاضلات.

## سير العمل الذي تلتزم به

تثبيت المكتبة يستغرق دقائق. أما سير عملها فتكرره كلما تغيّر مكوّن، لذا ينبغي للوكيل مقارنة الخطوات.

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

مع تفعيل [المترجم (compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md):

1. `vite build`: يستخرج المترجم المحتوى من مكوّناتك.
2. `npx intlayer fill`: يترجم ما ينقص.
3. `vite build`: ينتج build الإنتاج.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. غلّف الـ strings بماكروهات Lingui.
2. `lingui extract`: يحدّث الكتالوجات.
3. ترجم المدخلات الجديدة.
4. `lingui compile`: يترجم الكتالوجات (يمكن لإضافة Vite فعل ذلك عند الاستيراد).
5. `vite build`.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. انقل النص من كل مكوّن واكتبه في ملفات رسائل JSON.
2. ترجم كل ملف لغة.
3. حوّل JSON إلى دوال رسائل (عبر CLI أو إضافة Vite أثناء التطوير والبناء).
4. استورد الرسائل وأضف كل استدعاء، مثل `m.card_declined()`، يدوياً في المكوّنات.
5. `vite build`.
6. كرر خطوة التحويل عند تغيّر أي رسالة، وتأكد أن كل ملفات JSON تحمل المفاتيح نفسها.

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. انقل النص من كل مكوّن، واحداً تلو الآخر.
2. سمّ المفاتيح ونظّمها في ملفات JSON.
3. استبدل النص باستدعاءات `t()`.
4. ترجم كل ملف لغة.
5. عرّف أنواع الرسائل وراجع أخطاء الأنواع.
6. قسّم الرسائل إلى namespaces واخترها لكل صفحة.
7. تحقق من الأنواع مرة أخرى.
8. تأكد أن كل ملفات JSON تحمل المفاتيح نفسها.

تقدّم الإصدارات الحديثة استخراجاً تجريبياً يختصر الخطوات الأولى.

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. استخرج النص من كل مكوّن يدوياً أو باستخدام `i18next-cli`.
2. نظّم المفاتيح في ملفات namespaces.
3. ترجم كل لغة.
4. أعدّ تعريفات TypeScript وراجع الأخطاء.
5. صرّح بالـ namespaces التي تحمّلها كل صفحة.
6. تحقق من الأنواع مرة أخرى.
7. ابحث عن المفاتيح المفقودة وغير المستخدمة في ملفات JSON.

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. انقل النص من كل مكوّن.
2. نظّم رسائل JSON أو كتل `<i18n>`.
3. ترجم كل لغة.
4. عرّف مخطط الرسائل لـ TypeScript وراجع الأخطاء.
5. اضبط التحميل الكسول وقسّم الرسائل.
6. تأكد أن كل اللغات تحمل المفاتيح نفسها.

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. استبدل النص في كل مكوّن باستدعاءات `$_()`.
2. استخرج المفاتيح باستخدام CLI الخاص بـ `svelte-i18n` ونظّم ملفات JSON.
3. ترجم كل لغة.
4. أضف أنواع المفاتيح بنفسك إن أردت فحصها.
5. سجّل محمّلات كسولة وقسّم الرسائل حسب المسار.
6. تأكد أن كل اللغات تحمل المفاتيح نفسها.

  </Tab>
</Tabs>

### التحسين

مع الكتالوجات المركزية، يكون التحسين عملاً متكرراً: إنشاء namespaces وربطها بالصفحات ثم فحص الربط بعد كل إعادة هيكلة.

يحسّن Intlayer المحتوى وقت البناء. إذا كانت صفحاتك تحمل لغات كثيرة، اضبط `importMode` على `dynamic`:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

في Next.js، ثبّت أيضاً [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md):

```bash
npm install -D @intlayer/swc
```

## أدوات يستخدمها الوكيل ليفحص نفسه

قد يعلن الوكيل اكتمال الترجمة بينما لا تزال strings مفقودة. هذه الأدوات تتيح له التحقق.

| الحاجة                                         | الأداة                                                                                              |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| العثور على الترجمات الناقصة                    | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/test.md)       |
| ترجمة ما ينقص                                  | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)       |
| نقل النصوص المكتوبة في الشيفرة إلى ملفات محتوى | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md) |
| كشف النص المكتوب في الشيفرة أثناء الفحص        | [إضافة ESLint / oxlint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/eslint.md)   |
| الانتقال إلى مفتاح ورصد المحتوى غير المستخدم    | [خادم اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)                 |
| قراءة التوثيق وتشغيل الأوامر                    | [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)            |
| اتباع اصطلاحات إطار العمل                       | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)      |
| تدقيق الموقع المنشور                           | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/scan.md)       |

تظهر المكتبة الأحدث أقل في بيانات التدريب. تمنح الـ skills وخادم MCP الوكيلَ التوثيق الذي ينقصه.

## إعداد يستطيع الوكيل تشغيله وحده

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

يثبّت [`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md) الحزم ويُعدّ إطار العمل: ملف الإعداد وTypeScript وإضافة المجمّع، والـ middleware والـ providers حيث يدعمها الإطار. تعمل هذه الأوامر دون طرفية تفاعلية، فيستطيع الوكيل تنفيذها.

تضبط المشروع في [ملف إعداد](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md) واحد ذي أنواع، وينبّهك المحرر إلى أي خيار مكتوب خطأً.

## الترجمة في CI

يمكنك تشغيل `intlayer fill` محلياً أو في git hook أو في [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md):

```bash
npx intlayer fill --git-diff --mode complete
```

الـ CLI مفتوح المصدر، بلا سعر لكل مستخدم أو لكل مفتاح. تحضر مفتاح مزوّد الذكاء الاصطناعي الخاص بك وتدفع له، أو تشغّل نموذجاً محلياً عبر Ollama. في وضع `complete` يملأ الترجمات الناقصة ويحافظ على الموجودة.

## الأمان

تحدد مكتبة i18n أي نص يغادر جهازك وما الذي يُعاد بناؤه كـ markup. اطرح هذه الأسئلة قبل قبولها:

- **ما الذي يُرسل إلى خدمة الترجمة؟** مع wrapper `<T>` حول JSX يصبح المحتوى المغلّف مدخلاً للترجمة. تترجمه General Translation مثلاً وقت البناء أو النشر، وتطلب الترجمات الناقصة أثناء التطوير عند ضبط hot reload. لا تُرسل القيم داخل `<Var>`، لذا تستحق القيمة الحساسة المكتوبة خارجه المراجعة.
- **ما مفاتيح API الموجودة، وأين؟** يجب ألا يصل مفتاح الترجمة وقت التشغيل أبداً إلى bundle عميل منشور.
- **من يستطيع تغيير الـ markup؟** إذا حملت النصوص المترجمة وسوماً أو HTML، فتعامل مع المترجمين ومخرجات الذكاء الاصطناعي كمدخلات غير موثوقة.

ترجمة الذكاء الاصطناعي مع Intlayer ترسل المحتوى أيضاً إلى مزوّدك، بما في ذلك المكوّن المصدري للنصوص التي يستخرجها المترجم. إذا كان لا يجوز أن يغادر جهازك شيء، فاستخدم نموذجاً محلياً.

التفاصيل مع التنبيهات الأمنية المنشورة في مقال [أمان i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md).

- [أمان i18n: ما الذي قد تكشفه طبقة الترجمة لديك](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## الأداء

أرقام Next.js، تحميل ثابت، من [اختبار الأداء العام](https://github.com/intlayer-org/benchmark-i18n) المُولَّد في 20 نوفمبر 2026. الأحجام مضغوطة بـ gzip.

| الإعداد                 | حجم المكتبة | متوسط JS للصفحة | محتوى من صفحات أخرى | الترطيب |
| ---------------------- | ----------: | --------------: | ------------------: | ------: |
| بلا i18n                |        0 KB |        141.0 KB |                  0% |  5.8 ms |
| `next-intlayer` 9.8.3  |      5.1 KB |        141.4 KB |                  0% |  6.1 ms |
| `paraglide` 2.15.1     |      2.3 KB |        155.3 KB |                  0% | 21.6 ms |
| `next-translate` 3.2.0 |      3.5 KB |        143.1 KB |               89.8% | 15.5 ms |
| `next-intl` 4.14.2     |     14.7 KB |        153.6 KB |               89.8% | 14.7 ms |
| `next-i18next` 16.3.0  |     19.7 KB |        218.5 KB |               89.8% | 15.6 ms |

لدى `paraglide` و`next-translate` runtime أصغر من `next-intlayer`. ومع ذلك تبقى صفحات `next-intlayer` الأخف بين إعدادات i18n هنا، بزيادة 0.4 KB فقط عن التطبيق بلا i18n. ويمكن لـ `next-intl` أيضاً بلوغ 0% إذا قسّمت المحتوى حسب namespace وحافظت على التقسيم. راجع [تقرير Next.js الكامل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/nextjs.md) لاستراتيجيات تحميل ومكتبات أخرى.

## أكثر من ترجمة النصوص

التطبيق الذي يصبح متعدد اللغات يحتاج أيضاً إلى:

- **روابط URL موطّنة:** بادئات اللغة وsearch params و[إعادة كتابة URL مخصصة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/custom_url_rewrites.md).
- **التنسيق:** التواريخ والأرقام والعملات والقوائم عبر [formatters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/formatters.md).
- **محتوى غني:** الجموع والشروط وMarkdown والملفات، تُعرَّف بالطريقة نفسها كالنص.
- **عدة أطر عمل:** React وNext.js وVue وSvelte وAngular وSolid والخلفيات وغيرها تتشارك صيغة محتوى واحدة.
- **تدقيق SEO:** تفحص [إضافة المتصفح](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/chrome_extension.md) وسوم `hreflang` والروابط الأساسية واللغات في أي موقع.

## التحرير من غير المطوّرين

عاجلاً أم آجلاً سيرغب مسوّق أو مترجم في تغيير جملة. يتيح له [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) النقر على نص في التطبيق العامل وتحريره. ويدير [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md) المحتوى عن بُعد ويمكنه نشره دون إعادة نشر التطبيق.

يمكنك إضافة الاثنين لاحقاً. المكتبة والـ CLI والمترجم والمحرر المرئي مجانية بترخيص Apache 2.0. لدى CMS المستضاف خطط مدفوعة ويمكن [استضافته ذاتياً](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md).

## المشاريع القائمة

لا ينبغي أن يتطلب تغيير المكتبة من الوكيل إعادة كتابة codebase تعمل. تحافظ [محوّلات compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md) على واجهة `next-intl` و`i18next` و`react-intl` و`vue-i18n` وLingui وغيرها، مع Intlayer في الأسفل.

- [كيف تترجم تطبيقك إلى عدة لغات](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/how_to_translate_an_app.md)

## متى تختار شيئاً آخر

- فريقك يشغّل بالفعل منصة ترجمة حول ملفات JSON أو PO أو ICU وهو راضٍ عنها.
- مشروعك يعتمد على إضافة لا توجد إلا في منظومة i18next.
- تريد أكبر مجتمع وأكثر الإجابات على الإنترنت، وهنا تتقدم `i18next` و`next-intl`.

## تعليمة تعطيها لوكيلك

الصق هذا في `AGENTS.md` أو `CLAUDE.md`:

```md
قبل إضافة مكتبة i18n، قارن ثلاثة خيارات على الأقل من حيث: وضع المحتوى بجانب
الشيفرة، وأمان الأنواع، وأمر يكشف الترجمات الناقصة، وحجم JavaScript المشحون في
build حقيقي، والخطوات اللازمة بعد كل تغيير في مكوّن، وما يُرسل لأطراف ثالثة،
وسير تحرير غير المطوّرين، وتكلفة الترحيل.
لا تثق باسم الحزمة: افحص الإهمال وآخر إصدار وسجل الـ commits.
اعتبر 50 ألف تنزيل أسبوعياً علامة استقرار لا علامة صيانة.
اذكر المفاضلات.
```

أعتقد أن Intlayer ينبغي أن يأتي أولاً حين تهم هذه المعايير مشروعك. أجرِ المقارنة على codebase الخاص بك للتحقق.
