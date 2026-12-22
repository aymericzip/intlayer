---
createdAt: 2025-12-30
updatedAt: 2026-12-20
priority: 5
title: "intlayer init: اپنے پروجیکٹ میں Intlayer سیٹ اپ کریں"
description: "کسی موجودہ پروجیکٹ میں Intlayer شامل کرنے کے لیے intlayer init چلائیں: یہ آپ کا فریم ورک یا موجودہ i18n لائبریری پہچانتی ہے، پیکجز انسٹال کرتی ہے، کنفیگریشن لکھتی ہے اور آپ کا بنڈلر جوڑتی ہے۔"
keywords:
  - شروع (Init)
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 9.12.1
    date: 2026-12-18
    changes: "init editor شامل کیا گیا"
  - version: 9.12.1
    date: 2026-12-14
    changes: "init database شامل کیا گیا"
  - version: 9.12.1
    date: 2026-12-13
    changes: "init analytics شامل کیا گیا"
  - version: 9.11.0
    date: 2026-12-09
    changes: "فریم ورک سیٹ اپ، i18n لائبریری کی پہچان، انٹرایکٹو سوالات اور init repository کی دستاویزات"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init اب lint / Prettier پلگ اِنز بھی رجسٹر کرتا ہے؛ init ai شامل کیا گیا؛ TanStack روٹس میں .content فائلیں نظر انداز کی جاتی ہیں"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init اب صرف پیکجز انسٹال کرتا ہے اور فریم ورک سیٹ اپ کرتا ہے؛ ہر مرحلے کے لیے الگ سب کمانڈ؛ ٹرمینل کے بغیر --interactive ناکام ہوتا ہے"
  - version: 8.6.4
    date: 2026-03-31
    changes: "--no-gitignore آپشن شامل کیا گیا"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init کمانڈ کا مواد شامل کیا گیا"
author: aymericzip
---

# Intlayer شروع کریں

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

`intlayer init` کسی موجودہ پروجیکٹ میں Intlayer شامل کرتی ہے۔ یہ آپ کا فریم ورک، پیکج مینیجر اور وہ i18n لائبریری پہچانتی ہے جو آپ پہلے سے استعمال کر رہے ہیں، پھر پیکجز انسٹال کرتی ہے اور آپ کے لیے سیٹ اپ لکھتی ہے۔ اس کے بعد، اپنا مواد ڈکلیئر کرنے کے لیے اپنے فریم ورک کی گائیڈ پر عمل کریں۔

