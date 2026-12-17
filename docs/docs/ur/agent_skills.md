---
createdAt: 2026-02-09
updatedAt: 2026-12-17
priority: 6
title: "AI کوڈنگ ایجنٹس کے لیے Intlayer Agent Skills"
description: "اپنے AI کوڈنگ ایجنٹ کو Intlayer کی اسکلز دیں تاکہ وہ ان کی ہدایات پر عمل کر کے آپ کے پروجیکٹ میں مواد، میٹا ڈیٹا، سائٹ میپس اور سرور ایکشنز ترتیب دے سکے۔"
keywords:
  - Intlayer
  - ایجنٹ اسکلز
  - AI ایجنٹ
  - بین الاقوامی کاری
  - دستاویزات
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "تاریخ کا آغاز"
author: aymericzip
---

# ایجنٹ اسکلز

## سیٹ اپ

### CLI کے ذریعے

پروجیکٹ میں ایجنٹ اسکلز ترتیب دینے کا سب سے آسان طریقہ `intlayer init skills` کمانڈ ہے۔ یہ آپ کے ماحول کو پہچان کر آپ کے منتخب کردہ پلیٹ فارمز کے لیے ضروری کنفیگریشن فائلیں انسٹال کرتی ہے۔

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Vercel Skill SDK کے ذریعے

```bash
npx skills add aymericzip/intlayer-skills
```

### Intlayer کی VS Code ایکسٹینشن کے ذریعے

1. کمانڈ پیلیٹ کھولیں (Ctrl+Shift+P یا Cmd+Shift+P)۔
2. `Intlayer: Setup AI Agent Skills` لکھیں۔
3. وہ پلیٹ فارم منتخب کریں جو آپ استعمال کرتے ہیں، مثلاً `VS Code`، `Cursor`، `Windsurf`، `OpenCode`، `Claude Code` یا `GitHub Copilot Workspace`۔
4. وہ اسکلز منتخب کریں جو آپ انسٹال کرنا چاہتے ہیں، مثلاً `Next.js`، `React`، `Vite`، `Compiler` یا `Configuration`۔
5. Enter دبائیں۔

## اسکلز کی فہرست

**intlayer-config**

- ایجنٹ کو آپ کے پروجیکٹ کی مخصوص i18n ترتیبات سمجھنے میں مدد دیتی ہے تاکہ وہ لوکیلز، راؤٹنگ کے طریقے اور فال بیک کی حکمت عملی درست طور پر ترتیب دے سکے۔

**intlayer-cli**

- ایجنٹ کو کمانڈ لائن سے ترجمے کا پورا عمل خود سنبھالنے دیتی ہے، جس میں رہ جانے والے ترجمے تلاش کرنا، ڈکشنریاں بلڈ کرنا اور مواد کو سنک کرنا شامل ہے۔

**intlayer-angular**

- ایجنٹ کو Angular کے تجویز کردہ طریقوں کے مطابق ری ایکٹو i18n پیٹرنز اور سگنلز استعمال کرنا سکھاتی ہے۔

**intlayer-astro**

- ایجنٹ کو Astro میں سرور پر ترجمے اور زبان کے مطابق راؤٹنگ کے مخصوص طریقے سنبھالنا سکھاتی ہے۔

**intlayer-content**

- ایجنٹ کو جمع کی صورتوں، شرائط اور Markdown جیسے جدید مواد کے نوڈز استعمال کر کے مختلف زبانوں میں جامع اور متحرک ڈکشنریاں بنانا سکھاتی ہے۔

**intlayer-next-js**

- ایجنٹ کو Next.js کے سرور اور کلائنٹ کمپوننٹس میں i18n شامل کرنے، SEO بہتر بنانے اور زبان کے مطابق راؤٹنگ درست رکھنے میں مدد دیتی ہے۔

**intlayer-react**

- ایجنٹ کو React پر مبنی کسی بھی ماحول میں ڈیکلریٹو i18n کمپوننٹس اور ہکس مؤثر طریقے سے استعمال کرنا سکھاتی ہے۔

**intlayer-preact**

- ایجنٹ کو Preact میں i18n کے لیے سگنلز اور مؤثر ری ایکٹو پیٹرنز کی مدد سے مختلف زبانوں میں ہلکے پھلکے کمپوننٹس لکھنا سکھاتی ہے۔

**intlayer-solid**

- ایجنٹ کو کثیر لسانی مواد تیزی سے سنبھالنے کے لیے SolidJS کی باریک سطح پر کام کرنے والی ری ایکٹیوٹی استعمال کرنے دیتی ہے۔

**intlayer-svelte**

- ایجنٹ کو Svelte اور SvelteKit ایپس میں ری ایکٹو اور ٹائپ سیف کثیر لسانی مواد کے لیے Svelte اسٹورز اور رائج نحو استعمال کرنا سکھاتی ہے۔

**intlayer-remote-content**

- ایجنٹ کو ریموٹ مواد شامل کرنے اور سنبھالنے دیتی ہے تاکہ وہ Intlayer CMS کے ذریعے لائیو سنک اور ریموٹ ترجمے کا عمل چلا سکے۔

