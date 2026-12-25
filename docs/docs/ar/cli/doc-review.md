---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: مراجعة التوثيق المترجم"
description: تعلّم كيفية مراجعة ملفات التوثيق من حيث الجودة، الاتساق، والكمال عبر اللغات المختلفة.
keywords:
  - مراجعة
  - مستند
  - توثيق
  - ذكاء اصطناعي
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "إضافة العلامة `--ci`"
  - version: 9.0.0
    date: 2026-06-17
    changes: "إضافة خيار --log"
author: aymericzip
---

# مراجعة المستند

يقوم أمر `doc review` بتحليل ملفات التوثيق من حيث الجودة، الاتساق، والكمال عبر اللغات المختلفة.

## النقاط الرئيسية:

- يقسّم ملفات markdown الكبيرة إلى chunks تناسب نافذة سياق نموذج الذكاء الاصطناعي.
- يتخطى الـ chunks المترجمة مسبقًا وغير المعدلة.
- يعالج الملفات واللغات بالتوازي باستخدام قائمة انتظار.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

الخيارات `--doc-pattern` و`--base-locale` و`--locales` مطلوبة. تحذفها الأمثلة أدناه لعرض خيار واحد في كل مرة.

استخدمه للتحقق من صحة الملفات المترجمة مسبقًا. في معظم الحالات:

- استخدم `doc translate` عندما لا يكون الملف المترجم موجودًا بعد.
- استخدم `doc review` عندما يكون موجودًا بالفعل.

> مراجعة ملف كامل تستهلك رموز إدخال (tokens) أكثر من ترجمته، لكن `doc review` يتخطى الأجزاء غير المعدلة.

## الوسائط:

**خيارات قائمة الملفات:**

- **`--doc-pattern [docPattern...]`**: أنماط glob للملفات المراد مراجعتها.

  > مثال: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: أنماط glob للملفات المراد استبعادها.

  > مثال: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: تخطى الملف إذا تم تعديله قبل الوقت المحدد.
  - وقت مطلق، مثل "2025-12-05" (سلسلة نصية أو Date)
  - وقت نسبي بالمللي ثانية، مثل `1 * 60 * 60 * 1000` (ساعة واحدة)
  - يقرأ وقت تحديث الملف عبر `fs.stat`، لذا قد يؤثر Git أو أدوات أخرى تعدّل الملفات على النتيجة.

  > مثال: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: تخطى الملف إذا تم تعديله خلال الوقت المحدد.
  - وقت مطلق، مثل "2025-12-05" (سلسلة نصية أو Date)
  - وقت نسبي بالمللي ثانية، مثل `1 * 60 * 60 * 1000` (ساعة واحدة)
  - يقرأ وقت تحديث الملف عبر `fs.stat`، لذا قد يؤثر Git أو أدوات أخرى تعدّل الملفات على النتيجة.

  > مثال: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: تخطى الملف إذا كان موجودًا بالفعل.

  > مثال: `npx intlayer doc review --skip-if-exists`

**خيارات وضع المراجعة:**

- **`--mode [mode]`**: طريقة تشغيل المراجعة. القيمة الافتراضية `apply`.

  - `apply`: يترجم الكتل المختلفة بالذكاء الاصطناعي ويكتب الملفات.
  - `report`: دون استدعاء الذكاء الاصطناعي. يسجل الكتل التي تحتاج إلى انتباه (أرقام الأسطر والمحتوى، اللغة الأساسية واللغات المستهدفة)، ليتمكن وكيل آخر من كتابة الترجمات.
  - `synthesis`: دون استدعاء الذكاء الاصطناعي ودون مخرجات لكل كتلة. يسجل الملخص النهائي فقط.

  > مثال: `npx intlayer doc review --mode report`

  > مثال: `npx intlayer doc review --mode synthesis`

ينتهي كل وضع بملخص: المستندات المتوافقة مع مستندها الأساسي، والمستندات التي لا تزال فيها كتل تحتاج إلى تعديل.

**خيارات إخراج الإدخال:**

- **`--locales [locales...]`**: اللغات المستهدفة للمراجعة.

  > مثال: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: لغة المصدر (المستند الأساسي) للمقارنة بها.

  > مثال: `npx intlayer doc review --base-locale en`

