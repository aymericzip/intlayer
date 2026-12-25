---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: قراءة الإعدادات وإرسالها"
description: "استخدم واجهة سطر أوامر Intlayer لعرض إعداداتك النهائية وإرسالها إلى Intlayer Studio لتبقى لوحة التحكم والمشروع متزامنين."
keywords:
  - التكوين
  - الإعداد
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "توثيق `system.dir` الذي يحل محل مجلدات `system`. تحويل `codeDir` و`excludedPath` إلى `code` و`exclude` في قواعد المحتوى ضمن `configuration migrate`. تحويل `content` و`compiler` و`dictionary.fill` وإضافات sync إلى قواعد محتوى في `configuration migrate`، وإضافة `configuration explain`. إضافة الأمر `configuration migrate`"
author: aymericzip
---

# إدارة التكوين

## الحصول على التكوين

يعرض الأمر `configuration get` تكوين Intlayer النهائي، بما في ذلك إعدادات اللغة (locale). استخدمه للتحقق من إعداداتك.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## الأسماء المستعارة:

- `npx intlayer config get`
- `npx intlayer conf get`

## الوسائط:

- **`--env`**: تحديد البيئة (مثل `development`، `production`).
- **`--env-file`**: توفير ملف بيئة مخصص لتحميل المتغيرات منه.
- **`--base-dir`**: تحديد الدليل الأساسي للمشروع.
- **`--verbose`**: تمكين التسجيل التفصيلي لأغراض التصحيح. (افتراضيًا true باستخدام CLI)
- **`--no-cache`**: تعطيل التخزين المؤقت.
- **`--ci`**: ينفّذ الأمر في كل مشروع Intlayer في الـ monorepo (أو في المشروع الحالي فقط عند التشغيل من مجلد مشروع). يمكن حقن بيانات اعتماد لكل مشروع عبر `INTLAYER_PROJECT_CREDENTIALS`، وهو كائن JSON يربط مسار كل مشروع بـ `{ "clientId", "clientSecret" }`.

## دفع التكوين

يرفع الأمر `configuration push` تكوينك إلى Intlayer Studio والمحرر، ومعه feature flags وجداول قاعدة البيانات إن وُجدت. وهو ضروري لاستخدام القواميس البعيدة في محرر Intlayer المرئي.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## الأسماء المستعارة:

- `npx intlayer config push`
- `npx intlayer conf push`

## الوسائط:

- **`--env`**: تحديد البيئة (مثل `development`، `production`). مع `--env staging`، يُحفظ التكوين في [بيئة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments) `staging` فقط. افتراضيًا يُحدَّث المشروع نفسه.
- **`--env-file`**: توفير ملف بيئة مخصص لتحميل المتغيرات منه.
- **`--base-dir`**: تحديد الدليل الأساسي للمشروع.
- **`--verbose`**: تمكين التسجيل التفصيلي لأغراض التصحيح. (افتراضيًا true باستخدام CLI)
- **`--no-cache`**: تعطيل التخزين المؤقت.
- **`--ci`**: ينفّذ الأمر في كل مشروع Intlayer في الـ monorepo (أو في المشروع الحالي فقط عند التشغيل من مجلد مشروع). يمكن حقن بيانات اعتماد لكل مشروع عبر `INTLAYER_PROJECT_CREDENTIALS`، وهو كائن JSON يربط مسار كل مشروع بـ `{ "clientId", "clientSecret" }`.
- **`--dry-run`**: يعرض تغييرات جداول قاعدة البيانات دون تطبيقها. لا يُدفع التكوين ولا feature flags.
- **`--force`**: يطبّق تغييرات الجداول غير المتوافقة. تُعلَّم السجلات التي لا تستوفي الـ schema الجديد بأنها غير صالحة.

بعد الدفع يصبح مشروعك متصلًا بـ Intlayer Studio، فتستطيع فرقك إدارة قواميسه.

## ترحيل التكوين

ينقل الأمر `configuration migrate` مفاتيح v9 في ملف الإعداد إلى أماكنها في v10. يعدّل الملف في مكانه ويحافظ على كل قيمة كما كُتبت، بما في ذلك مراجع `process.env` والتعليقات. يقرأ ملفات TypeScript وJavaScript وJSON (`.json`، `.jsonc`، `.json5`، `.intlayerrc`)، ويرحّل أيضًا ملفات workspaces داخل المشروع.

عند الترقية من v9، شغّل بدلًا من ذلك `npx intlayer@latest upgrade`: فهو يرقّي الحزم ثم ينفّذ هذا الترحيل.

- تعيد الهجرة تسمية `cms` إلى `studio` و`liveSync` إلى `liveContent`. إذا وُجد القسمان معًا، فإنها تتركهما كما هما لتدمجهما يدويًا.
- تنتقل `build.outputFormat` إلى `system`. أما `codeDir` و`excludedPath`، في `content` أو `build` أو `system`، فتصبحان `code` و`exclude` في قواعد المحتوى: لا تتحول إلى قواعد إلا مجلدات الكود الموجودة خارج المشروع، وتُحذف البقية لأن المشروع يُقرأ دائمًا.
- تصبح مجلدات `system` (`dictionariesDir` و`mainDir` و`cacheDir`…) `system.dir` عندما تشترك في المجلد الأب نفسه، وتُحذف عندما تبقى على قيمتها الافتراضية.
- تنتقل مفاتيح `editor` إلى `auth` و`studio` و`liveContent`.
- تصبح `content.contentDir` و`compiler.output` و`compiler.dictionaryKeyPrefix` و`dictionary.fill` [قواعد محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md). وينتقل `watch` و`formatCommand` إلى `build`.
- تصبح إضافات `syncJSON` و`syncPO` و`loadJSON` و`loadPO` قواعد محتوى، وتُحذف عمليات import الخاصة بها، وتُعرض قائمة بالحزم الواجب إزالتها. تصبح `format: 'icu'` هي `next-intl` أو `react-intl` أو `lingui` عندما تكون واحدة فقط منها مثبّتة.
- ما لا يمكن تحويله، مثل `contentDir` المحسوب وقت التشغيل، يبقى في مكانه ويُبلَّغ عنه مع السبب.

الإعداد الذي لا يحتوي على `content` لا يُضاف إليه شيء: تُقرأ جميع ملفات `.content.*` افتراضيًا. إعادة تشغيل الأمر لا تغيّر شيئًا.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## الأسماء المستعارة:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## الوسائط:

- **`--file`**: ملف الإعداد المراد ترحيله، بالنسبة للمجلد الأساسي، مثل preset (الافتراضي: ملف إعداد المشروع وworkspaces الخاصة به).
- **`--dry-run`**: يعرض التغييرات دون كتابة الملف.
- **`--base-dir`**: تحديد الدليل الأساسي للمشروع.

## شرح ملف

يعرض الأمر `configuration explain` أي [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) تنطبق على مكوّن أو ملف محتوى، والقواعد المستبعدة ولماذا، وأين يذهب محتواه. تُختار القواعد حسب الدقة وليس الترتيب: استخدمه عندما تتداخل قاعدتان.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

بالنسبة لملف رسائل، يطبع قاعدته وصيغة رسائله وما إذا كان كل مفتاح علوي قاموسًا.

## الوسائط:

- **`<file>`**: مكوّن أو ملف محتوى، بالنسبة للمجلد الأساسي.
- **`--base-dir`**: تحديد الدليل الأساسي للمشروع.