**intlayer-usage**

- ایجنٹ کو پروجیکٹ کی ساخت اور مواد کی تعریف کا یکساں طریقہ بتاتی ہے تاکہ وہ آپ کے i18n پروجیکٹ میں مؤثر انداز سے کام کرے۔

**intlayer-vue**

- ایجنٹ کو جدید کثیر لسانی ویب ایپس بنانے کے لیے Vue کے مخصوص پیٹرنز سکھاتی ہے، جن میں Composables اور Nuxt کی سپورٹ شامل ہیں۔

**intlayer-compiler**

- مواد خودکار طور پر نکالنے کا انتظام کرتی ہے تاکہ ایجنٹ ڈکشنری فائلیں ہاتھ سے بنائے بغیر قابل ترجمہ اسٹرنگز براہ راست کوڈ میں لکھ سکے۔

**intlayer-bundle-optimization**

- ایجنٹ کو `build.purge` سے ڈکشنری کے غیر استعمال شدہ فیلڈز ہٹا کر، `build.minify` سے کلیدوں کے نام مختصر کر کے اور `importMode` سے ڈکشنری لوڈ کرنے کا طریقہ منتخب کر کے بنڈل کا سائز کم کرنا سکھاتی ہے۔

**intlayer-dynamic-dictionaries**

- ایجنٹ کو ایک ہی ڈکشنری کلید کے تحت مواد کی کئی فائلیں یکجا کرنا اور `useIntlayer` میں `item` سے کلیکشن کا کوئی آئٹم یا `variant` سے مواد کا کوئی ویریئنٹ منتخب کرنا سکھاتی ہے۔

**intlayer-lit**

- ایجنٹ کو `useIntlayer` اور `useLocale` ReactiveControllers کے ذریعے Lit ویب کمپوننٹس کا ترجمہ کرنا سکھاتی ہے۔

**intlayer-vanilla**

- ایجنٹ کو `vanilla-intlayer` کے ذریعے سادہ JavaScript / TypeScript صفحات مختلف زبانوں کے مطابق ڈھالنے دیتی ہے، خواہ بنڈلر موجود ہو یا نہ ہو۔

**intlayer-remix**

- ایجنٹ کو Remix 3 کے راؤٹر مڈل ویئر اور ہر درخواست تک محدود `useIntlayer` / `useLocale` ہکس کا استعمال سکھاتی ہے۔

**intlayer-backend**

- ایجنٹ کو ایک ہی مشترکہ مڈل ویئر اور `t` / `getIntlayer` پیٹرن کے ذریعے Express، Fastify، Hono، NestJS، AdonisJS اور Elysia میں سرور کے جوابات کا ترجمہ کرنا سکھاتی ہے۔

**intlayer-dev-tools**

- ایجنٹ کو آپ کے کوڈ کے لیے Intlayer کے ٹولز ترتیب دینے دیتی ہے۔ ان میں ہارڈ کوڈ شدہ اسٹرنگز کے لیے ESLint قواعد، لینگویج سرور، VS Code اور Chrome ایکسٹینشنز، MCP سرور اور CI/CD میں ترجمے کی جانچ شامل ہیں۔

**intlayer-markdown**

- ایجنٹ کو `md()`، `.content.md` فائلوں یا بیرونی فائلوں کے ذریعے Markdown مواد کی تعریف کرنا اور اسے MDX کمپوننٹس، گلوبل `MarkdownProvider`، Suspense اور سرور پر پارسنگ کے ذریعے رینڈر کرنا سکھاتی ہے۔

**intlayer-compat**

- ایجنٹ کو i18next، react-i18next، next-intl، next-i18next، react-intl، vue-i18n یا Lingui سے منتقلی میں رہنمائی دیتی ہے۔ مطابقت کے اڈاپٹر اصل API برقرار رکھتے ہیں، اس لیے ترجمے کی کالز دوبارہ لکھنے کی ضرورت نہیں پڑتی۔

**intlayer-database**

- ایجنٹ کو Zod میں کثیر لسانی ٹیبلز کی تعریف کرنا، `@intlayer/db` سے ڈیٹا پڑھنا اور لکھنا، Auto Fill سے ترجمہ کرانا اور صارفین کو براؤزر سے اپنے ریکارڈ میں ترمیم کی سہولت دینا سکھاتی ہے۔

**intlayer-analytics**

- ایجنٹ کو `@intlayer/analytics` سے پیج ویوز اور دکھائے گئے مواد کی پیمائش کرنا، `useExperiment` اور `useConversion` سے مواد کے ویریئنٹس پر A/B ٹیسٹ چلانا اور ہر ویریئنٹ کے نتائج پڑھنا سکھاتی ہے۔

**intlayer-feature-flags**

- ایجنٹ کو `intlayer.config.ts` میں فیچر فلیگز کی ٹائپ متعین کر کے ان کا اعلان کرنا، ہر فریم ورک میں `useFlag` یا `getFlag` سے ان کی قدریں پڑھنا اور دوبارہ بلڈ کیے بغیر Live Sync کے ذریعے CMS سے ان کی قدریں بدلنا سکھاتی ہے۔
