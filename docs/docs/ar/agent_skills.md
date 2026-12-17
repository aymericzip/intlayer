---
createdAt: 2026-02-09
updatedAt: 2026-12-17
priority: 6
title: "مهارات Intlayer لوكلاء البرمجة بالذكاء الاصطناعي"
description: "امنح وكيل البرمجة بالذكاء الاصطناعي مهارات Intlayer: أدلة إعداد للمحتوى والبيانات الوصفية وخرائط الموقع وserver actions."
keywords:
  - Intlayer
  - Agent Skills
  - وكيل الذكاء الاصطناعي
  - التدويل
  - الوثائق
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "سجل البدء"
author: aymericzip
---

# Agent Skills

## الإعداد

### استخدام CLI

أمر `intlayer init skills` هو أسهل طريقة لإعداد Agent Skills في مشروعك. يقوم باكتشاف بيئتك وتثبيت ملفات التهيئة اللازمة للمنصات التي تفضّلها.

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

### استخدام Vercel Skill SDK

```bash
npx skills add aymericzip/intlayer-skills
```

### استخدام إضافة VS Code

1. افتح لوحة الأوامر (Ctrl+Shift+P أو Cmd+Shift+P).
2. اكتب `Intlayer: Setup AI Agent Skills`
3. اختر المنصة التي تستخدمها (مثل `VS Code` و `Cursor` و `Windsurf` و `OpenCode` و `Claude Code` و `GitHub Copilot Workspace` إلخ).
4. اختر Agent Skills التي تريد تثبيتها (مثل `Next.js` و `React` و `Vite` و `Compiler` و `Configuration`).
5. اضغط على Enter.

## قائمة Agent Skills

**intlayer-config**

- يُمكّن الوكيل من فهم إعدادات i18n الخاصة بمشروعك، مما يسمح له بتكوين اللغات وأنماط التوجيه واستراتيجيات التراجع بدقة.

**intlayer-cli**

- يسمح للوكيل بإدارة دورة حياة الترجمة بشكل مستقل، بما في ذلك تدقيق الترجمات المفقودة، وبناء القواميس، ومزامنة المحتوى عبر سطر الأوامر.

**intlayer-angular**

- يزود الوكيل بخبرة محددة في إطار العمل لتنفيذ أنماط i18n التفاعلية والإشارات بشكل صحيح وفقًا لأفضل ممارسات Angular.

**intlayer-astro**

- يوفر للوكيل المعرفة للتعامل مع الترجمات من جانب الخادم وأنماط التوجيه المحلية الفريدة في نظام Astro البيئي.

**intlayer-content**

- يعلم الوكيل كيفية استخدام عقد المحتوى المتقدمة - مثل الجمع والشروط و markdown - لإنشاء قواميس غنية وديناميكية ومحلية.

**intlayer-next-js**

- يمنح الوكيل العمق اللازم لتنفيذ i18n عبر مكونات Next.js من جانب الخادم والعميل، مما يضمن تحسين محركات البحث والتوجيه المحلي السلس.

**intlayer-react**

- يوفر معرفة متخصصة للوكيل لتنفيذ مكونات وخطافات i18n التصريحية بكفاءة داخل أي بيئة تعتمد على React.

**intlayer-preact**

- يحسن قدرة الوكيل على تنفيذ i18n لـ Preact، مما يسمح له بكتابة مكونات خفيفة ومحلية باستخدام الإشارات والأنماط التفاعلية الفعالة.

**intlayer-solid**

- يُمكّن الوكيل من الاستفادة من التفاعل الدقيق لـ SolidJS لإدارة المحتوى المحلي عالي الأداء.

**intlayer-svelte**

- يعلم الوكيل كيفية استخدام مخازن Svelte والصيغة الاصطلاحية للمحتوى المحلي التفاعلي والآمن برمجياً عبر تطبيقات Svelte و SvelteKit.

**intlayer-remote-content**

- يسمح للوكيل بدمج وإدارة المحتوى عن بُعد، مما يُمكّنه من التعامل مع سير عمل المزامنة المباشرة والترجمة عن بُعد عبر Intlayer CMS.

