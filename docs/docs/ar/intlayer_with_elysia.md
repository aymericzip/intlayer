---
createdAt: 2026-08-23
updatedAt: 2026-12-23
priority: 9
title: "Elysia i18n - دليل شامل لترجمة تطبيقك"
description: "إعداد Intlayer في Elysia: اكتشاف اللغة لكل طلب عبر الإضافة، وترجمة استجابات API، ومحتوى مُنمَّط على Bun."
keywords:
  - Internationalization
  - Documentation
  - Intlayer
  - Elysia
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - elysia
applicationTemplate: https://github.com/aymericzip/intlayer-elysia-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "استخدام قواعد المحتوى بدلًا من `contentDir` و`compiler.output`"
  - version: 9.4.0
    date: 2026-08-24
    changes: "مواءمة الدليل مع قالب Elysia (كتابة أنواع السياق، إعداد Bun، السكربتات). init Elysia plugin"
author: aymericzip
---

# ترجم موقع Elysia الخلفي الخاص بك باستخدام Intlayer

`elysia-intlayer` هو plugin للتدويل (i18n) لـ Elysia. يقوم بتوطين استجابات backend حسب تفضيلات العميل.

> اطلع على [تنفيذ الحزمة على GitHub](https://github.com/aymericzip/intlayer/tree/main/packages/elysia-intlayer).

## حالات الاستخدام العملية

- **عرض أخطاء Backend بلغة المستخدم**: رسائل الخطأ بلغة المستخدم الأم أسهل فهماً وأقل إحباطاً، خاصة الرسائل الديناميكية المعروضة في toasts أو modals في front-end.
- **استرجاع محتوى متعدد اللغات**: قدّم محتوى قاعدة البيانات بعدة لغات، مثل أوصاف المنتجات والمقالات في موقع تجارة إلكترونية أو CMS.
- **إرسال رسائل بريد إلكترونية متعددة اللغات**: رسائل المعاملات والحملات التسويقية والإشعارات بلغة المستلم تزيد التفاعل والفعالية.
- **إشعارات Push متعددة اللغات**: على الهاتف المحمول، تبدو إشعارات push بلغة المستخدم المفضلة أكثر صلة وأدعى للتصرف، مما يحسن التفاعل والاحتفاظ.
- **الاتصالات الأخرى**: رسائل SMS وتنبيهات النظام وتحديثات الواجهة أوضح بلغة المستخدم.

تدويل backend يحترم الفروق الثقافية ويساعد خدماتك على التوسع في الأسواق العالمية.

## البدء

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-elysia-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

شاهد [قالب التطبيق](https://github.com/aymericzip/intlayer-elysia-template) على GitHub.

### إعداد سريع باستخدام `intlayer init`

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

يكتشف الأمر Elysia ومدير الحزم لديك، ثم:

- يثبّت حزم Intlayer
- ينشئ ملف الإعدادات `intlayer.config.ts`
- يضيف أنواع Intlayer إلى `tsconfig.json` و`.intlayer` إلى `.gitignore`
- يسجّل إضافة Intlayer في ملف الدخول للخادم (`.use(intlayer())`)
- يسجّل إضافات Intlayer الخاصة بالـ lint وPrettier إذا كان مشروعك يستخدم ESLint أو oxlint أو Prettier

مع `--interactive`، يسألك أيضًا عن طريقة تعريف المحتوى، ثم يتيح لك إضافة أدوات اختيارية: الترجمة بالذكاء الاصطناعي، وworkflows لـ GitHub Actions، وskills للوكلاء، وخادم MCP، وإضافة VS Code، ونظام Studio.

> لا يستطيع وكلاء الذكاء الاصطناعي ومهام CI الإجابة عن الأسئلة التفاعلية: شغّل `npx intlayer init` بدون `--interactive`.

يتخطى الأمر ما تم إعداده مسبقًا، لذا يمكنك تشغيله مجددًا بأمان.

- [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md)

إذا شغّلت `init`، فالتثبيت والإعداد أدناه منجزان: راجع الملفات المُنشأة وأضف لغاتك إلى `intlayer.config.ts`.

### التثبيت

ثبّت الحزم باستخدام مدير الحزم لديك:

```bash packageManager="npm"
npm install intlayer elysia-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer elysia-intlayer
```

```bash packageManager="yarn"
yarn add intlayer elysia-intlayer
```

```bash packageManager="bun"
bun add intlayer elysia-intlayer
```

### الإعداد

أنشئ ملف `intlayer.config.ts` في جذر مشروعك:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    /**
     * اللغة الافتراضية المستخدمة كخيار احتياطي إذا لم يتم العثور على اللغة المطلوبة.
     */
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### أعلن عن محتواك

صرّح عن المحتوى لتخزين الترجمات:

```typescript fileName="src/index.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      ar: "مثال على المحتوى المرجع باللغة العربية",
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      es: "Ejemplo de contenido devuelto en español",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```json fileName="src/index.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "index",
  "content": {
    "exampleOfContent": {
      "$t": {
        "ar": "مثال على المحتوى المرجع باللغة العربية",
        "en": "Example of returned content in English",
        "fr": "Exemple de contenu renvoyé en français",
        "es": "Ejemplo de contenido devuelto en español"
      }
    }
  }
}
```

> يمكن تعريف إعلانات المحتوى في أي مكان في تطبيقك: تُقرأ كل ملفات `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` في المشروع. لتقييد أماكن البحث عنها، استخدم [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md).

- [وثائق إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)

### إعداد تطبيق Elysia

سجّل الإضافة باستخدام `.use(intlayer())`. تحقن كائن `intlayer` في سياق كل مسار، وفيه اللغة المتفاوض عليها ودوال الترجمة المساعدة:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Elysia } from "elysia";
import { intlayer } from "elysia-intlayer";

const app = new Elysia()
  // تحميل إضافة التدويل
  .use(intlayer())
  // المسارات
  .get("/", ({ intlayer }) => ({
    // اللغة المستخدمة لهذا الطلب، تم التفاوض عليها من `Accept-Language` أو قراءتها من التخزين
    locale: intlayer.locale,
    greeting: intlayer.t({
      ar: "مرحبًا",
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    content: intlayer.getIntlayer("index").exampleOfContent,
  }))
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
```

> تسجّل الإضافة سياقها عبر `derive` **عام**، لذا يحصل كل مسار مسجَّل بعد `.use(intlayer())` على كائن `intlayer` محدد النوع.

يوفّر سياق المسار ما يلي:

| الخاصية           | الوصف                                                                             |
| ----------------- | --------------------------------------------------------------------------------- |
| `locale`          | الـ locale المستخدم لهذا الطلب، مع أولوية `locale_storage` على `locale_detected`. |
| `locale_storage`  | الـ locale الذي طلبه العميل صراحةً عبر كوكي أو هيدر.                               |
| `locale_detected` | الـ locale المتفاوض عليه من رؤوس الطلب.                                           |
| `defaultLocale`   | الـ locale المُعد كخيار احتياطي في `intlayer.config.ts`.                           |
| `t`               | دالة ترجمة.                                                                       |
| `getIntlayer`     | دالة لاسترجاع القواميس عبر المفتاح.                                                |
| `getDictionary`   | دالة لمعالجة كائنات القواميس.                                                     |

تُصدَّر الدوال المساعدة نفسها بشكل مستقل أيضاً. تحدد الطلب الحالي عبر `AsyncLocalStorage`، فلا تحتاج إلى السياق:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Elysia } from "elysia";
import { intlayer, t, getDictionary, getIntlayer } from "elysia-intlayer";
import dictionaryExample from "./index.content";