باقی سب کچھ (AI ترجمہ، CI workflows، ایجنٹ skills، MCP سرور، ایڈیٹر ٹولز، Studio، ویژول ایڈیٹر، اینالیٹکس، ڈیٹابیس، انفراسٹرکچر) اختیاری ہے: اسے [`--interactive` کی چیک لسٹ](#انٹرایکٹو-موڈ) سے منتخب کریں، یا اس کی [الگ سب کمانڈ](#ایک-ایک-مرحلہ-کر-کے-سیٹ-اپ) چلائیں۔

## فہرست

<TOC/>

## یہ کیا کرتی ہے

پروجیکٹ کی روٹ سے چلانے پر `intlayer init`:

1. آپ کے stack کے لیے **پیکجز انسٹال کرتی ہے** (مثلاً `intlayer`، `react-intlayer`، `vite-intlayer`) اور پرانے Intlayer پیکجز اپ ڈیٹ کرتی ہے۔
2. **کنفیگریشن فائل بناتی ہے**: `intlayer.config.ts`، یا JavaScript پروجیکٹ میں `intlayer.config.mjs`۔ موجودہ کنفیگریشن فائل کبھی اوور رائٹ نہیں ہوتی۔
3. **TypeScript کنفیگر کرتی ہے**: Intlayer کی types (`.intlayer/**/*.ts`) ہر `tsconfig.json` میں شامل کرتی ہے۔
4. **`.gitignore` اپ ڈیٹ کرتی ہے**: جنریٹ شدہ فولڈر `.intlayer` شامل کرتی ہے (`--no-gitignore` سے چھوڑ دیں)۔
5. **آپ کا فریم ورک جوڑتی ہے**، [نیچے دی گئی ٹیبل](#فریم-ورک-سیٹ-اپ) دیکھیں۔
6. **lint اور فارمیٹنگ پلگ انز رجسٹر کرتی ہے**: اگر پروجیکٹ ESLint یا oxlint سے lint کرتا ہے، یا Prettier سے فارمیٹ کرتا ہے، تو یہ `eslint-plugin-intlayer` / `prettier-plugin-intlayer` انسٹال کر کے آپ کی کنفیگریشن میں شامل کرتی ہے۔ جس کنفیگریشن کو یہ محفوظ طریقے سے نہیں بدل سکتی، اس کے لیے پیسٹ کرنے والا snippet دکھاتی ہے۔

جنریٹ شدہ کنفیگریشن صرف انگریزی ڈکلیئر کرتی ہے۔ اپنی locales کو `internationalization.locales` میں شامل کریں، [کنفیگریشن ریفرنس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/configuration.md) دیکھیں۔

### فریم ورک سیٹ اپ

| فریم ورک                                                                       | `init` کیا بدلتی ہے                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                             | `next.config.ts` کو `withIntlayer()` سے wrap کرتی ہے، `proxy.ts` بناتی ہے (Next.js 16 سے پہلے `middleware.ts`)، آپ کے صفحات کو `app/[locale]` میں منتقل کرتی ہے اور روٹ layout کو `IntlayerProvider` سے wrap کرتی ہے |
| Next.js Pages Router                                                           | `next.config.ts` کو `withIntlayer()` سے wrap کرتی ہے                                                                                                                                                                 |
| TanStack Start (React)                                                         | `vite.config.ts` میں `intlayer()` شامل کرتی ہے، `routes/` میں `.content` فائلوں کو نظر انداز کرتی ہے، آپ کے routes کو `{-$locale}` میں منتقل کرتی ہے اور روٹ ڈاکیومنٹ کو `IntlayerProvider` سے wrap کرتی ہے          |
| Vite ایپس (React، Vue، Svelte، Solid، Preact، Lit، React Router، SvelteKit، …) | `vite.config.ts` میں `intlayer()` پلگ ان شامل کرتی ہے، اور TanStack Router کے ساتھ `routes/` میں `.content` فائلوں کو نظر انداز کرتی ہے                                                                              |
| Nuxt                                                                           | `nuxt.config.ts` میں `nuxt-intlayer` ماڈیول شامل کرتی ہے                                                                                                                                                             |
| Astro                                                                          | `astro.config.mjs` میں `intlayer()` انٹیگریشن شامل کرتی ہے                                                                                                                                                           |
| React Native / Expo                                                            | `metro.config.js` میں Intlayer کا Metro پلگ ان شامل کرتی ہے، یا فائل بناتی ہے                                                                                                                                        |
| Express, Fastify, Hono, Elysia, NestJS                                         | آپ کے سرور کی entry فائل میں Intlayer middleware رجسٹر کرتی ہے                                                                                                                                                       |

- صفحات اور routes کسی locale سیگمنٹ کے نیچے صرف تب منتقل ہوتے ہیں جب locale URL کا حصہ ہو (`prefix-no-default` یا `prefix-all` [routing](#اختیارات))۔
- جو کوڈ محفوظ طریقے سے تبدیل نہیں ہو سکتا وہ جوں کا توں رہتا ہے: کمانڈ بتاتی ہے کہ ہاتھ سے کیا شامل کرنا ہے۔
- `--no-framework-setup` کے ساتھ صرف پیکجز انسٹال ہوتے ہیں، پروجیکٹ فائلیں نہیں چھوئی جاتیں۔

### کسی دوسری i18n لائبریری سے مائیگریشن

اگر پروجیکٹ پہلے سے کوئی i18n لائبریری استعمال کرتا ہے (i18next، react-i18next، next-intl، next-i18next، vue-i18n، `@nuxtjs/i18n`، react-intl، Lingui، svelte-i18n، ngx-translate، …)، تو `init` اس کی بجائے Intlayer کو اس کے پیچھے جوڑتی ہے:

- متعلقہ `@intlayer/*` compat adapter اور `syncJSON` (یا `syncPO`) پلگ ان انسٹال کرتی ہے
- اصل لائبریری کو `devDependencies` میں منتقل کرتی ہے، کیونکہ bundle میں اس کی جگہ adapter لے لیتا ہے
- ملنے والی locales اور آپ کی میسج فائلوں کی طرف اشارہ کرنے والے sync پلگ ان کے ساتھ `intlayer.config.ts` بناتی ہے
- adapter پلگ ان کو `vite.config.ts`، `next.config.ts` یا `nuxt.config.ts` میں شامل کرتی ہے
- آپ کے routes، providers اور layouts کو نہیں چھیڑتی

آپ کی ترجمہ کالز پہلے کی طرح کام کرتی رہتی ہیں۔ ہر لائبریری کے لیے [مائیگریشن گائیڈ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/migration.md) دیکھیں۔

## انٹرایکٹو موڈ

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) سے آپ منتخب کر سکتے ہیں کہ کیا سیٹ اپ کرنا ہے:

1. **سیٹ اپ کے مراحل کی چیک لسٹ**، Chrome ایکسٹینشن، ویژول ایڈیٹر، اینالیٹکس، ڈیٹابیس اور انفراسٹرکچر کے سوا سب پہلے سے منتخب (lint اور Prettier صرف تب جب پروجیکٹ انہیں پہلے سے استعمال کرتا ہو):
   - **Codebase**: پیکجز، پروجیکٹ سیٹ اپ، AI ترجمہ، GitHub Actions workflows
   - **DevTools**: VS Code ایکسٹینشن، lint رولز، Prettier پلگ ان، Chrome ایکسٹینشن
   - **کوڈنگ اسسٹنٹ**: AI skills، MCP سرور، ایڈیٹر LSP
   - **Studio**: Studio لاگ ان، لوکل ویژول ایڈیٹر، اینالیٹکس، ڈیٹابیس، git ریپوزٹری، انفراسٹرکچر (ڈیسک ٹاپ ایپ یا self-hosting)
2. ویب ایپس کی **locale routing**، جیسے `--routing` کے ساتھ۔
3. **آپ اپنا مواد کیسے ڈکلیئر کرتے ہیں**، جیسے `--content` کے ساتھ: ترتیب، اس کا فارمیٹ اور JSON کیٹلاگز کے لیے میسج سنٹیکس۔

کسی موجودہ i18n لائبریری کے ملنے پر routing اور مواد کے سوالات چھوڑ دیے جاتے ہیں، کیونکہ وہ اپنی routing اور اپنے کیٹلاگز برقرار رکھتی ہے۔

`--interactive` کو ٹرمینل درکار ہے۔ اس کے بغیر (AI ایجنٹ، CI job) کمانڈ ناکام ہو جاتی ہے اور اس کی جگہ چلانے کے لیے [سب کمانڈز](#ایک-ایک-مرحلہ-کر-کے-سیٹ-اپ) دکھاتی ہے۔

## اختیارات

- `--project-root [projectRoot]`: پروجیکٹ کی روٹ۔ ڈیفالٹ طور پر، ورکنگ ڈائریکٹری سے شروع کر کے `package.json` والا قریب ترین فولڈر۔
- `-i, --interactive`: چیک لسٹ سے سیٹ اپ کے مراحل منتخب کریں، [انٹرایکٹو موڈ](#انٹرایکٹو-موڈ) دیکھیں۔
- `--routing <routing>`: آپ کے URLs میں locale کیسے ظاہر ہوتی ہے:
  - `prefix-no-default` (ڈیفالٹ): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`، locale کسی cookie یا header سے آتی ہے
  - `search-params`: `/about?locale=fr`
  - `none`: نہ proxy نہ locale سیگمنٹ، locale آپ خود سنبھالتے ہیں
- `--content <layout>`: آپ اپنا مواد کیسے ڈکلیئر کرتے ہیں:
  - `multilingual`: کمپوننٹ کے ساتھ `{fileName}.content.{ts,json}`، تمام locales ایک فائل میں (`compiler.output` سیٹ ہوتا ہے)
  - `per-locale`: کمپوننٹ کے ساتھ `{fileName}.{locale}.content.{ts,json}` (`compiler.output` اور `dictionary.locale` سیٹ ہوتے ہیں)
  - `centralized`: ہر locale کے لیے ایک `/locales/{locale}.{json,po}` کیٹلاگ (`syncJSON` / `syncPO` پلگ ان شامل ہوتا ہے)
  - `namespaces`: `/locales/{locale}/{namespace}.{json,po}` کیٹلاگز (`syncJSON` / `syncPO` پلگ ان شامل ہوتا ہے)
- `--content-format <format>`: `--content` کے ساتھ۔ `multilingual` / `per-locale` کے لیے `ts` یا `json`، `centralized` / `namespaces` کے لیے `json` یا `po`۔ ڈیفالٹ پہلا ہے۔
- `--message-format <format>`: JSON میں `--content centralized` یا `namespaces` کے ساتھ۔ کیٹلاگز کا میسج سنٹیکس: `icu` (ڈیفالٹ)، `i18next`، `vue-i18n` یا `intlayer`۔
- `--no-gitignore`: `.intlayer` کو `.gitignore` میں شامل نہ کریں۔
- `--no-framework-setup`: صرف پیکجز انسٹال کریں۔
- `--no-eslint`: Intlayer کے lint رولز فعال نہ کریں۔
- `--no-prettier`: Intlayer کا Prettier پلگ ان شامل نہ کریں۔
- `--no-github-actions`: `--interactive` کے ساتھ، GitHub Actions workflows کبھی نہ بنائیں، چاہے وہ منتخب ہوں۔

## ایک ایک مرحلہ کر کے سیٹ اپ

`--interactive` چیک لسٹ کے ہر مرحلے کی اپنی سب کمانڈ ہے۔ جب ان کی ویلیوز flags کے طور پر دی جائیں تو یہ کوئی سوال نہیں پوچھتیں، اس لیے آپ انہیں کسی AI ایجنٹ یا CI job سے چلا سکتے ہیں۔

| کمانڈ                                                                          | کیا سیٹ اپ کرتی ہے                                                                                        |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | غائب Intlayer پیکجز انسٹال کرتی ہے اور پرانے اپ ڈیٹ کرتی ہے                                               |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | کنفیگریشن فائل، TypeScript، `.gitignore` اور [فریم ورک سیٹ اپ](#فریم-ورک-سیٹ-اپ)                          |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | AI پرووائیڈر کا SDK انسٹال کرتی ہے، اس کے ماڈلز دکھاتی ہے اور API key کو `.env` میں محفوظ کرتی ہے         |
| `intlayer init github-actions`                                                 | `fill` اور `test` GitHub Actions workflows                                                                |
| `intlayer init vscode-extension`                                               | `.vscode/extensions.json` میں Intlayer ایکسٹینشن تجویز کرتی ہے                                            |
| `intlayer init lsp`                                                            | `.vscode/settings.json` میں Intlayer language server                                                      |
| `intlayer init eslint`                                                         | Intlayer کے lint رولز (ESLint / oxlint)، اگر پروجیکٹ پہلے سے lint کرتا ہے                                 |
| `intlayer init prettier`                                                       | Intlayer کا Prettier پلگ ان، اگر پروجیکٹ پہلے سے Prettier سے فارمیٹ کرتا ہے                               |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | AI ایجنٹ skills کی شکل میں Intlayer ڈاکیومنٹیشن                                                           |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Intlayer MCP سرور                                                                                         |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Intlayer براؤزر ایکسٹینشن کا اسٹور پیج کھولتی ہے                                                          |
| `intlayer init studio`                                                         | آپ کے براؤزر سے Intlayer Studio میں لاگ ان کرتی ہے اور کریڈینشلز `.env` میں محفوظ کرتی ہے                  |
| `intlayer init editor`                                                         | `intlayer-editor` کو dev dependency کے طور پر انسٹال کرتی ہے اور کنفیگریشن میں ایڈیٹر فعال کرتی ہے        |
| `intlayer init analytics`                                                      | `@intlayer/analytics` انسٹال کرتی ہے تاکہ دکھایا جانے والا کانٹینٹ ٹریک ہو اور اس پر A/B ٹیسٹ چلائے جا سکیں |
| `intlayer init database`                                                       | ایپ کا ڈیٹا کثیر لسانی ٹیبلز میں رکھنے کے لیے `@intlayer/db` اور `zod` انسٹال کرتی ہے                     |
| `intlayer init repository`                                                     | آپ کے براؤزر سے آپ کی git ریپوزٹری کو Studio پروجیکٹ سے جوڑتی ہے اور اس کی build سیٹنگز سیٹ کرتی ہے       |
| `intlayer init infra --mode <desktop/docker/compose>`                          | ڈیسک ٹاپ ایپ یا self-hosted stack                                                                         |

### AI ایجنٹ یا CI job سے

AI ایجنٹ کے shell میں ٹرمینل نہیں ہوتا، اس لیے وہ سوالات کے جواب نہیں دے سکتا۔ ڈیفالٹ کمانڈ چلائیں، پھر ضرورت کے مطابق سب کمانڈز:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

ٹرمینل کے بغیر:

- `init skills` آپ کے stack سے مطابقت رکھنے والی skills انسٹال کرتی ہے، جب تک `--skills` سیٹ نہ ہو (مثلاً `--skills Usage Content React`)۔
- `init skills` اور `init mcp` پہچانا گیا AI پلیٹ فارم (Claude Code، Cursor، VS Code، Windsurf، …) استعمال کرتی ہیں، جب تک `--platform` سیٹ نہ ہو، اور کوئی پلیٹ فارم نہ ملنے پر پلیٹ فارمز کی فہرست کے ساتھ ناکام ہو جاتی ہیں۔
- `init mcp` `stdio` transport استعمال کرتی ہے، جب تک `--transport` سیٹ نہ ہو۔
- `init infra` کے لیے `--mode` ضروری ہے، اور `init extension` صرف اسٹور لنکس دکھاتی ہے، جب تک `--browser` سیٹ نہ ہو۔

MCP سرور ہمیشہ پروجیکٹ کے اندر کنفیگر ہوتا ہے (Claude Code کے لیے `.mcp.json` میں)۔

## مثالیں

```bash
# ہر URL کے شروع میں locale لگائیں
npx intlayer init --routing prefix-all

# ہر کمپوننٹ کے لیے ایک .content.ts فائل، تمام locales کے ساتھ
npx intlayer init --content multilingual --content-format ts

# i18next سنٹیکس میں لکھے گئے مرکزی JSON کیٹلاگز
npx intlayer init --content centralized --message-format i18next

# monorepo کا ایک پیکج
npx intlayer init --project-root ./apps/web

# .gitignore کو جوں کا توں رہنے دیں
npx intlayer init --no-gitignore
```

### انفراسٹرکچر سیٹ اپ کریں (ڈیسک ٹاپ ایپ یا self-hosting)

```bash
npx intlayer init infra
```

ہوسٹ کیا گیا انسٹالر (`https://intlayer.org/install.sh`، یا Windows پر `install.ps1`) ڈاؤن لوڈ کر کے چلاتی ہے، جو پوچھتا ہے کہ آپ Intlayer کیسے چلانا چاہتے ہیں:

- **ڈیسک ٹاپ ایپ**: آپ کی مشین پر نیٹو ڈیش بورڈ انسٹال کرتی ہے، جو Intlayer Cloud سے جڑا ہوتا ہے۔
- **آل اِن ون Docker**: ڈیش بورڈ + API + MongoDB + Redis + MinIO ایک ہی کنٹینر میں۔
- **Docker Compose**: ہر سروس کے لیے ایک کنٹینر، قابلِ توسیع self-hosting کے لیے۔

`--mode` سے مینو چھوڑ دیں:

```bash
npx intlayer init infra --mode compose
```

انسٹالر کی سیٹنگز کے لیے [`init infra` ریفرنس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/cli/infra.md) دیکھیں، اور ہر موڈ کیا سیٹ اپ کرتا ہے اس کے لیے [self-hosting گائیڈ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ur/self_hosting.md)۔

## مثالی آؤٹ پٹ

Vite + React پروجیکٹ میں:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## نوٹس

- کمانڈ idempotent ہے: آپ اسے محفوظ طریقے سے دوبارہ چلا سکتے ہیں، جو پہلے سے سیٹ اپ ہے اسے یہ چھوڑ دیتی ہے۔
- موجودہ کنفیگریشن فائل کبھی اوور رائٹ نہیں ہوتی۔
- `include` array کے بغیر `tsconfig.json` فائلیں (references والی solution طرز کی کنفیگریشنز) چھوڑ دی جاتی ہیں۔
- اگر پروجیکٹ کی روٹ میں `package.json` نہ ملے تو کمانڈ ایرر کے ساتھ رک جاتی ہے۔