**intlayer-usage**

- يوحد نهج الوكيل في هيكل المشروع وإعلان المحتوى، مما يضمن اتباعه لأكثر تدفقات العمل كفاءة لمشروع i18n الخاص بك.

**intlayer-vue**

- يزود الوكيل بأنماط محددة في Vue - بما في ذلك Composables ودعم Nuxt - لبناء تطبيقات ويب حديثة ومحلية.

**intlayer-compiler**

- يبسط سير عمل الوكيل من خلال تمكين استخراج المحتوى التلقائي، مما يسمح له بكتابة سلاسل قابلة للترجمة مباشرة في التعليمات البرمجية الخاصة بك دون ملفات قاموس يدوية.

**intlayer-bundle-optimization**

- يعلّم الوكيل كيفية تقليل حجم الحزمة بحذف حقول القواميس غير المستخدمة عبر `build.purge`، وتقصير أسماء المفاتيح عبر `build.minify`، واختيار طريقة تحميل القواميس عبر `importMode`.

**intlayer-dynamic-dictionaries**

- يعلّم الوكيل كيفية تجميع ملفات محتوى متعددة تحت مفتاح قاموس واحد واستخدام `useIntlayer` لاختيار عنصر من مجموعة عبر `item` أو نسخة بديلة من المحتوى عبر `variant`.

**intlayer-lit**

- يُعلّم الوكيل كيفية ترجمة مكونات الويب في Lit باستخدام ReactiveControllers `useIntlayer` و`useLocale`.

**intlayer-vanilla**

- يُمكّن الوكيل من توطين صفحات JavaScript / TypeScript البسيطة باستخدام `vanilla-intlayer`، مع أداة تجميع (bundler) أو بدونها.

**intlayer-remix**

- يمنح الوكيل middleware الموجّه (router) في Remix 3 وخطافات `useIntlayer` / `useLocale` المرتبطة بنطاق الطلب.

**intlayer-backend**

- يُجهّز الوكيل لترجمة استجابات الخادم في Express وFastify وHono وNestJS وAdonisJS وElysia من خلال نمط مشترك واحد يجمع middleware + `t` / `getIntlayer`.

**intlayer-dev-tools**

- يتيح للوكيل إعداد أدوات Intlayer حول الكود الخاص بك: قواعد ESLint للسلاسل النصية المكتوبة مباشرة في الكود، وخادم اللغة (Language Server)، وإضافات VS Code وChrome، وخادم MCP، وفحوصات الترجمة في CI/CD.

**intlayer-markdown**

- يُعلّم الوكيل كيفية تعريف محتوى Markdown (`md()`، وملفات `.content.md`، والملفات الخارجية) وعرضه باستخدام مكونات MDX، و`MarkdownProvider` عام، وSuspense، والتحليل من جانب الخادم.

**intlayer-compat**

- يُرشد الوكيل خلال الانتقال من i18next أو react-i18next أو next-intl أو next-i18next أو react-intl أو vue-i18n أو Lingui باستخدام محولات توافق تحافظ على الـ API الأصلية، فلا حاجة لإعادة كتابة استدعاءات الترجمة.

**intlayer-database**

- يعلّم الوكيل كيفية تعريف جداول متعددة اللغات باستخدام Zod، وقراءة بياناتها وكتابتها باستخدام `@intlayer/db`، وترجمتها عبر Auto Fill، وتمكين المستخدمين من تعديل سجلاتهم من المتصفح.

**intlayer-analytics**

- يعلّم الوكيل كيفية قياس مشاهدات الصفحات والمحتوى المعروض باستخدام `@intlayer/analytics`، وإجراء اختبارات A/B على متغيرات المحتوى عبر `useExperiment` و`useConversion`، وقراءة النتائج لكل متغير.

**intlayer-feature-flags**

- يعلّم الوكيل كيفية تعريف أعلام الميزات وتحديد أنواعها في `intlayer.config.ts`، وقراءة قيمها باستخدام `useFlag` أو `getFlag` في أي إطار عمل، وتغييرها من نظام إدارة المحتوى عبر Live Sync دون إعادة بناء التطبيق.
