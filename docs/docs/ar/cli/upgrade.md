---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - ترقية حزم Intlayer
description: تعرف على كيفية استخدام أمر upgrade في Intlayer CLI لترقية كل حزمة Intlayer في مشروعك أو monorepo، وترحيل ملفات الإعداد وملفات المحتوى.
keywords:
  - CLI
  - Upgrade
  - ترقية
  - Packages
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "إزالة حزم Intlayer المهملة. تحويل ملفات تعريف المحتوى إلى صيغة `$`. ترحيل ملفات الإعداد إلى v10. إزالة plugins المزامنة المحوَّلة إلى قواعد محتوى. تحديث مهارات Intlayer المثبَّتة"
  - version: 9.8.1
    date: 2026-11-13
    changes: "تثبيت إضافات lint / Prettier وتسجيلها، وتحديث إدخالات خادم MCP"
  - version: 9.5.8
    date: 2026-09-23
    changes: "إضافة أمر upgrade"
author: aymericzip
---

# ترقية حزم Intlayer

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

يسرد الأمر `upgrade` حزم Intlayer المعلنة في كل `package.json` في مشروعك، بما في ذلك workspaces الـ monorepo، ويرقّيها إلى أحدث إصدار منشور: تكاملات أطر العمل، و`eslint-plugin-intlayer`، و`prettier-plugin-intlayer`، و`intlayer-editor`، و`@intlayer/mcp`، وكل حزم `@intlayer/*` الأخرى. ثم يرحّل ملفات الإعداد وملفات تعريف المحتوى، ويحدّث الأدوات المحيطة بها.

