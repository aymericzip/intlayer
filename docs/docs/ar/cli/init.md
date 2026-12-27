---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: إعداد Intlayer في مشروعك"
description: "شغّل intlayer init لإضافة Intlayer إلى مشروع موجود: يكتشف إطار العمل أو مكتبة i18n الحالية، ويثبّت الحزم، ويكتب الإعداد ويربط المُجمِّع (bundler)."
keywords:
  - تهيئة
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "يُنشئ init ci خطوط أنابيب GitLab CI وBitbucket Pipelines وCodeberg"
  - version: 10.0.0
    date: 2026-12-19
    changes: "كتابة قواعد محتوى بدلًا من `compiler.output` وإضافات sync"
  - version: 9.12.1
    date: 2026-12-18
    changes: "إضافة init editor. إضافة init database. إضافة init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "توثيق إعداد أطر العمل واكتشاف مكتبات i18n والأسئلة التفاعلية وinit repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "يسجّل init أيضًا إضافات lint / Prettier؛ إضافة init ai؛ تجاهل ملفات .content في مسارات TanStack"
  - version: 9.5.13
    date: 2026-09-29
    changes: "أصبح init يثبّت الحزم ويُعدّ إطار العمل فقط؛ إضافة أمر فرعي لكل خطوة؛ يفشل --interactive دون طرفية"
  - version: 9.5.6
    date: 2026-09-21
    changes: "إضافة الأمر الفرعي init infra"
  - version: 8.6.4
    date: 2026-03-31
    changes: "إضافة خيار --no-gitignore"
  - version: 7.5.9
    date: 2025-12-30
    changes: "إضافة أمر init"
author: aymericzip
---

# تهيئة Intlayer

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

يضيف `intlayer init` مكتبة Intlayer إلى مشروع موجود. يكتشف إطار العمل ومدير الحزم ومكتبة i18n التي تستخدمها بالفعل، ثم يثبّت الحزم ويكتب الإعداد نيابةً عنك. بعد ذلك، اتبع دليل إطار العمل الخاص بك للتصريح عن المحتوى.

