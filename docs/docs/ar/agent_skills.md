---
createdAt: 2026-02-09
updatedAt: 2026-12-26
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

أمر `intlayer init skills` هو أسهل طريقة لإعداد Agent Skills. يكتشف بيئتك ويثبّت ملفات التهيئة التي تحتاجها منصاتك.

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
4. اختر Agent Skills التي تريد تثبيتها (مثل `Next.js` و `React` و `Content` و `Compiler` و `Configuration`).
5. اضغط على Enter.

## قائمة Agent Skills

**intlayer-config**

- يعرّف الوكيل بإعدادات i18n في مشروعك، ليهيئ اللغات وأنماط التوجيه واستراتيجيات الرجوع (fallback) بدقة.

**intlayer-cli**

- يمكّن الوكيل من إدارة الترجمات بنفسه من سطر الأوامر: تدقيق الترجمات المفقودة وبناء القواميس ومزامنة المحتوى.

**intlayer-angular**

- يعلّم الوكيل تنفيذ أنماط i18n التفاعلية والإشارات وفق أفضل ممارسات Angular.

**intlayer-astro**

- يغطي الترجمة من جانب الخادم وأنماط التوجيه المحلي الخاصة بـ Astro.

**intlayer-content**

- يعلّم الوكيل بناء قواميس غنية وديناميكية ومترجمة باستخدام عقد المحتوى مثل صيغ الجمع والشروط و markdown.

**intlayer-next-js**

- يغطي i18n في مكونات الخادم والعميل في Next.js، مع تحسين SEO والتوجيه المحلي.

**intlayer-react**

- يغطي مكونات وخطافات i18n التصريحية في أي بيئة قائمة على React.

**intlayer-preact**

- يعلّم الوكيل كتابة مكونات Preact خفيفة ومترجمة باستخدام الخطاف `useIntlayer`.

**intlayer-solid**

- يستفيد من التفاعلية الدقيقة في SolidJS لمحتوى محلي عالي الأداء.

**intlayer-svelte**

- يعلّم الوكيل استخدام Svelte stores وبناء جملة اصطلاحي لمحتوى محلي تفاعلي وآمن من حيث النوع في تطبيقات Svelte و SvelteKit.

**intlayer-remote-content**

- يمكّن الوكيل من دمج المحتوى البعيد وإدارته، بما في ذلك المزامنة المباشرة والترجمة عن بُعد عبر Intlayer Studio.

**intlayer-usage**

- يعلّم الوكيل أكفأ بنية للمشروع وسير عمل للإعلان عن المحتوى في i18n.

**intlayer-vue**

- يغطي أنماط Vue، ومنها Composables ودعم Nuxt، لتطبيقات ويب مترجمة.

**intlayer-compiler**

- يكتب الوكيل النصوص القابلة للترجمة مباشرة في كودك: يُستخرج المحتوى تلقائيًا دون ملفات قواميس يدوية.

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

- يعلّم الوكيل تتبع مشاهدات الصفحات والمحتوى المعروض باستخدام `@intlayer/analytics`، وتتبع الأهداف عبر `useTracker`، وقراءة نتائج اختبارات A/B لكل متغير.

**intlayer-feature-flags**

- يعلّم الوكيل كيفية تعريف أعلام الميزات وتحديد أنواعها في `intlayer.config.ts`، وقراءة قيمها باستخدام `useFlag` أو `getFlag` في أي إطار عمل، وتغييرها من نظام إدارة المحتوى عبر Live Content دون إعادة بناء التطبيق.

**intlayer-ab-testing**

- يعلّم الوكيل إجراء اختبار A/B على المحتوى أو الكود: تعريف التجربة، وكتابة متغير لكل مجموعة، واستهداف الزوار، وتتبع الأهداف، وإنهاء الاختبار.

**intlayer-live-content**

- يعلّم الوكيل إعداد `intlayer live` ونشره وتصحيح أخطائه، لتصل تغييرات Studio إلى تطبيق قيد التشغيل دون إعادة بنائه.

## الأسئلة الشائعة

<FAQ>

<Question title="ما وكلاء البرمجة بالذكاء الاصطناعي الذين يمكنهم استخدام Intlayer Agent Skills؟">

يدعم `intlayer init skills` كلًا من Claude Code وCursor وWindsurf وVS Code وGitHub Copilot وOpenCode وCline وContinue وRoo Code وKiro وغيرها. ويكتشف منصتك متى أمكنه ذلك. وإلا فحدّدها بنفسك:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="أين تُثبَّت مهارات Intlayer في مشروعي؟">

كل مهارة هي مجلد يحتوي على ملف `SKILL.md`، ويوضع في مجلد المهارات الخاص بوكيلك: `.claude/skills` لـ Claude Code، و`.cursor/skills` لـ Cursor، و`.windsurf/skills` لـ Windsurf، و`.github/skills` لـ GitHub Copilot. أضفها إلى المستودع عبر commit إذا أردت أن يتبع وكلاء فريقك التعليمات نفسها.

</Question>

<Question title="كيف أحدّث Intlayer Agent Skills بعد ترقية Intlayer؟">

شغّل `npx intlayer upgrade`. فإلى جانب ترحيل الحزم والإعدادات، يحدّث مهارات Intlayer المثبتة مسبقًا في مشروعك ومساحات العمل التابعة له. يمكنك أيضًا تشغيل `npx intlayer init skills` مرة أخرى لإضافة مهارات لم تخترها في المرة الأولى. راجع [أمر upgrade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/upgrade.md).

</Question>

</FAQ>