> **هل تنتقل من v9 إلى v10؟** شغّل `npx intlayer@latest upgrade`. بدون `@latest` يعمل CLI الإصدار v9 المثبّت، وهو لا يرحّل الإعداد ولا ملفات المحتوى. راجع [ملاحظات الترحيل إلى v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/releases/v10.md#الترحيل-بأمر-واحد).

## الوسيطات:

- `--project-root [projectRoot]` - اختياري. دليل جذر المشروع. افتراضيًا، يبدأ الأمر من أقرب `package.json` أعلى دليل العمل الحالي.
- `--dry-run` - اختياري. يسرد الحزم مع إصدارها المستهدف، ومفاتيح الإعداد وملفات المحتوى المراد ترحيلها، ومهارات Intlayer القديمة، دون تعديل أي ملف.
- `--tag <tag>` - اختياري. npm dist-tag للترقية إليه (على سبيل المثال `canary`). الافتراضي هو `latest`.
- `--no-eslint` - اختياري. لا يثبّت ولا يسجّل قواعد lint الخاصة بـ Intlayer.
- `--no-prettier` - اختياري. لا يثبّت ولا يسجّل إضافة Prettier الخاصة بـ Intlayer.

## ما يقوم به:

1. **يسرد حزم Intlayer** - يفحص كل `package.json` في المشروع (متجاوزًا `node_modules` ومخرجات البناء) بحثًا عن تبعيات و devDependencies الخاصة بـ `intlayer` و `@intlayer/*` و `*-intlayer` و `intlayer-*`.
2. **يجلب الإصدار المستهدف** - يقرأ إصدار الـ dist-tag المحدد (افتراضيًا `latest`) لكل حزمة من سجل npm.
3. **يعيد كتابة النطاقات** - يحدّث كل نطاق قديم في مكانه، مع الحفاظ على المعامل الخاص به (`^` أو `~` أو لا شيء) ومسافات بادئة الملف. يُستبدل الـ dist-tag (`latest`، `canary`) بنطاق `^`: يحتفظ npm للوسم بأي إصدار مثبّت أو مخزّن مؤقتًا، لذا قد تبقى الحزم السابقة في مكانها على CI. الحزم التي لم تعد جزءًا من Intlayer، مثل `@intlayer/dictionaries-entry` أو `@intlayer/chokidar` أو `intlayer-cli`، تُزال من `package.json`: فحزمة `intlayer` توفّر بالفعل ما كانت تقدّمه.
4. **يثبت مرة واحدة** - ينفذ عملية تثبيت واحدة من جذر مساحة العمل (أقرب دليل يحتوي على lock file)، باستخدام مدير الحزم المالك لملف القفل:

| ملف القفل (Lock file)           | الأمر           |
| ------------------------------- | -------------- |
| `bun.lock` / `bun.lockb`        | `bun install`  |
| `pnpm-lock.yaml`                | `pnpm install` |
| `yarn.lock`                     | `yarn install` |
| `package-lock.json` أو بدون قفل | `npm install`  |

إذا لم يكن هناك ملف قفل، فسيتم استخدام حقل `packageManager` في `package.json` (على سبيل المثال `"bun@1.2.0"`) قبل الرجوع إلى npm.

النطاقات التي لا تشير إلى السجل، مثل `workspace:*` أو `file:` أو `link:` أو `catalog:` أو عناوين git URL، لا يتم تعديلها أبدًا.

5. **ملفات الإعداد** - يرحّل ملف `intlayer.config.*` أو `.intlayerrc` الخاص بالمشروع وبكل workspace إلى المفاتيح الحالية، كما يفعل [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/configuration.md#ترحيل-التكوين). عندما يحوّل كل plugins `syncJSON`, `loadJSON`, `syncPO` أو `loadPO` إلى قواعد محتوى، تُحذف `@intlayer/sync-json-plugin` أو `@intlayer/sync-po-plugin` من `package.json` ويُشغَّل التثبيت مرة أخرى. وتبقى الحزمة إذا كان ملف آخر في المشروع ما زال يذكرها.
6. **تعريفات المحتوى** - يحوّل عقد المحتوى في كل ملف `.json` و`.jsonc` و`.json5` و`.yaml` و`.yml` في المشروع (تعريفات `.content.*` ومصادر قواعد المحتوى على السواء)، من صيغة `nodeType` في v9 إلى [صيغة `$`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/releases/v10.md#عقد-المحتوى-تستخدم-صيغة-الدولار): يصبح `{ "nodeType": "translation", "translation": { … } }` هو `{ "$t": { … } }`. تُحفظ التعليقات وترتيب المفاتيح. وإذا تعذّر ذلك في ملف ما، يُعاد طبعه من بياناته مع تحذير. أما الكائنات المكتوبة يدويًا باستخدام `nodeType` في ملف `.content.ts` أو `.content.js` فتُسرد مع ملفها وسطرها دون إعادة كتابتها: استبدلها بالدالة المقابلة (`t()`، `enu()`…). الملفات المكتوبة بالفعل بصيغة `$` تبقى دون تغيير.
7. **إضافات lint وPrettier** - عندما يستخدم المشروع ESLint / oxlint للـ lint أو Prettier للتنسيق، يثبّت `eslint-plugin-intlayer` / `prettier-plugin-intlayer` إن كانا غير موجودين ويسجّلهما: `...intlayer.configs.recommended` في flat config الخاص بـ ESLint، والقواعد في `.oxlintrc.json`، والإضافة في إعداد Prettier (JSON أو YAML أو JavaScript أو TypeScript). أما الإعداد الذي لا يمكن تعديل شكله بأمان، فيعرض snippet للصقه.
8. **خادم MCP** - يوجّه مدخلات Intlayer MCP من نوع stdio في المشروع (`.mcp.json`، `.cursor/mcp.json`، `.vscode/mcp.json`…) إلى `@intlayer/mcp@<tag>`، ليشغّل `npx` الخادم المحدَّث بدلًا من نسخة مخزّنة مؤقتًا.
9. **المهارات (Skills)** - يبحث عن مهارات Intlayer (`intlayer-usage`، `intlayer-react`…) التي ثبّتها [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md) في مجلد كل أداة ذكاء اصطناعي (`.claude/skills`، `.cursor/skills`، `.agents/skills`…)، بما في ذلك مساحات العمل. تُعاد كتابة الملفات التي تختلف عن الإصدار الحالي، بما فيها مراجع التوثيق، لذا تُستبدل التعديلات التي أجريتها عليها. لا تُضاف أي مهارة جديدة، وتبقى مهاراتك الأخرى دون تغيير.

## أمثلة:

### سرد الترقيات المتاحة دون تطبيقها:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### الترقية إلى إصدار canary:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## مثال للمخرجات:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## ملاحظات:

- شغّل الأمر من جذر المستودع الخاص بك لترقية كل مساحة عمل. شغّله من مساحة عمل معينة لترقية تلك المساحة فقط.
- إذا كان الكود الخاص بك يستورد حزمة مهملة مباشرةً، فحدّث ذلك الـ import: تُزال الحزمة دون فحص ملفاتك المصدرية.
- الحزم التي لا يمكن جلب إصدارها (حزمة خاصة أو غير منشورة) يتم سردها وتُترك دون تغيير. وإذا تعذّر جلبها جميعًا (دون اتصال، أو بسبب proxy، أو dist-tag غير معروف)، يتوقف الأمر قبل كتابة أي ملف.
- تأتي المهارات من إصدار CLI الذي تشغّله. استخدم `npx intlayer@latest upgrade` للحصول على أحدثها.
- إذا فشل التثبيت، فسيتم الاحتفاظ بالنطاقات التي تمت ترقيتها في `package.json`. شغّل أمر التثبيت الخاص بمدير الحزم يدويًا.