const app = new Elysia()
  .use(intlayer())
  .get("/t_example", () =>
    t({
      ar: "مثال على المحتوى المرجع باللغة العربية",
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      es: "Ejemplo de contenido devuelto en español",
    })
  )
  .get("/getIntlayer_example", () => getIntlayer("index").exampleOfContent)
  .get(
    "/getDictionary_example",
    () => getDictionary(dictionaryExample).exampleOfContent
  )
  .listen(3000);
```

> يغطي سياق الطلب الطلب بأكمله، بما في ذلك hooks وجسم الاستجابة المتدفق، ولا يتسرب خارجه أبداً. وخارج طلب تعالجه الإضافة، ترجع الدوال المستقلة إلى اللغة الافتراضية المُعدّة.

### تشغيل تطبيقك

أضف سكربتات Intlayer إلى ملف `package.json`. يقوم `intlayer build` بترجمة تصريحات المحتوى إلى مجلد `.intlayer` وتوليد أنواع TypeScript:

```json fileName="package.json"
{
  "scripts": {
    "dev": "intlayer build && bun run --watch src/index.ts",
    "build": "intlayer build",
    "start": "bun run src/index.ts",
    "i18n:fill": "intlayer fill",
    "i18n:test": "intlayer test"
  }
}
```

ثم شغّل الخادم:

```bash
bun run dev
```

اختبر التفاوض على اللغة باستخدام `Accept-Language`:

```bash
curl -H "Accept-Language: fr" http://localhost:3000/
# {"locale":"fr","greeting":"Bonjour","content":"Exemple de contenu renvoyé en français"}

