---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "Hono i18n - اپنی ایپ کو ترجمہ کرنے کا مکمل گائیڈ"
description: "اب i18next کی ضرورت نہیں۔ 2027 میں Hono ایپ کو کثیر لسانی (i18n) بنانے کا گائیڈ۔ AI ایجنٹس سے ترجمہ کریں اور بنڈل سائز، SEO اور پرفارمنس بہتر بنائیں۔"
keywords:
  - Internationalization
  - Documentation
  - Intlayer
  - Hono
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - hono
applicationTemplate: https://github.com/aymericzip/intlayer-hono-template
history:
  - version: 8.9.0
    date: 2026-05-04
    changes: "سولڈ useIntlayer API کے استعمال کو براہ راست پراپرٹی تک رسائی میں اپ ڈیٹ کریں"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init کمانڈ شامل کی گئی۔"
  - version: 5.5.10
    date: 2025-06-29
    changes: "تاریخ کا آغاز (Init history)"
author: aymericzip
---

# Intlayer کا استعمال کرتے ہوئے اپنی Hono بیک اینڈ ویب سائٹ کا ترجمہ کریں | بین الاقوامی بنانا (i18n)

`hono-intlayer` Hono ایپلی کیشنز کے لیے ایک طاقتور بین الاقوامی بنانے (i18n) کا مڈل ویئر ہے، جسے کلائنٹ کی ترجیحات کی بنیاد پر مقامی جوابات فراہم کر کے آپ کی بیک اینڈ سروسز کو عالمی سطح پر قابل رسائی بنانے کے لیے ڈیزائن کیا گیا ہے۔

## عملی استعمال کے کیسز (Practical Use Cases)

- **صارف کی زبان میں بیک اینڈ کی غلطیاں دکھانا**: جب کوئی غلطی ہوتی ہے، تو صارف کی مادری زبان میں پیغامات دکھانے سے سمجھ بہتر ہوتی ہے اور مایوسی کم ہوتی ہے۔ یہ خاص طور پر ان متحرک غلطی کے پیغامات کے لیے مفید ہے جو فرنٹ اینڈ اجزاء جیسے ٹوسٹ یا موڈلز میں دکھائے جا سکتے ہیں۔

- **کثیر لسانی مواد کی بازیافت**: ڈیٹا بیس سے مواد نکالنے والی ایپلی کیشنز کے لیے، بین الاقوامی بنانا اس بات کو یقینی بناتا ہے کہ آپ اس مواد کو متعدد زبانوں میں پیش کر سکیں۔ یہ ای کامرس سائٹس یا مواد کے انتظام کے نظام جیسے پلیٹ فارمز کے لیے بہت اہم ہے جنہیں صارف کی پسندیدہ زبان میں مصنوعات کی تفصیلات، مضامین اور دیگر مواد دکھانے کی ضرورت ہوتی ہے۔

- **کثیر لسانی ای میلز بھیجنا**: چاہے وہ لین دین کی ای میلز ہوں، مارکیٹنگ مہمات ہوں یا اطلاعات، وصول کنندہ کی زبان میں ای میلز بھیجنا مشغولیت اور تاثیر میں نمایاں اضافہ کر سکتا ہے۔

- **کثیر لسانی پش اطلاعات**: موبائل ایپلی کیشنز کے لیے، صارف کی پسندیدہ زبان میں پش اطلاعات بھیجنا تعامل اور برقرار رکھنے کی شرح کو بڑھا سکتا ہے۔ یہ ذاتی لمس اطلاعات کو زیادہ متعلقہ اور قابل عمل بنا سکتا ہے۔

- **دیگر مواصلات**: بیک اینڈ سے کسی بھی قسم کا مواصلہ، جیسے ایس ایم ایس پیغامات، سسٹم الرٹس یا یوزر انٹرفیس اپ ڈیٹس، صارف کی زبان میں ہونے سے شفافیت یقینی ہوتی ہے اور مجموعی صارف کا تجربہ بہتر ہوتا ہے۔

بیک اینڈ کو بین الاقوامی بنا کر، آپ کی ایپلی کیشن نہ صرف ثقافتی اختلافات کا احترام کرتی ہے بلکہ عالمی مارکیٹ کی ضروریات کے ساتھ بھی بہتر طور پر ہم آہنگ ہوتی ہے، جو آپ کی خدمات کو دنیا بھر میں پھیلانے کا ایک اہم قدم ہے۔

## شروع کرنا (Getting Started)

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-hono-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