**خيارات معالجة الملفات:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: عدد المراجعات (ملف واحد بلغة واحدة) التي تعمل في الوقت نفسه. الافتراضي: 3، الحد الأقصى: 10.

  > مثال: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**خيارات الذكاء الاصطناعي:**

- **`--model [model]`**: نموذج الذكاء الاصطناعي (مثل `gpt-3.5-turbo`).
- **`--provider [provider]`**: مزود الذكاء الاصطناعي.
- **`--temperature [temperature]`**: درجة حرارة (temperature) النموذج.
- **`--api-key [apiKey]`**: مفتاح API الخاص بك لخدمة الذكاء الاصطناعي.
- **`--application-context [applicationContext]`**: سياق إضافي للذكاء الاصطناعي.
- **`--data-serialization [dataSerialization]`**: تنسيق البيانات لميزات الذكاء الاصطناعي: `json` (قياسي، موثوق)، `toon` (رموز أقل، اتساق أقل).
- **`--custom-prompt [prompt]`**: يخصص prompt المراجعة الأساسي. في معظم الحالات، يُفضّل استخدام `--custom-instructions`.

  > مثال: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "تطبيقي هو متجر للقطط"`

**خيارات متغيرات البيئة:**

- **`--env`**: تحديد البيئة (مثل `development`، `production`).
- **`--env-file [envFile]`**: توفير ملف بيئة مخصص لتحميل المتغيرات منه.
- **`--base-dir`**: تحديد الدليل الأساسي للمشروع.
- **`--no-cache`**: تعطيل التخزين المؤقت.

  > مثال: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: ينفّذ الأمر في كل مشروع Intlayer في الـ monorepo (أو في المشروع الحالي فقط عند التشغيل من مجلد مشروع). يمكن حقن بيانات اعتماد لكل مشروع عبر `INTLAYER_PROJECT_CREDENTIALS`، وهو كائن JSON يربط مسار كل مشروع بـ `{ "clientId", "clientSecret" }`.

  > مثال: `npx intlayer doc review --ci`

**خيارات السجل:**

- **`--verbose`**: تمكين تسجيل مفصل لأغراض التصحيح. (افتراضيًا مفعل عند استخدام CLI)

  > مثال: `npx intlayer doc review --verbose`

**خيارات التعليمات المخصصة:**

- **`--custom-instructions [customInstructions]`**: تعليمات تُضاف إلى الـ prompt، مثل قواعد التنسيق أو ترجمة عناوين URL.

  > مثال: `npx intlayer doc review --custom-instructions "تجنب ترجمة الروابط، واحتفظ بتنسيق الماركداون"`

  > مثال: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**خيارات Git:**

- **`--git-diff`**: يعمل فقط على الملفات التي تغيرت بين الأساس (الافتراضي `origin/main`) والفرع الحالي (الافتراضي `HEAD`).
- **`--git-diff-base`**: تحديد المرجع الأساسي لـ git diff (الافتراضي `origin/main`).
- **`--git-diff-current`**: تحديد المرجع الحالي لـ git diff (الافتراضي: `HEAD`).
- **`--uncommitted`**: تضمين التغييرات غير الملتزمة.
- **`--unpushed`**: تضمين التغييرات غير المدفوعة.
- **`--untracked`**: تضمين الملفات غير المتتبعة.

  > مثال: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > مثال: `npx intlayer doc review --uncommitted --unpushed --untracked`

> يُبنى مسار ملف الإخراج باستبدال الأنماط التالية:
>
> - `/{{baseLocale}}/` بـ `/{{locale}}/` (يونكس)
> - `\{{baseLocale}}\` بـ `\{{locale}}\` (ويندوز)
> - `_{{baseLocale}}.` بـ `_{{locale}}.`
> - `{{baseLocale}}_` بـ `{{locale}}_`
> - `.{{baseLocale}}.` بـ `.{{locale}}.`
>
> إذا لم يتطابق أي نمط، يُضاف `.{{locale}}` قبل امتداد الملف: يصبح `./my/file.md` بالنسبة إلى الفرنسية `./my/file.fr.md`.
