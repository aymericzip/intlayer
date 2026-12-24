---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Intlayer کے ساتھ شروعات کریں: ہر فریم ورک کے لیے i18n"
description: "Intlayer کے ساتھ اپنی Next.js، React، Vue، Svelte، Angular، Astro ایپ یا Node.js بیک اینڈ کا ترجمہ کریں۔ دیکھیں کہ کوڈ کیسا ہوتا ہے، پھر اپنے فریم ورک کی گائیڈ کھولیں۔"
keywords:
  - تعارف
  - شروعات کریں
  - Intlayer
  - ایپلیکیشن
  - پیکجز
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Intlayer کے ساتھ شروعات کریں: ہر فریم ورک کے لیے i18n

Intlayer JavaScript اور TypeScript ایپس کے لیے ایک اوپن سورس بین الاقوامی کاری (i18n) لائبریری ہے۔ آپ کسی کمپوننٹ کا متن اس کے ساتھ والی فائل میں، تمام زبانوں میں، ڈیکلیئر کرتے ہیں اور ایک ہی hook سے پڑھتے ہیں۔

## استعمال کی مثال

![Home فولڈر جس میں کمپوننٹ Home.tsx اور اس کی مواد کی فائل home.content.ts ہے](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

کمپوننٹ کا متن ڈیکلیئر کریں:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      ur: "ہیلو دنیا",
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
        "ur": "ہیلو دنیا"
      }
    }
  }
}
```

پھر اسے `useIntlayer` سے پڑھیں:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Build کے وقت Intlayer مواد کی فائلوں کو typed ڈکشنریوں میں کمپائل کرتا ہے، اس لیے آپ کا ایڈیٹر ہر فیلڈ خود مکمل کرتا ہے۔ تفصیل [Intlayer کیسے کام کرتا ہے](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/how_works_intlayer.md) میں ہے۔

## اپنا فریم ورک منتخب کریں

ہر گائیڈ انسٹالیشن سے لے کر چلتی ہوئی کثیر لسانی ایپ تک لے جاتی ہے۔

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_tanstack+solid.md)

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_astro_lit.md)

### دیگر فرنٹ اینڈ سیٹ اپ

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/intlayer_with_storybook.md)

### بیک اینڈ

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_elysia.md)

## متبادل کے مقابلے میں Intlayer کیوں؟

مرکزی JSON کیٹلاگ کے ساتھ، صفحہ اکثر دوسرے صفحات اور دوسری زبانوں کا متن بھی ڈاؤن لوڈ کرتا ہے۔ Intlayer مواد کو ہر کمپوننٹ کے حساب سے کمپائل کرتا ہے: صفحے کو انہی کمپوننٹس کا متن ملتا ہے جو وہ استعمال کرتا ہے، اور [ڈائنامک ڈکشنریاں](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dynamic_dictionaries/index.md) اسے موجودہ زبان تک محدود کرتی ہیں۔ آپ کسی فیچر کا فولڈر اس کے متن سمیت منتقل یا حذف بھی کر سکتے ہیں، اور AI ایجنٹ کو دونوں ایک ہی جگہ ملتے ہیں۔

![Next.js پر لائبریری کا سائز، gzip میں: next-intlayer کے لیے 5.2 KiB، lingui کے لیے 12.2، next-intl کے لیے 13.2 اور next-i18next کے لیے 21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

باقی فریم ورکس کے لیے [بینچ مارک](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/index.md) دیکھیں، اور ہر فیچر کے موازنے کے لیے [Intlayer کیوں](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/interest_of_intlayer.md)۔

## اہم خصوصیات

| آپ کیا کرنا چاہتے ہیں                                       | کیا استعمال کریں                                                                                                                                                                              |
| :---------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| مترجمین کو براہ راست ایپ میں متن ایڈٹ کرنے دینا             | [بصری ایڈیٹر](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md)                                                                                        |
| نئی deployment کے بغیر مواد بدلنا                           | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)                                                                                           |
| اپنی پسند کے LLM سے باقی مواد کا ترجمہ کرنا                 | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/fill.md)                                                                                              |
| لوکل یا CI میں غائب ترجمے تلاش کرنا                          | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/testing.md)                                                                                               |
| موجودہ کمپوننٹس سے متن نکالنا                               | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md) |
| `i18next`، `next-intl` یا `vue-i18n` کی API برقرار رکھنا    | [Compat اڈاپٹرز](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/index.md)                                                                                               |
| IDE میں مواد کی فائل پر جانا اور ترجموں کا پیش نظارہ دیکھنا | [VS Code ایکسٹینشن](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/lsp.md)          |
| اپنے AI ایجنٹ کو دستاویزات اور کمانڈز دینا                  | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/agent_skills.md)             |
| Hardcoded متن پکڑنا                                         | [ESLint پلگ ان](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/eslint.md)                                                                                                      |
| Locales اور routing سیٹ کرنا، کوئی کمانڈ تلاش کرنا           | [کنفیگریشن](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/cli/index.md)                |

| بصری ایڈیٹر                                                                                                                                                                             | `npx intlayer fill`                                                                                                                                                            |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![بصری ایڈیٹر: ایپ میں منتخب متن اور سائیڈ پینل میں اس کی انگریزی، فرانسیسی اور ہسپانوی قدریں](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![npx intlayer fill کمانڈ ایک عنوان کا انگریزی، فرانسیسی اور ہسپانوی میں ترجمہ کرتے ہوئے](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## مواد کی اقسام

[مواد کی فائل](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md) کی فیلڈ میں ترجمے کے علاوہ بھی بہت کچھ ہو سکتا ہے:

- [شروعات کریں (Get Started)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md)
- [ترجمہ (Translation)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/translation.md)
- [جمع (Plural)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/plurial.md)
- [انتخاب (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/select.md)
- [شماریات (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/enumeration.md)
- [شرط (Condition)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/condition.md)
- [جنس (Gender)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/gender.md)
- [اندراج (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/insertion.md)
- [فائل ایمبیڈنگ (File embeddings)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/file.md)
- [نیسٹنگ (Nesting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/nesting.md)
- [مارک ڈاؤن (Markdown)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/html.md)
- [فنکشن لانا (Function Fetching)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/function_fetching.md)
- [اسکیما کی توثیق (Schema)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/schema.md)

## شراکت اور تاثرات

کوئی غلطی ملی یا کوئی گائیڈ موجود نہیں؟ [GitHub](https://github.com/aymericzip/intlayer) پر issue یا pull request کھولیں۔

## اکثر پوچھے گئے سوالات

<FAQ>

<Question title="i18n میرے bundle کا سائز کتنا بڑھاتا ہے؟">

Next.js پر لائبریری کا وزن gzip میں 5.2 KB ہے، جبکہ `next-intl` کا 13.2 KB اور `next-i18next` کا 21.3 KB ہے ([Next.js بینچ مارک](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/nextjs.md))۔ باقی آپ کا متن ہے: [ڈائنامک ڈکشنریوں](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dynamic_dictionaries/index.md) سے ایک وقت میں ایک زبان لوڈ کریں، اور `purge` آپشن سے غیر استعمال شدہ فیلڈز ہٹائیں ([bundle کی آپٹیمائزیشن](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/bundle_optimization.md))۔

</Question>
<Question title="کیا میں اپنے کمپوننٹس دوبارہ لکھے بغیر `i18next`، `next-intl` یا `react-i18next` سے منتقل ہو سکتا ہوں؟">

ہاں۔ [Compat اڈاپٹرز](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/index.md) وہی API دیتے ہیں جو `i18next`، `react-i18next`، `next-i18next`، `next-intl`، `use-intl`، `react-intl`، `vue-i18n` اور `Lingui` دیتے ہیں، لیکن Intlayer ڈکشنریاں پڑھتے ہیں۔ آپ کے کمپوننٹس ویسے ہی رہتے ہیں۔ آہستہ آہستہ `useIntlayer` پر جانے کے لیے [مائیگریشن گائیڈز](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration.md) دیکھیں۔

</Question>
<Question title="کیا میں اپنی موجودہ JSON ترجمہ فائلیں رکھ سکتا ہوں؟">

ہاں۔ کسی [مواد کے اصول](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) میں اپنی JSON یا gettext PO فائلیں بتائیں، اور Intlayer انہیں وہیں پڑھتا اور لکھتا ہے۔ v9 میں [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/plugins/sync-json.md) اور [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/plugins/sync-po.md) پلگ ان استعمال کریں۔ `.content` فائلیں بھی [زبان کے لحاظ سے](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/per_locale_file.md) تقسیم کی جا سکتی ہیں۔

</Question>
<Question title="کیا مجھے اپنا مواد ایک ایک key کر کے منتقل کرنا ہوگا؟">

نہیں۔ [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/extract.md) آپ کے کمپوننٹس سے متن نکالتا ہے اور ہر ایک کے ساتھ `.content` فائل لکھتا ہے۔ [کمپائلر](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md) ہر build پر یہی کرتا ہے۔ جو متن صرف runtime پر موجود ہو، جیسے API کے پیغامات، اسے پھر بھی ڈیکلیئر کرنا ہوتا ہے۔

</Question>
<Question title="JavaScript ایپ کی بین الاقوامی کاری کے لیے کون سے حل دستیاب ہیں؟">

| طریقہ                   | لائبریریاں                                                               | سمجھوتہ                                                                                                       |
| :---------------------- | :---------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------ |
| Runtime کیٹلاگ           | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | پختہ، لیکن بطور ڈیفالٹ types کے بغیر اور پورا namespace لوڈ ہوتا ہے                                           |
| کمپائل شدہ پیغامات      | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | ہلکے bundles اور کچھ typing، لیکن کیٹلاگ مرکزی رہتے ہیں۔ `next-intl` کو اپنے extraction مرحلے کی ضرورت ہوتی ہے |
| ہر کمپوننٹ کا اپنا مواد | `Intlayer`                                                              | Typing، tree shaking اور ایڈیٹنگ ٹولز ایک ہی مواد کی فائلیں استعمال کرتے ہیں                                  |

تفصیلی موازنے کے لیے [Intlayer کیوں](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/interest_of_intlayer.md) دیکھیں۔

</Question>
<Question title="میں AI سے اپنی ایپ کا ترجمہ خودکار طریقے سے کیسے کروں؟">

[`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/fill.md) چلائیں۔ یہ آپ کے اپنے AI فراہم کنندہ اور API key سے باقی مواد کا ترجمہ کرتا ہے۔ [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/CI_CD.md) میں `--git-diff` شامل کریں تاکہ صرف branch میں بدلی ہوئی چیزوں کا ترجمہ ہو۔