GitHub پر [Application Template](https://github.com/aymericzip/intlayer-hono-template) دیکھیں۔

### `intlayer init` کے ساتھ فوری سیٹ اپ

اپنے پروجیکٹ کے روٹ میں `init` کمانڈ چلائیں:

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

یہ Hono اور آپ کے پیکیج مینیجر کو پہچانتی ہے، پھر:

- Intlayer پیکجز انسٹال کرتی ہے
- `intlayer.config.ts` کنفیگریشن فائل بناتی ہے
- Intlayer کی ٹائپس کو `tsconfig.json` میں اور `.intlayer` کو `.gitignore` میں شامل کرتی ہے
- آپ کے سرور کی انٹری فائل میں Intlayer middleware رجسٹر کرتی ہے (`app.use("*", intlayer())`)
- اگر آپ کا پروجیکٹ ESLint، oxlint یا Prettier استعمال کرتا ہے تو Intlayer کے lint اور Prettier پلگ انز رجسٹر کرتی ہے

`--interactive` کے ساتھ، یہ یہ بھی پوچھتی ہے کہ آپ اپنا مواد کیسے declare کرتے ہیں، پھر آپ کو اختیاری ٹولز شامل کرنے دیتی ہے: AI ترجمہ، GitHub Actions workflows، ایجنٹ skills، MCP سرور، VS Code ایکسٹینشن اور Studio۔

> AI ایجنٹس اور CI jobs سوالات کا جواب نہیں دے سکتے: `npx intlayer init` کو `--interactive` کے بغیر چلائیں۔

یہ کمانڈ پہلے سے سیٹ چیزوں کو چھوڑ دیتی ہے، اس لیے اسے دوبارہ چلانا محفوظ ہے۔ تمام آپشنز اور سب کمانڈز کے لیے [`init` کمانڈ کا حوالہ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/cli/init.md) دیکھیں۔

- [`init` کمانڈ کا حوالہ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/cli/init.md)

اگر آپ نے `init` چلائی ہے تو نیچے دی گئی انسٹالیشن اور سیٹ اپ مکمل ہو چکے ہیں: بنائی گئی فائلیں چیک کریں اور `intlayer.config.ts` میں اپنے locales شامل کریں۔

### تنصیب (Installation)

اپنے پیکیج مینیجر سے پیکجز انسٹال کریں:

```bash packageManager="npm"
npm install intlayer hono-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer hono-intlayer
```

```bash packageManager="yarn"
yarn add intlayer hono-intlayer
```

```bash packageManager="bun"
bun add intlayer hono-intlayer
```

### سیٹ اپ (Setup)

اپنے پروجیکٹ کی جڑ (root) میں ایک `intlayer.config.ts` بنا کر بین الاقوامی بنانے کی ترتیبات کو کنفیگر کریں:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH_MEXICO,
      Locales.SPANISH_SPAIN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### اپنے مواد کا اعلان کریں (Declare Your Content)

ترجموں کو محفوظ کرنے کے لیے اپنے مواد کے اعلانات بنائیں اور ان کا انتظام کریں:

```typescript fileName="src/index.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```javascript fileName="src/index.content.cjs" codeFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    }),
  },
};

module.exports = indexContent;
```

```json fileName="src/index.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "index",
  "content": {
    "exampleOfContent": {
      "$t": {
        "en": "Example of returned content in English",
        "fr": "Exemple de contenu renvoyé en français",
        "es-ES": "Ejemplo de contenido devuelto en español (España)",
        "es-MX": "Ejemplo de contenido devuelto en español (México)"
      }
    }
  }
}
```

> آپ کے مواد کے اعلانات آپ کی ایپلی کیشن میں کہیں بھی بیان کیے جا سکتے ہیں جب تک کہ وہ `contentDir` ڈائریکٹری (بطور ڈیفالٹ، `./src`) میں شامل ہوں اور مواد کے اعلان کی فائل کی توسیع (بطور ڈیفالٹ، `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}`) سے میل کھاتے ہوں۔

> مزید تفصیلات کے لیے، [مواد کے اعلان کی دستاویزات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/dictionary/content_file.md) دیکھیں۔

- [مواد کے اعلان کی دستاویزات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/dictionary/content_file.md)

### Hono ایپلی کیشن سیٹ اپ (Hono Application Setup)

`hono-intlayer` استعمال کرنے کے لیے اپنی Hono ایپلی کیشن سیٹ اپ کریں:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Hono } from "hono";
import { intlayer, t, getDictionary, getIntlayer } from "hono-intlayer";
import dictionaryExample from "./index.content";

const app = new Hono();

// بین الاقوامی بنانے کے لیے درخواست کا ہینڈلر لوڈ کریں
app.use("*", intlayer());

// Routes
app.get("/t_example", (c) => {
  return c.text(
    t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    })
  );
});

app.get("/getIntlayer_example", (c) => {
  return c.json(getIntlayer("index").exampleOfContent);
});

app.get("/getDictionary_example", (c) => {
  return c.json(getDictionary(dictionaryExample).exampleOfContent);
});

export default app;
```

### پروڈکشن میں تعینات کرنا