curl -H "Accept-Language: es" http://localhost:3000/
# {"locale":"es","greeting":"Hola","content":"Ejemplo de contenido devuelto en español"}
```

> يمكنك تخطي `intlayer build` قبل `bun run src/index.ts`: فالإضافة تجهّز القواميس أيضاً عند إقلاع تطبيق Elysia. تشغيله مسبقاً يبقي الأنواع متزامنة في محررك ويعفي الطلب الأول من تكلفة البناء.

### التوافق

`elysia-intlayer` متوافق بشكل كامل مع:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/react-intlayer/exports.md)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/next-intlayer/exports.md)
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/packages/vite-intlayer/exports.md)

ويعمل أيضاً مع أي حل للتدويل، في المتصفحات وطلبات API.

بشكل افتراضي، تحلّ الإضافة اللغة بالترتيب التالي:

1. كوكي `INTLAYER_LOCALE`.
2. ترويسة `x-intlayer-locale`.
3. التفاوض عبر ترويسة `Accept-Language`.

يمكنك تخصيص الكوكي والترويسة المستخدمَين في اكتشاف اللغة:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... خيارات الإعدادات الأخرى
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

- [إعدادات Intlayer (intlayer.config.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

### تكوين TypeScript

يضمن النوع الثابت في TypeScript أخذ كل مفتاح ترجمة بالحسبان، مما يقلل الترجمات المفقودة ويسهل الصيانة.

تأكد من تضمين الأنواع المُنشأة تلقائياً (افتراضياً في `.intlayer/types/`) في ملف `tsconfig.json`:

```json5 fileName="tsconfig.json"
{
  // ... تكوينات TypeScript الموجودة لديك
  "include": [
    // ... تكوينات TypeScript الموجودة لديك
    ".intlayer/**/*.ts", // تضمين الأنواع المُنشأة تلقائيًا
  ],
}
```

![خطأ TypeScript في home.content.ts: ترجمة en مفقودة](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

### امتداد VS Code

ثبّت **إضافة Intlayer VS Code** الرسمية:

- [التثبيت من سوق VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

يوفر هذا الامتداد:

- **الإكمال التلقائي** لمفاتيح الترجمة.
- **كشف الأخطاء في الوقت الفعلي** للترجمات المفقودة.
- **معاينات مضمنة** للمحتوى المترجم.
- **إجراءات سريعة** لإنشاء وتحديث الترجمات بسهولة.

- [توثيق امتداد Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)

### إعدادات Git

لا تضف الملفات التي ينشئها Intlayer إلى Git. أضف ما يلي إلى ملف `.gitignore`:

```plaintext fileName=".gitignore"
# تجاهل الملفات التي تم إنشاؤها بواسطة Intlayer
.intlayer
```

## الأسئلة الشائعة

<FAQ>

<Question title="ما هي الحلول المختلفة المتاحة لتدويل تطبيقات Elysia؟">

لا يملك Elysia طبقة i18n خاصة به، لذا فالخيارات هي مكتبة عامة مثل `i18next` تُربط يدوياً في hook، أو `Intlayer` عبر `elysia-intlayer`، الذي يسجّل الإضافة عنك، ويحدد اللغة لكل طلب، ويشارك المحتوى المحدد النوع نفسه مع الواجهة الأمامية.

- **قواميس أساسية**: بدون أمان نوعي أو أدوات مساعدة.
- **`Intlayer`**: مخصص لـ Bun و Elysia، ترجمة وقت البناء، أنواع TypeScript صارمة، وأداء استثنائي.

السبب وراء تدويل النهاية الخلفية (backend) في المقام الأول هو أن جزءًا كبيرًا من النصوص التي يقرأها المستخدم لا يمر أبدًا عبر الواجهة الأمامية (frontend): رسائل خطأ API، ورسائل البريد الإلكتروني الخاصة بالمعاملات، والإشعارات اللحظية، والرسائل القصيرة، وصادرات PDF. تحتاج هذه النصوص إلى لغة المستلم، والتي يتم تحديدها لكل طلب بدلاً من كل جلسة.

- [لماذا Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/interest_of_intlayer.md)

</Question>
<Question title="كم يضيف i18n إلى حجم حزمة خادم Elysia لدي؟">

أقل بكثير من كتالوجات JSON التقليدية. يحسن مترجم Intlayer القواميس في وقت البناء ولا يعيد تحليلها عند كل طلب، مما يحافظ على استخدام الذاكرة ووقت بدء التشغيل البارد (cold start) في حده الأدنى. انظر [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md).

- [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)

</Question>
<Question title="هل يمكنني الترحيل من `i18next` دون إعادة كتابة المعالجات؟">

نعم، وهناك مساران. يمكنك ترحيل المحتوى تدريجيًا باستخدام [دليل الترحيل من i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md). أو يمكنك الاحتفاظ بواجهة API الحالية بالكامل: تكشف [محولات التوافق (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md) نفس واجهة API الخاصة بـ `i18next` تمامًا، لكن تخدمها قواميس Intlayer، لذا تتغير الاستيرادات فقط ولا يتغير كود المعالجات.

- [دليل الترحيل من i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md)
- [محولات التوافق (compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)

</Question>
<Question title="هل يمكنني الاحتفاظ بملفات الترجمة JSON الموجودة لدي؟">

نعم. تحافظ [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) على ملفات `/messages/{locale}/{namespace}.json` كمصدر الحقيقة وتُنشئ قواميس Intlayer منها، في كلا الاتجاهين. وتقوم [مكونة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md) بنفس الشيء لكتالوجات gettext، وتسمح لك [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md) بتقسيم المحتوى حسب اللغة بدلاً من تجميع كل اللغات في ملف واحد.

- [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md)
- [مكونة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md)
- [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md)

</Question>
<Question title="هل يجب أن أنقل المحتوى الخاص بي مفتاحًا تلو الآخر؟">

لا. قم بتشغيل `npx intlayer extract` وسيقرأ Intlayer ملفات المصدر الخاصة بك، ويسحب السلاسل النصية الموجهة للمستخدم ويكتب ملف `.content` بجانب كل منها، بحيث تراجع diff بدلاً من نسخ السلاسل إلى كتالوج يدويًا. راجع [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md).

- [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)

لأتمتة كاملة، يقوم [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) بالشيء نفسه في وقت البناء وينشئ القواميس عند كل تغيير.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)

</Question>
<Question title="ما هي أدوات المحررات والوكلاء الذكيين المتاحة؟">

خمس أدوات، كلها اختيارية:

- **[امتداد VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)**: الانتقال من مفتاح إلى ملف المحتوى، استخراج السلاسل، وتشغيل build و fill و test و push و pull من لوحة الأوامر.
- **[خادم LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**: الانتقال إلى التعريف وعروض القيمة المترجمة عند التمرير والإكمال التلقائي في أي محرر يدعم LSP. يتعامل أيضًا مع استدعاءات `i18next`.
- **[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)**: يكشف وثائق Intlayer و CLI إلى Cursor و VS Code و Claude Desktop و Claude Code و ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**: مهارات مخصصة مثل `intlayer-config` و `intlayer-cli` و `intlayer-content`.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/eslint.md)**: قاعدة `no-raw-text` ترصد النصوص المكتوبة يدويًا بدون تدويل.

</Question>
<Question title="كيف يعرف Intlayer اللغة التي يجب أن يجيب بها؟">

يقرأ `elysia-intlayer` أولًا كوكي `INTLAYER_LOCALE` أو ترويسة `x-intlayer-locale`، ثم يتفاوض على `Accept-Language` مقابل لغاتك المعلنة، مع الرجوع إلى لغتك الافتراضية. غيّر اسم الكوكي والترويسة عبر `routing.storage`، بحيث تجيب واجهة API باللغة التي اختارها المستخدم بدلًا من اللغة التي يعلنها متصفحه. انظر [مرجع الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [مرجع الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Question>
<Question title="هل يؤدي Intlayer إلى إبطاء معالجة الطلبات؟">

لا. يتم اكتشاف اللغة في برمجية وسيطة خفيفة الوزن للغاية (عن طريق قراءة ملفات تعريف الارتباط أو Accept-Language). يتم تجميع القواميس في وقت البناء وتبقى في الذاكرة، لذلك لا توجد قراءة للقرص أو تحليل للسلاسل عند وصول الطلب.

</Question>
<Question title="كيف أقوم بتوطين استجابات الأخطاء ورسائل البريد الإلكتروني وإشعارات الدفع؟">

عبر استدعاء الدالة `getIntlayer` أو `t()` استنادًا إلى لغة الطلب. إذا تم تخزين لغة المستخدم في قاعدة بيانات، يمكن استدعاء الدالة خارج سياق الطلب لمهام الخلفية مع تحديد اللغة المستهدفة صراحة.

</Question>
<Question title="هل يتوافق Intlayer تمامًا مع بيئة تشغيل Bun؟">

نعم. يعمل Intlayer أصلاً على Bun، مستفيدًا من تحميل الوحدات السريع والتنفيذ المباشر لـ TypeScript.

</Question>
<Question title="هل يمكنني استخدام رسائل خطأ مترجمة في مخططات Elysia TypeBox؟">

نعم. في خطاف `onError`، يمكنك التقاط أخطاء التحقق من صحة المخطط وإرجاع استجابة مترجمة عبر Intlayer.

</Question>
<Question title="كيف أدير التوجيه المعتمد على اللغة في عناوين URL؟">

باستخدام معلمة المسار `/:locale/` في المسارات وإرجاع 404 للغات غير المعروفة.

</Question>
<Question title="كيف أترجم التطبيق تلقائياً باستخدام الذكاء الاصطناعي؟">

قم بتشغيل `npx intlayer fill`. يملأ هذا الأمر الترجمات المفقودة باستخدام نموذج اللغة الذي تختاره مع مزودك ومفتاح API الخاص بك، ويحد `--git-diff` العملية على الملفات المعدلة. انظر [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md) و [تكامل CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md).

- [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)
- [تكامل CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md)

</Question>
<Question title="هل يدعم Intlayer صيغ الجمع والجنس والنصوص المنسقة؟">

نعم: [صيغ الجمع (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)، [المحتوى القائم على النوع الاجتماعي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)، الشروط، [الإدراجات (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)، و[Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md) لنصوص رسائل البريد الإلكتروني، و[المنسّقات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/formatters.md) للأرقام والتواريخ والعملات.

- [صيغ الجمع (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)
- [المحتوى القائم على النوع الاجتماعي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)
- [الإدراجات (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)
- [محتوى Markdown في Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)
- [المنسّقات: الأرقام والتواريخ والعملات حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/formatters.md)

</Question>
<Question title="هل أحصل على الإكمال التلقائي لـ TypeScript على الخادم؟">

نعم. يُنشئ Intlayer أنواع القواميس الخاصة بك في `.intlayer/types/intlayer.d.ts`، لذا فإن المفتاح غير الموجود يصبح خطأً في الترجمة البرمجية (compile error) بدلاً من سلسلة فارغة وقت التشغيل. شغّل `npx intlayer test` في CI لإفشال البناء عندما تفتقد لغة مُعلنة إلى محتوى.

</Question>
<Question title="هل يمكن للواجهة الأمامية والواجهة الخلفية مشاركة نفس المحتوى؟">

نعم، وهذا هو الإعداد المعتاد. يعمل `elysia-intlayer` جنبًا إلى جنب مع `react-intlayer` و `next-intlayer` و `vite-intlayer` على نفس المحتوى المُعلن، لذا فإن التسمية المستخدمة في استجابة API وفي صفحة معًا تُعلن مرة واحدة فقط. انظر [كيف يعمل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/how_works_intlayer.md).

- [كيف يعمل Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/how_works_intlayer.md)

</Question>
<Question title="هل Intlayer مجاني ومفتوح المصدر؟">

نعم، بموجب ترخيص Apache 2.0، بما في ذلك الاستخدام التجاري. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md) المستضاف هو خدمة مدفوعة اختيارية يمكن أيضًا [استضافتها ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md).

- [الـ CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [استضافتها ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)

</Question>

</FAQ>