</Question>
<Question title="غائب ترجمے کیسے تلاش کروں؟">

`npx intlayer test` چلائیں۔ کوئی زبان نامکمل ہو تو یہ fail ہوتا ہے، اس لیے آپ کا CI merge روک سکتا ہے۔ [مواد کی ٹیسٹنگ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/testing.md) دیکھیں۔

</Question>
<Question title="کیا مجھے URL میں locale رکھنا ضروری ہے؟">

نہیں۔ `routing.mode` میں `"prefix-no-default"` (ڈیفالٹ: `/about` اور `/fr/about`)، `"prefix-all"`، `"no-prefix"` اور `"search-params"` دیے جا سکتے ہیں۔ ہر زبان کا [اپنا ڈومین](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/custom_domains.md) بھی ہو سکتا ہے۔ ہر صورت میں `getMultilingualUrls` `hreflang` لنکس بناتا ہے۔ [کنفیگریشن](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/configuration.md) دیکھیں۔

</Question>
<Question title="مترجم اور مواد کے ایڈیٹر کوڈ کو چھوئے بغیر کیسے کام کر سکتے ہیں؟">

[بصری ایڈیٹر](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md) میں وہ چلتی ہوئی ایپ کے کسی متن پر کلک کرتے ہیں، اور تبدیلی آپ کی مواد کی فائلوں میں لکھی جاتی ہے۔ [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md) میں مواد کوڈ سے باہر منظم ہوتا ہے، اور [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md) بغیر deployment کے ایپ کو اپ ڈیٹ کرتا ہے۔

</Question>
<Question title="کیا Intlayer مفت اور اوپن سورس ہے؟">

ہاں، Apache 2.0 لائسنس کے تحت، تجارتی پروجیکٹس سمیت۔ اس میں لائبریری، CLI، کمپائلر اور بصری ایڈیٹر شامل ہیں۔ Hosted Intlayer Studio ایک اختیاری ادا شدہ سروس ہے، اور آپ اسے [خود بھی ہوسٹ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md) کر سکتے ہیں۔

</Question>

</FAQ>