مڈل ویئر سرور شروع ہونے پر ڈکشنریاں بِلڈ کرتا ہے، اور اگر وہ ابھی موجود نہ ہوں تو پہلی درخواستیں ان کے بننے کا انتظار کرتی ہیں۔ اپنی مواد کے اعلان کی فائلیں (`.content.*`) سرور کے ساتھ ڈیپلائے کریں۔

> صرف پڑھنے کے قابل (read-only) فائل سسٹم پر، جیسے کہ سیکیورٹی کے لحاظ سے مضبوط بنائے گئے (hardened) کنٹینر میں، ڈکشنریاں ہر بار شروع ہونے پر میموری میں بِلڈ کی جاتی ہیں۔ اس مرحلے سے بچنے کے لیے امیج بِلڈ کرتے وقت `npx intlayer build` چلائیں اور `.intlayer` ڈائرکٹری کو اس میں کاپی کریں۔

### مطابقت (Compatibility)

`hono-intlayer` مکمل طور پر مطابقت رکھتا ہے:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/react-intlayer/exports.md)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/next-intlayer/exports.md)
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/vite-intlayer/exports.md)

یہ براؤزر اور API درخواستوں سمیت مختلف ماحولوں میں کسی بھی بین الاقوامی حل کے ساتھ بغیر کسی رکاوٹ کے کام کرتا ہے۔ آپ ہیڈر یا کوکیز کے ذریعے مقام (locale) کا پتہ لگانے کے لیے مڈل ویئر کو اپنی مرضی کے مطابق بنا سکتے ہیں:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... دیگر کنفیگریشن کے اختیارات
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

بطور ڈیفالٹ، `hono-intlayer` کلائنٹ کی پسندیدہ زبان کا تعین کرنے کے لیے `Accept-Language` ہیڈر کی ترجمانی کرے گا۔

> کنفیگریشن اور جدید موضوعات کے بارے میں مزید معلومات کے لیے، ہماری [دستاویزات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/configuration.md) دیکھیں۔

- [ترتیب (Configuration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/configuration.md)

### TypeScript کنفیگر کریں (Configure TypeScript)

`hono-intlayer` بین الاقوامی نظام کو بہتر بنانے کے لیے TypeScript کی طاقتور خصوصیات کا فائدہ اٹھاتا ہے۔ TypeScript کی جامد ٹائپنگ اس بات کو یقینی بناتی ہے کہ ہر ترجمے کی کلید (translation key) موجود ہو، جس سے ترجمہ غائب ہونے کا خطرہ کم ہو جاتا ہے اور کام کو برقرار رکھنا آسان ہو جاتا ہے۔

<Columns>
  <Column>

![Autocompletion](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![Translation error](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

یقینی بنائیں کہ خودکار طور پر تیار کردہ اقسام (بطور ڈیفالٹ `./types/intlayer.d.ts` پر) آپ کی `tsconfig.json` فائل میں شامل ہیں۔

```json5 fileName="tsconfig.json"
{
  // ... آپ کی موجودہ TypeScript کنفیگریشنز
  "include": [
    // ... آپ کی موجودہ TypeScript کنفیگریشنز
    ".intlayer/**/*.ts", // خودکار طور پر تیار کردہ اقسام کو شامل کریں
  ],
}
```

### VS Code ایکسٹینشن (VS Code Extension)

Intlayer کے ساتھ اپنے ڈیولپمنٹ کے تجربے کو بہتر بنانے کے لیے، آپ آفیشل **Intlayer VS Code Extension** انسٹال کر سکتے ہیں۔

- [VS Code Marketplace سے انسٹال کریں](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

یہ ایکسٹینشن فراہم کرتی ہے:

- ترجمے کی کلیدوں کے لیے **Autocompletion**۔
- غائب ترجموں کے لیے **Real-time error detection**۔
- ترجمہ شدہ مواد کا **Inline previews**۔
- آسانی سے ترجمہ تخلیق کرنے اور اپ ڈیٹ کرنے کے لیے **Quick actions**۔

ایکسٹینشن استعمال کرنے کے طریقہ کے بارے میں مزید تفصیلات کے لیے، [Intlayer VS Code Extension دستاویزات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/vs_code_extension.md) دیکھیں۔

- [Intlayer VS Code Extension دستاویزات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/vs_code_extension.md)

### Git کنفیگریشن (Git Configuration)

Intlayer کی طرف سے تیار کردہ فائلوں کو نظر انداز کرنے کی سفارش کی جاتی ہے۔ یہ آپ کو انہیں اپنی Git ریپوزٹری میں شامل کرنے سے بچنے میں مدد دیتا ہے۔

ایسا کرنے کے لیے، آپ اپنی `.gitignore` فائل میں درج ذیل ہدایات شامل کر سکتے ہیں:

```plaintext fileName=".gitignore"
# Intlayer کی تیار کردہ فائلوں کو نظر انداز کریں
.intlayer
```