كل ما عدا ذلك (الترجمة بالذكاء الاصطناعي، workflows الخاصة بـ CI، الـ skills للوكلاء، خادم MCP، أدوات المحرر، Studio، المحرر المرئي، التحليلات، قاعدة البيانات، البنية التحتية) اختياري: اختره من [قائمة `--interactive`](#الوضع-التفاعلي)، أو شغّل [الأمر الفرعي الخاص به](#الضبط-خطوة-بخطوة).

## جدول المحتويات

<TOC/>

## ماذا يفعل

عند تشغيله من جذر المشروع، يقوم `intlayer init` بما يلي:

1. **يثبّت الحزم** الخاصة بالـ stack لديك (مثل `intlayer` و`react-intlayer` و`vite-intlayer`) ويحدّث حزم Intlayer القديمة.
2. **ينشئ ملف الإعداد**: `intlayer.config.ts`، أو `intlayer.config.mjs` في مشروع JavaScript. لا يُستبدل ملف إعداد موجود أبدًا.
3. **يضبط TypeScript**: يضيف أنواع Intlayer (`.intlayer/**/*.ts`) إلى كل ملف `tsconfig.json`.
4. **يحدّث `.gitignore`**: يضيف المجلد المُولَّد `.intlayer` إلى ملف موجود (تخطَّ ذلك باستخدام `--no-gitignore`).
5. **يربط إطار العمل لديك**، راجع [الجدول أدناه](#ما-يغيره-init-في-المشروع).
6. **يسجّل إضافات lint والتنسيق**: إذا كان المشروع يستخدم ESLint (9+) أو oxlint، أو ينسّق الكود باستخدام Prettier، يثبّت `eslint-plugin-intlayer` / `prettier-plugin-intlayer` ويضيفها إلى إعدادك. إذا تعذّر عليه تعديل ملف إعداد بأمان، يعرض الـ snippet الذي عليك لصقه.

لا يصرّح الإعداد المُولَّد إلا باللغة الإنجليزية، أو بلغات (locales) ملفات الرسائل JSON التي يعثر عليها. أضف لغاتك في `internationalization.locales` ([مرجع الإعداد](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)).

### ما يغيره init في المشروع

| إطار العمل                                                                        | ما يغيّره `init`                                                                                                                                                             |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                                | يغلّف `next.config.ts` بـ `withIntlayer()`، وينشئ `proxy.ts` (`middleware.ts` قبل Next.js 16)، وينقل صفحاتك إلى `app/[locale]` ويغلّف الـ layout الجذري بـ `IntlayerProvider` |
| Next.js Pages Router                                                              | يغلّف `next.config.ts` بـ `withIntlayer()`                                                                                                                                   |
| TanStack Start (React)                                                            | يضيف `intlayer()` إلى `vite.config.ts`، ويتجاهل ملفات `.content` داخل `routes/`، وينقل مساراتك إلى `{-$locale}` ويغلّف المستند الجذري بـ `IntlayerProvider`                  |
| تطبيقات Vite (React، Vue، Svelte، Solid، Preact، Lit، React Router، SvelteKit، …) | يضيف الإضافة `intlayer()` إلى `vite.config.ts`، ومع TanStack Router يتجاهل ملفات `.content` داخل `routes/`                                                                   |
| Nuxt                                                                              | يضيف الوحدة `nuxt-intlayer` إلى `nuxt.config.ts`                                                                                                                            |
| Astro                                                                             | يضيف تكامل `intlayer()` إلى `astro.config.mjs`                                                                                                                              |
| React Native / Expo                                                               | يضيف إضافة Metro الخاصة بـ Intlayer إلى `metro.config.js`، أو ينشئ الملف                                                                                                    |
| Express, Fastify, Hono, Elysia, NestJS (على Express)                              | يسجّل الـ middleware الخاص بـ Intlayer في ملف الدخول للخادم                                                                                                                  |

- لا تُنقل الصفحات والمسارات تحت مقطع اللغة إلا عندما تكون اللغة جزءًا من الرابط ([التوجيه](#الخيارات) `prefix-no-default` أو `prefix-all`).
- الكود الذي لا يمكن تحويله بأمان يبقى كما هو: يعرض الأمر ما يجب إضافته يدويًا.
- يتخطى `--no-framework-setup` إعداد المشروع: ملف الإعداد و`tsconfig.json` و`.gitignore` وملفات إطار العمل.

### الانتقال من مكتبة i18n أخرى

إذا كان المشروع يستخدم مكتبة i18n بالفعل (i18next، react-i18next، next-intl، next-i18next، vue-i18n، `@nuxtjs/i18n`، react-intl، Lingui، svelte-i18n، ngx-translate، …)، يربط `init` مكتبة Intlayer خلفها بدلًا من ذلك:

- يثبّت محوّل التوافق `@intlayer/*` المطابق
- ينقل المكتبة الأصلية إلى `devDependencies`، لأن المحوّل يأخذ مكانها في الـ bundle
- ينشئ `intlayer.config.ts` باللغات التي عُثر عليها و[قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) تشير إلى ملفات رسائلك، مثل `{ format: 'next-intl' }`
- يضيف إضافة المحوّل إلى `vite.config.ts` أو `astro.config.mjs` أو `next.config.ts` أو `nuxt.config.ts`
- يترك المسارات والمزوّدات (providers) والـ layouts كما هي

تستمر استدعاءات الترجمة لديك في العمل كما هي. راجع [دليل الانتقال](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration.md) لكل مكتبة.

## الوضع التفاعلي

```bash
npx intlayer init --interactive
```

يتيح لك `--interactive` (`-i`) اختيار ما تريد إعداده:

1. **قائمة تحقق بخطوات الإعداد**، كلها محددة مسبقًا ما عدا GitHub App وإضافة Chrome والمحرر المرئي والتحليلات وقاعدة البيانات والبنية التحتية (lint وPrettier فقط إذا كان المشروع يستخدمهما بالفعل):
   - **Codebase**: الحزم، إعداد المشروع، الترجمة بالذكاء الاصطناعي، خطوط أنابيب CI، GitHub App
   - **DevTools**: إضافة VS Code، قواعد lint، إضافة Prettier، إضافة Chrome
   - **مساعد البرمجة**: skills الذكاء الاصطناعي، خادم MCP، LSP للمحرر
   - **Studio**: تسجيل الدخول إلى Studio، المحرر المرئي المحلي، التحليلات، قاعدة البيانات، مستودع git، البنية التحتية (تطبيق سطح المكتب أو الاستضافة الذاتية)
2. **توجيه اللغات** لتطبيقات الويب، كما في `--routing`.
3. **طريقة التصريح عن المحتوى**، كما في `--content`: التنظيم وصيغته، وبالنسبة لكتالوجات JSON، صيغة الرسائل.

تُتخطّى أسئلة التوجيه والمحتوى عند اكتشاف مكتبة i18n موجودة، لأنها تحتفظ بتوجيهها وكتالوجاتها الخاصة.

يتطلب `--interactive` طرفية (terminal). بدونها (وكيل ذكاء اصطناعي، مهمة CI)، يفشل الأمر ويعرض [الأوامر الفرعية](#الضبط-خطوة-بخطوة) التي يجب تشغيلها بدلًا منه.

## الخيارات

- `--project-root [projectRoot]`: جذر المشروع. افتراضيًا، أقرب مجلد يحتوي على `package.json`، بدءًا من مجلد العمل الحالي.
- `-i, --interactive`: اختيار خطوات الإعداد من قائمة تحقق، راجع [الوضع التفاعلي](#الوضع-التفاعلي).
- `--routing <routing>`: كيف تظهر اللغة في الروابط:
  - `prefix-no-default` (الافتراضي): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`، تأتي اللغة من cookie أو header
  - `search-params`: `/about?locale=fr`
  - `none`: لا proxy ولا مقطع لغة، تدير اللغة بنفسك
- `--content <layout>`: كيف تصرّح عن المحتوى:
  - `multilingual`: `{fileName}.content.{ts,json}` بجانب المكوّن، كل اللغات في ملف واحد (الافتراضي لـ `ts`، وقاعدة محتوى لـ `json`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` بجانب المكوّن (يضيف قاعدة محتوى)
  - `centralized`: ملف `/locales/{locale}.{json,po}` واحد لكل لغة (يضيف قاعدة محتوى)
  - `namespaces`: ملفات `/locales/{locale}/{namespace}.{json,po}` (يضيف قاعدة محتوى)
- `--content-format <format>`: مع `--content`. `ts` أو `json` لـ `multilingual` / `per-locale`، و`json` أو `po` لـ `centralized` / `namespaces`. الافتراضي هو الأول.
- `--message-format <format>`: مع `--content centralized` أو `namespaces` في JSON. صيغة الرسائل في الملفات، وتُكتب في `format` القاعدة: `icu` (افتراضي) أو `i18next` أو `vue-i18n` أو `intlayer`.
- `--no-gitignore`: عدم إضافة `.intlayer` إلى `.gitignore`.
- `--no-framework-setup`: تخطي إعداد المشروع.
- `--no-eslint`: عدم تفعيل قواعد lint الخاصة بـ Intlayer.
- `--no-prettier`: عدم إضافة إضافة Prettier الخاصة بـ Intlayer.
- `--no-github-actions`: مع `--interactive`، عدم إنشاء خطوط أنابيب CI أبدًا، حتى لو كانت محددة.

## الضبط خطوة بخطوة

لكل خطوة في قائمة `--interactive` أمر فرعي خاص بها. لا تطرح هذه الأوامر أي سؤال عند تمرير قيمها كـ flags، لذا يمكنك تشغيلها من وكيل ذكاء اصطناعي أو مهمة CI (يظل `studio` و`repository` ينتظران متصفحك).

| الأمر                                                                           | ما يعدّه                                                                                                                                                                      |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | يثبّت حزم Intlayer الناقصة ويحدّث القديمة                                                                                                                                      |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | ملف الإعداد، TypeScript، `.gitignore` و[إعداد إطار العمل](#ما-يغيره-init-في-المشروع)                                                                                          |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | يثبّت SDK مزوّد الذكاء الاصطناعي، ويعرض نماذجه ويحفظ مفتاح API في `.env`                                                                                                        |
| `intlayer init ci [--provider <provider>]`                                     | خطوط أنابيب `fill` و`test` لـ `github` أو `gitlab` أو `bitbucket` أو `codeberg`. الافتراضي هو مستضيف الـ remote المسمى `origin`                                               |
| `intlayer init github-app`                                                     | يفتح صفحة تثبيت [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/github_app.md) الذي يضيف خطوط الأنابيب نفسها في pull request. لمستودعات GitHub فقط |
| `intlayer init vscode-extension`                                               | يوصي بإضافة Intlayer في `.vscode/extensions.json`                                                                                                                            |
| `intlayer init lsp`                                                            | خادم اللغة الخاص بـ Intlayer في `.vscode/settings.json`                                                                                                                      |
| `intlayer init eslint`                                                         | قواعد lint الخاصة بـ Intlayer (ESLint / oxlint)، إذا كان المشروع يستخدم linter بالفعل                                                                                        |
| `intlayer init prettier`                                                       | إضافة Prettier الخاصة بـ Intlayer، إذا كان المشروع ينسّق الكود باستخدام Prettier بالفعل                                                                                       |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | توثيق Intlayer على شكل skills لوكلاء الذكاء الاصطناعي                                                                                                                          |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | خادم MCP الخاص بـ Intlayer                                                                                                                                                   |
| `intlayer init extension [--browser <chrome/firefox>]`                         | يفتح صفحة إضافة المتصفح الخاصة بـ Intlayer في المتجر                                                                                                                         |
| `intlayer init studio`                                                         | يسجّل دخولك إلى Intlayer Studio عبر المتصفح ويحفظ بيانات الاعتماد في `.env`                                                                                                    |
| `intlayer init editor`                                                         | يثبّت `intlayer-editor` كاعتماد تطوير ويفعّل المحرر في الإعدادات                                                                                                                |
| `intlayer init analytics`                                                      | يثبّت `@intlayer/analytics` لتتبّع المحتوى المعروض وإجراء اختبارات A/B عليه                                                                                                    |
| `intlayer init database`                                                       | يثبّت `@intlayer/db` و`zod` لتخزين بيانات التطبيق في جداول متعددة اللغات                                                                                                      |
| `intlayer init repository`                                                     | يربط مستودع git الخاص بك بمشروع Studio ويضبط إعدادات الـ build، عبر المتصفح                                                                                                  |
| `intlayer init infra --mode <desktop/docker/compose>`                          | تطبيق سطح المكتب أو stack مستضاف ذاتيًا                                                                                                                                       |

### من وكيل ذكاء اصطناعي أو مهمة CI

لا يملك shell وكيل الذكاء الاصطناعي طرفية، لذا لا يمكنه الإجابة عن الأسئلة. استخدم الأمر الافتراضي، ثم الأوامر الفرعية التي تحتاجها:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

بدون طرفية:

- يثبّت `init skills` الـ skills المناسبة للـ stack لديك، ما لم يُحدَّد `--skills` (مثل `--skills Usage Content React`).
- يستخدم `init skills` و`init mcp` منصة الذكاء الاصطناعي المكتشفة (Claude Code، Cursor، VS Code، Windsurf، …)، ما لم يُحدَّد `--platform`، ويفشلان مع قائمة المنصات إذا لم تُكتشف أي منصة.
- يستخدم `init mcp` النقل `stdio`، ما لم يُحدَّد `--transport`.
- يتطلب `init infra` الخيار `--mode`، ولا يعرض `init extension` سوى روابط المتاجر، ما لم يُحدَّد `--browser`.

يُضبط خادم MCP دائمًا داخل المشروع (لـ Claude Code، في `.mcp.json`).

## أمثلة

```bash
# إضافة اللغة كبادئة لكل رابط
npx intlayer init --routing prefix-all

# ملف .content.ts واحد لكل مكوّن، يحتوي على كل اللغات
npx intlayer init --content multilingual --content-format ts

# كتالوجات JSON مركزية مكتوبة بصيغة i18next
npx intlayer init --content centralized --message-format i18next

# حزمة داخل monorepo
npx intlayer init --project-root ./apps/web

# ترك .gitignore كما هو
npx intlayer init --no-gitignore
```

### إعداد البنية التحتية (تطبيق سطح المكتب أو الاستضافة الذاتية)

```bash
npx intlayer init infra
```

يسألك كيف تريد تشغيل Intlayer، ثم ينزّل المثبّت المستضاف ويشغّله (`https://intlayer.org/install.sh`، أو `install.ps1` على Windows):

- **تطبيق سطح المكتب**: يثبّت لوحة التحكم الأصلية على جهازك، متصلة بـ Intlayer Cloud.
- **Docker الكل في واحد**: لوحة التحكم + API + MongoDB + Redis + MinIO في حاوية واحدة.
- **Docker Compose**: حاوية لكل خدمة، لاستضافة ذاتية قابلة للتوسّع.

تخطَّ القائمة باستخدام `--mode`:

```bash
npx intlayer init infra --mode compose
```

راجع [مرجع `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/infra.md) لإعدادات المثبّت، و[دليل الاستضافة الذاتية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md) لمعرفة ما يعدّه كل وضع.

## مثال على المخرجات

في مشروع Vite + React:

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

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أضيف i18n إلى مشروع Next.js أو Vite أو Nuxt موجود؟">

شغّل `npx intlayer init` من جذر المشروع. يكتشف إطار العمل ومدير الحزم، ويثبّت الحزم، وينشئ `intlayer.config.ts`، ويحدّث `tsconfig.json` و`.gitignore`، ويربط أداة الحزم أو الوحدة. ثم أضف لغاتك إلى `internationalization.locales` وصرّح بمحتواك. أما الكود الذي لا يمكنه تغييره بأمان فيتركه كما هو ويطبع لك التعليمات.

</Question>

<Question title="هل من الآمن تشغيل intlayer init مرتين؟">

نعم. الأمر متساوي القوى (idempotent): يتجاوز التشغيل الثاني ما سبق إعداده، ولا يستبدل أبدًا ملف إعدادات موجودًا. لكنه يرقّي حزم Intlayer القديمة. وإذا أردت تثبيت الحزم دون تغيير ملفات الإعدادات أو `tsconfig.json` أو `.gitignore` أو ملفات إطار العمل، فمرّر `--no-framework-setup`.

</Question>

<Question title="لماذا يفشل intlayer init --interactive في CI أو داخل وكيل ذكاء اصطناعي؟">

تحتاج قائمة `--interactive` إلى terminal لقراءة إجاباتك، ولا تملك مهام CI وأصداف الوكلاء ذلك. شغّل `npx intlayer init` دون هذا الخيار، ثم أضف الخطوات التي تريدها بأوامرها الفرعية، مثل `intlayer init ci` أو `intlayer init mcp --platform Claude`. القيم الممرَّرة كخيارات لا يُطلب إدخالها أبدًا.

</Question>

</FAQ>

## ملاحظات

- الأمر idempotent: يمكنك إعادة تشغيله بأمان، فهو يتخطى ما تم إعداده بالفعل.
- لا يُستبدل ملف إعداد موجود أبدًا.
- تُتخطّى ملفات `tsconfig.json` التي لا تحتوي على مصفوفة `include` (إعدادات من نوع solution مع references).
- ينتهي الأمر بخطأ إذا لم يُعثر على `package.json` في جذر المشروع.
